import type { Fingerprint } from "./fingerprints";

export type ScanStatus = "vulnerable" | "review" | "safe" | "error";

export interface HttpProbe {
  status: number;
  body: string;
}

export interface HostResult {
  hostname: string;
  cnames: string[];
  addresses: string[];
  status: ScanStatus;
  service?: string;
  evidence?: string;
  httpStatus?: number;
  note?: string;
}

export interface ScanResponse {
  domain: string;
  scannedAt: string;
  durationMs: number;
  demo?: boolean;
  warnings: string[];
  results: HostResult[];
}

export interface ScanStats {
  total: number;
  vulnerable: number;
  review: number;
  safe: number;
  error: number;
}

export const STATUS_LABELS: Record<ScanStatus, string> = {
  vulnerable: "Takeover risk",
  review: "Review",
  safe: "Safe",
  error: "No records",
};

export function computeStats(results: HostResult[]): ScanStats {
  return results.reduce<ScanStats>(
    (stats, result) => {
      stats.total += 1;
      stats[result.status] += 1;
      return stats;
    },
    { total: 0, vulnerable: 0, review: 0, safe: 0, error: 0 },
  );
}

/** Accepts URLs, wildcards, trailing dots and mixed case. */
export function normalizeDomain(raw: string): string | null {
  if (typeof raw !== "string") return null;

  let value = raw.trim().toLowerCase();
  if (!value) return null;

  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  value = value.split("/")[0] ?? "";
  value = value.split("?")[0] ?? "";
  value = value.split("#")[0] ?? "";
  value = value.replace(/:\d+$/, "");
  value = value.replace(/^\*\./, "");
  value = value.replace(/\.$/, "");

  if (value.length === 0 || value.length > 253) return null;
  if (!/^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/.test(value)) return null;

  return value;
}

