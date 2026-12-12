import type { ScanResponse } from "./takeover";

/**
 * Deliberately fake sample data used by the "Run demo" button and README
 * screenshots. No DNS lookups, network requests, or real domains involved.
 */
export const DEMO_SCAN: ScanResponse = {
  domain: "example.com",
  scannedAt: "2026-12-12T09:30:00.000Z",
  durationMs: 2840,
  demo: true,
  warnings: [],
  results: [
    {
      hostname: "legacy.example.com",
      cnames: ["legacy-assets.s3.amazonaws.com"],
      addresses: [],
      status: "vulnerable",
      service: "AWS S3",
      evidence:
        "CNAME target legacy-assets.s3.amazonaws.com does not resolve (dangling record).",
      note: "A dangling CNAME is a classic takeover precondition. Remove or repoint it.",
    },
    {
      hostname: "blog.example.com",
      cnames: ["example-blog.github.io"],
      addresses: ["185.199.108.153"],
      status: "vulnerable",
      service: "GitHub Pages",
      evidence: "There isn't a GitHub Pages site here.",
      httpStatus: 404,
      note: "The provider is serving an unclaimed-resource page.",
    },
    {
      hostname: "shop.example.com",
      cnames: ["shops.myshopify.com"],
      addresses: ["23.227.38.74"],
      status: "vulnerable",
      service: "Shopify",
      evidence: "Sorry, this shop is currently unavailable.",
      httpStatus: 404,
      note: "The provider is serving an unclaimed-resource page.",
    },
    {
      hostname: "api.example.com",
      cnames: ["example-api.herokuapp.com"],
      addresses: ["35.174.83.12"],
      status: "review",
      service: "Heroku",
      httpStatus: 503,
      note: "Provider returned an error without a known takeover fingerprint.",
    },
    {
      hostname: "staging.example.com",
      cnames: ["example-staging.azurewebsites.net"],
      addresses: ["20.112.250.3"],
      status: "review",
      service: "Azure",
      note: "Takeover-prone CNAME found, but the verification page could not be fetched.",
    },
    {
      hostname: "www.example.com",
      cnames: [],
      addresses: ["93.184.216.34", "2606:2800:220:1:248:1893:25c8:1946"],
      status: "safe",
      note: "No takeover-prone CNAME detected.",
    },
    {
      hostname: "example.com",
      cnames: [],
      addresses: ["93.184.216.34", "2606:2800:220:1:248:1893:25c8:1946"],
      status: "safe",
      note: "No takeover-prone CNAME detected.",
    },
    {
      hostname: "old.example.com",
      cnames: [],
      addresses: [],
      status: "error",
      note: "No DNS records found for this hostname.",
    },
  ],
};
