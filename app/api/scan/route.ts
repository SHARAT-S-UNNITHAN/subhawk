import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { scanDomain } from "@/lib/scan";
import { normalizeDomain } from "@/lib/takeover";

export const runtime = "nodejs";
export const maxDuration = 60;

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;

const buckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  bucket.count += 1;
  return bucket.count > MAX_REQUESTS_PER_WINDOW;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "local";
}

const BLOCKED_SUFFIXES = [
  ".local",
  ".localhost",
  ".internal",
  ".test",
  ".invalid",
  ".example",
  ".home.arpa",
];

function validationError(domain: string): string | null {
  if (isIP(domain) !== 0) {
    return "IP addresses are not supported. Enter a domain name.";
  }
  if (domain === "localhost" || domain.endsWith(".localhost")) {
    return "Localhost cannot be scanned.";
  }
  if (BLOCKED_SUFFIXES.some((suffix) => domain.endsWith(suffix))) {
    return "Reserved or internal domains cannot be scanned.";
  }
  if (domain.split(".").length < 2) {
    return "Enter a full domain, for example example.com.";
  }
  return null;
}

export async function POST(request: Request) {
  if (isRateLimited(clientKey(request))) {
    return NextResponse.json(
      { error: "Too many scans. Wait a minute and try again." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const body = payload as {
    domain?: unknown;
    authorized?: unknown;
    discover?: unknown;
  };

  if (body.authorized !== true) {
    return NextResponse.json(
      {
        error:
          "You must confirm that you own the domain or have written permission to test it.",
      },
      { status: 403 },
    );
  }

  const domain = normalizeDomain(typeof body.domain === "string" ? body.domain : "");
  if (!domain) {
    return NextResponse.json(
      { error: "Enter a valid domain name, for example example.com." },
      { status: 400 },
    );
  }

  const invalid = validationError(domain);
  if (invalid) {
    return NextResponse.json({ error: invalid }, { status: 400 });
  }

  try {
    const report = await scanDomain({
      domain,
      discover: body.discover !== false,
    });
    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "The scan failed unexpectedly. Try again in a moment." },
      { status: 500 },
    );
  }
}
