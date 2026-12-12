import { describe, expect, it } from "vitest";
import { FINGERPRINTS } from "./fingerprints";
import {
  cnameMatchesSuffix,
  classifyHost,
  computeStats,
  escapeCsv,
  isPublicIp,
  matchFingerprintsByCname,
  normalizeDomain,
  parseCrtShNames,
  resultsToCsv,
  type HostResult,
} from "./takeover";

const githubPages = FINGERPRINTS.find((item) => item.id === "github-pages")!;

describe("normalizeDomain", () => {
  it("accepts messy real-world input", () => {
    expect(normalizeDomain("https://Example.COM/path?q=1")).toBe("example.com");
    expect(normalizeDomain("*.api.example.com")).toBe("api.example.com");
    expect(normalizeDomain("example.com:8443")).toBe("example.com");
    expect(normalizeDomain(" http://example.com. ")).toBe("example.com");
  });

  it("rejects non-domains", () => {
    expect(normalizeDomain("not a domain")).toBeNull();
    expect(normalizeDomain("localhost")).toBeNull();
    expect(normalizeDomain("")).toBeNull();
    expect(normalizeDomain("https://")).toBeNull();
  });
});

describe("cname matching", () => {
  it("matches suffixes on label boundaries only", () => {
    expect(cnameMatchesSuffix("acme.github.io", "github.io")).toBe(true);
    expect(cnameMatchesSuffix("github.io", "github.io")).toBe(true);
    expect(cnameMatchesSuffix("GITHUB.IO.", "github.io")).toBe(true);
    expect(cnameMatchesSuffix("github.io.evil.com", "github.io")).toBe(false);
  });

  it("finds provider fingerprints from a CNAME chain", () => {
    const matches = matchFingerprintsByCname(
      ["example-blog.github.io"],
      FINGERPRINTS,
    );
    expect(matches.map((item) => item.id)).toContain("github-pages");

    const shop = matchFingerprintsByCname(["shops.myshopify.com"], FINGERPRINTS);
    expect(shop.map((item) => item.id)).toContain("shopify");

    expect(matchFingerprintsByCname(["example.com"], FINGERPRINTS)).toEqual([]);
  });
});

describe("classifyHost", () => {
  const base = {
    hostname: "blog.example.com",
    cnames: ["example-blog.github.io"],
    addresses: ["185.199.108.153"],
    matched: [githubPages],
  };

  it("marks a served fingerprint as vulnerable", () => {
    const result = classifyHost({
      ...base,
      http: {
        status: 404,
        body: "<h1>There isn't a GitHub Pages site here</h1>",
      },
    });
    expect(result.status).toBe("vulnerable");
    expect(result.service).toBe("GitHub Pages");
    expect(result.evidence).toContain("GitHub Pages site here");
  });

  it("treats a live provider page as safe", () => {
    const result = classifyHost({
      ...base,
      http: { status: 200, body: "<html>Welcome to our blog</html>" },
    });
    expect(result.status).toBe("safe");
  });

  it("asks for review on ambiguous provider errors", () => {
    const result = classifyHost({
      ...base,
      http: { status: 500, body: "Internal error" },
    });
    expect(result.status).toBe("review");
  });

  it("asks for review when the page cannot be fetched", () => {
    const result = classifyHost({ ...base, http: null });
    expect(result.status).toBe("review");
  });

  it("flags dangling CNAME targets as vulnerable", () => {
    const result = classifyHost({
      ...base,
      addresses: [],
      http: null,
      danglingTarget: true,
    });
    expect(result.status).toBe("vulnerable");
    expect(result.evidence).toContain("does not resolve");
  });

  it("marks plain hosts safe and empty hosts as errors", () => {
    const safe = classifyHost({
      hostname: "www.example.com",
      cnames: [],
      addresses: ["93.184.216.34"],
      matched: [],
      http: null,
    });
    expect(safe.status).toBe("safe");

    const error = classifyHost({
      hostname: "old.example.com",
      cnames: [],
      addresses: [],
      matched: [],
      http: null,
    });
    expect(error.status).toBe("error");
  });
});

describe("parseCrtShNames", () => {
  const payload = [
    { name_value: "www.example.com\n*.example.com" },
    { name_value: "api.example.com" },
    { name_value: "api.example.com" },
    { name_value: "mail.other.com" },
    { name_value: "shop.example.com" },
    { name_value: "example.com" },
  ];

  it("extracts, dedupes and scopes names", () => {
    const { names, truncated } = parseCrtShNames(payload, "example.com");
    expect(names).toEqual(["www.example.com", "api.example.com", "shop.example.com"]);
    expect(truncated).toBe(false);
  });

  it("prioritises common prefixes and respects the limit", () => {
    const { names, truncated } = parseCrtShNames(payload, "example.com", 2);
    expect(names).toHaveLength(2);
    expect(names[0]).toBe("www.example.com");
    expect(truncated).toBe(true);
  });

  it("handles malformed payloads", () => {
    expect(parseCrtShNames(null, "example.com").names).toEqual([]);
    expect(parseCrtShNames([{ nope: true }], "example.com").names).toEqual([]);
  });
});

describe("isPublicIp", () => {
  it("allows public addresses", () => {
    expect(isPublicIp("8.8.8.8")).toBe(true);
    expect(isPublicIp("185.199.108.153")).toBe(true);
    expect(isPublicIp("2606:4700::1111")).toBe(true);
    expect(isPublicIp("::ffff:8.8.8.8")).toBe(true);
  });

  it("blocks private and reserved ranges", () => {
    for (const address of [
      "10.0.0.1",
      "192.168.1.1",
      "172.20.0.1",
      "127.0.0.1",
      "169.254.1.1",
      "100.64.0.1",
      "0.0.0.0",
      "224.0.0.1",
      "::1",
      "fe80::1",
      "fd00::1",
      "not-an-ip",
    ]) {
      expect(isPublicIp(address)).toBe(false);
    }
  });
});

describe("report helpers", () => {
  const results: HostResult[] = [
    {
      hostname: "a.example.com",
      cnames: ["x.github.io"],
      addresses: [],
      status: "vulnerable",
      service: "GitHub Pages",
      evidence: 'There isn\'t a site, "here"',
    },
    {
      hostname: "b.example.com",
      cnames: [],
      addresses: ["93.184.216.34"],
      status: "safe",
    },
  ];

  it("counts statuses", () => {
    expect(computeStats(results)).toEqual({
      total: 2,
      vulnerable: 1,
      review: 0,
      safe: 1,
      error: 0,
    });
  });

  it("escapes CSV fields", () => {
    expect(escapeCsv("plain")).toBe("plain");
    expect(escapeCsv('a,b')).toBe('"a,b"');
    expect(escapeCsv('say "hi"')).toBe('"say ""hi"""');

    const csv = resultsToCsv(results);
    const lines = csv.split("\n");
    expect(lines[0]).toBe(
      "hostname,status,service,cname,addresses,http_status,evidence,note",
    );
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('"There isn\'t a site, ""here"""');
  });
});
