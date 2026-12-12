import { promises as dns } from "node:dns";
import { FINGERPRINTS } from "./fingerprints";
import {
  classifyHost,
  isPublicIp,
  matchFingerprintsByCname,
  type HostResult,
  type HttpProbe,
  type ScanResponse,
} from "./takeover";

const MAX_HOSTS = 60;
const HOST_CONCURRENCY = 12;
const DNS_TIMEOUT_MS = 4_000;
const HTTP_TIMEOUT_MS = 7_000;
const MAX_BODY_BYTES = 256 * 1024;
const USER_AGENT =
  "SubHawk/1.0 (+https://github.com/SHARAT-S-UNNITHAN/subhawk)";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function cleanName(value: string): string {
  return value.toLowerCase().replace(/\.$/, "");
}

async function resolveCnames(hostname: string): Promise<string[]> {
  try {
    const records = await withTimeout(dns.resolveCname(hostname), DNS_TIMEOUT_MS);
    return records.map(cleanName);
  } catch {
    return [];
  }
}

async function resolveAddresses(hostname: string): Promise<string[]> {
  const [ipv4, ipv6] = await Promise.allSettled([
    withTimeout(dns.resolve4(hostname), DNS_TIMEOUT_MS),
    withTimeout(dns.resolve6(hostname), DNS_TIMEOUT_MS),
  ]);

  return [
    ...(ipv4.status === "fulfilled" ? ipv4.value : []),
    ...(ipv6.status === "fulfilled" ? ipv6.value : []),
  ];
}

async function readLimited(
  response: Response,
  limit: number,
): Promise<string> {
  if (!response.body) return "";

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < limit) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        total += value.length;
      }
    }
  } catch {
    // Partial bodies are still useful for fingerprint matching.
  } finally {
    reader.cancel().catch(() => undefined);
  }

  const merged = new Uint8Array(Math.min(total, limit));
  let offset = 0;
  for (const chunk of chunks) {
    if (offset >= merged.length) break;
    const slice = chunk.subarray(0, merged.length - offset);
    merged.set(slice, offset);
    offset += slice.length;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

async function probeOnce(
  hostname: string,
  scheme: "https" | "http",
): Promise<HttpProbe | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT_MS);

  try {
    const response = await fetch(`${scheme}://${hostname}/`, {
      signal: controller.signal,
      redirect: "manual",
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("text/plain")
    ) {
      return { status: response.status, body: "" };
    }

    return { status: response.status, body: await readLimited(response, MAX_BODY_BYTES) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function scanHost(hostname: string): Promise<HostResult> {
  const [cnames, addresses] = await Promise.all([
    resolveCnames(hostname),
    resolveAddresses(hostname),
  ]);

  const matched = matchFingerprintsByCname(cnames, FINGERPRINTS);
  let http: HttpProbe | null = null;
  let danglingTarget = false;

  if (matched.length > 0) {
    if (addresses.some(isPublicIp)) {
      http = await probeOnce(hostname, "https");
      if (!http) http = await probeOnce(hostname, "http");
    } else {
      const target = cnames[0];
      if (!target) {
        danglingTarget = true;
      } else {
        const targetAddresses = await resolveAddresses(target);
        danglingTarget = targetAddresses.length === 0;
      }
    }
  }

  return classifyHost({
    hostname,
    cnames,
    addresses,
    matched,
    http,
    danglingTarget,
  });
}

async function discoverSubdomains(
  domain: string,
): Promise<{ names: string[]; truncated: boolean }> {
  const { parseCrtShNames } = await import("./takeover");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);

  try {
    const response = await fetch(
      `https://crt.sh/?q=${encodeURIComponent(`%.${domain}`)}&output=json`,
      {
        signal: controller.signal,
        headers: { accept: "application/json", "user-agent": USER_AGENT },
        cache: "no-store",
      },
    );

    if (!response.ok) throw new Error(`crt.sh returned ${response.status}`);
    const payload: unknown = await response.json();
    return parseCrtShNames(payload, domain, MAX_HOSTS);
  } finally {
    clearTimeout(timer);
  }
}

async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function runner() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]!);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => runner()),
  );

  return results;
}

const STATUS_ORDER: Record<HostResult["status"], number> = {
  vulnerable: 0,
  review: 1,
  safe: 2,
  error: 3,
};

const CACHE_TTL_MS = 5 * 60_000;
const CACHE_LIMIT = 100;
const reportCache = new Map<string, { timestamp: number; report: ScanResponse }>();

export interface ScanOptions {
  domain: string;
  discover: boolean;
}

export async function scanDomain({
  domain,
  discover,
}: ScanOptions): Promise<ScanResponse> {
  const cacheKey = `${domain}|${discover ? "deep" : "shallow"}`;
  const cached = reportCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.report;
  }

  const started = Date.now();
  const warnings: string[] = [];

  let discovered: string[] = [];
  if (discover) {
    try {
      const result = await discoverSubdomains(domain);
      discovered = result.names;
      if (result.truncated) {
        warnings.push(
          `Showing the first ${MAX_HOSTS} subdomains discovered in certificate transparency logs.`,
        );
      }
    } catch {
      warnings.push(
        "Subdomain discovery via crt.sh failed. Scanned the entered host and www only.",
      );
    }
  }

  const hostnames = new Set<string>([domain, `www.${domain}`, ...discovered]);
  const targets = [...hostnames].slice(0, MAX_HOSTS);

  const results = await mapLimit(targets, HOST_CONCURRENCY, scanHost);
  results.sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      a.hostname.localeCompare(b.hostname),
  );

  const report: ScanResponse = {
    domain,
    scannedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    warnings,
    results,
  };

  if (reportCache.size >= CACHE_LIMIT) reportCache.clear();
  reportCache.set(cacheKey, { timestamp: Date.now(), report });

  return report;
}