export function isSubdomainOf(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function cnameMatchesSuffix(cname: string, suffix: string): boolean {
  const target = cname.toLowerCase().replace(/\.$/, "");
  const tail = suffix.toLowerCase().replace(/\.$/, "");
  return target === tail || target.endsWith(`.${tail}`);
}

export function matchFingerprintsByCname(
  cnames: string[],
  fingerprints: Fingerprint[],
): Fingerprint[] {
  const matches: Fingerprint[] = [];
  for (const fingerprint of fingerprints) {
    const hit = cnames.some((cname) =>
      fingerprint.cnames.some((suffix) => cnameMatchesSuffix(cname, suffix)),
    );
    if (hit) matches.push(fingerprint);
  }
  return matches;
}

function snippetFromBody(
  body: string,
  fingerprint: Fingerprint,
): string | undefined {
  const lower = body.toLowerCase();
  const hit = fingerprint.http.find((snippet) => lower.includes(snippet));
  if (!hit) return undefined;
  const index = lower.indexOf(hit);
  return body.slice(Math.max(0, index - 20), index + hit.length + 40).trim();
}

/**
 * Combines DNS data and an optional HTTP probe into a single verdict.
 *
 * - `vulnerable`: a provider fingerprint was served, or the CNAME target does
 *   not resolve at all.
 * - `review`: a takeover-prone provider is in the chain but the state could
 *   not be confirmed.
 * - `safe`: the host resolves and no takeover-prone provider was found.
 */
export function classifyHost(input: {
  hostname: string;
  cnames: string[];
  addresses: string[];
  matched: Fingerprint[];
  http?: HttpProbe | null;
  danglingTarget?: boolean;
}): HostResult {
  const { hostname, cnames, addresses, matched, http, danglingTarget } = input;
  const base: HostResult = { hostname, cnames, addresses, status: "safe" };

  if (danglingTarget) {
    const fingerprint = matched[0];
    return {
      ...base,
      status: "vulnerable",
      service: fingerprint?.service,
      evidence: cnames[0]
        ? `CNAME target ${cnames[0]} does not resolve (dangling record).`
        : "CNAME target does not resolve.",
      note: "A dangling CNAME is a classic takeover precondition. Remove or repoint it.",
    };
  }

  if (matched.length > 0 && http) {
    for (const fingerprint of matched) {
      const evidence = snippetFromBody(http.body, fingerprint);
      if (evidence) {
        return {
          ...base,
          status: "vulnerable",
          service: fingerprint.service,
          evidence,
          httpStatus: http.status,
          note: "The provider is serving an unclaimed-resource page.",
        };
      }
    }

    if (http.status >= 200 && http.status < 400) {
      return {
        ...base,
        status: "safe",
        service: matched[0]?.service,
        httpStatus: http.status,
        note: "Provider responded with a live page and no takeover fingerprint.",
      };
    }

    return {
      ...base,
      status: "review",
      service: matched[0]?.service,
      httpStatus: http.status,
      note: "Provider returned an error without a known takeover fingerprint.",
    };
  }

  if (matched.length > 0) {
    return {
      ...base,
      status: "review",
      service: matched[0]?.service,
      note: "Takeover-prone CNAME found, but the verification page could not be fetched.",
    };
  }

  if (addresses.length > 0) {
    return {
      ...base,
      status: "safe",
      note: "No takeover-prone CNAME detected.",
    };
  }

  return {
    ...base,
    status: "error",
    note: "No DNS records found for this hostname.",
  };
}

/** Extracts in-scope hostnames from a crt.sh JSON payload. */
export function parseCrtShNames(
  payload: unknown,
  domain: string,
  limit = 60,
): { names: string[]; truncated: boolean } {
  if (!Array.isArray(payload)) return { names: [], truncated: false };

  const found = new Set<string>();

  for (const entry of payload) {
    if (!entry || typeof entry !== "object") continue;
    const nameValue = (entry as { name_value?: unknown }).name_value;
    if (typeof nameValue !== "string") continue;

    for (const line of nameValue.split("\n")) {
      const host = normalizeDomain(line);
      if (!host) continue;
      if (!isSubdomainOf(host, domain)) continue;
      if (host === domain) continue;
      found.add(host);
    }
  }

  const priority = [
    "www",
    "api",
    "dev",
    "staging",
    "stage",
    "test",
    "admin",
    "portal",
    "app",
    "shop",
    "blog",
    "mail",
    "vpn",
    "cdn",
    "assets",
    "dashboard",
  ];

  const rank = (host: string) => {
    const index = priority.indexOf(host.split(".")[0] ?? "");
    return index === -1 ? priority.length : index;
  };

  const names = [...found].sort((a, b) => {
    const delta = rank(a) - rank(b);
    if (delta !== 0) return delta;
    return a.length - b.length || a.localeCompare(b);
  });

  return { names: names.slice(0, limit), truncated: names.length > limit };
}

/** RFC1918, loopback, link-local, CGNAT and multicast/unspecified ranges. */
export function isPublicIp(address: string): boolean {
  const value = address.trim().toLowerCase();
  if (!value) return false;

  if (value.includes(":")) {
    if (value === "::1" || value === "::") return false;
    if (value.startsWith("fe80") || value.startsWith("fc") || value.startsWith("fd")) {
      return false;
    }
    if (value.startsWith("ff")) return false;
    if (value.startsWith("::ffff:")) {
      return isPublicIp(value.slice(7));
    }
    return true;
  }

  const parts = value.split(".");
  if (parts.length !== 4) return false;
  const octets = parts.map(Number);
  if (octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }

  const [a, b] = octets as [number, number, number, number];
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a >= 224) return false;

  return true;
}

export function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function resultsToCsv(results: HostResult[]): string {
  const header = [
    "hostname",
    "status",
    "service",
    "cname",
    "addresses",
    "http_status",
    "evidence",
    "note",
  ];
  const rows = results.map((result) =>
    [
      result.hostname,
      result.status,
      result.service ?? "",
      result.cnames.join(" "),
      result.addresses.join(" "),
      result.httpStatus ? String(result.httpStatus) : "",
      result.evidence ?? "",
      result.note ?? "",
    ]
      .map(escapeCsv)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}
