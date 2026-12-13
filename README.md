<div align="center">

<img src="docs/screenshots/hero.png" alt="SubHawk — subdomain takeover scanner" width="820" />

# 🦅 SubHawk

**Find dangling subdomains before someone else does.**

Fast, permission-first subdomain takeover scanning with DNS-first checks, provider fingerprinting, and clear per-host verdicts.

[![License: MIT](https://img.shields.io/github/license/SHARAT-S-UNNITHAN/subhawk?style=flat-square&color=3b82f6)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/SHARAT-S-UNNITHAN/subhawk?style=flat-square)](https://github.com/SHARAT-S-UNNITHAN/subhawk/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/SHARAT-S-UNNITHAN/subhawk?style=flat-square)](https://github.com/SHARAT-S-UNNITHAN/subhawk/network/members)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[Features](#-features) · [How it works](#-how-it-works) · [Quick start](#-quick-start) · [API](#-api) · [Coverage](#-coverage) · [Safety](#-safety--ethics)

</div>

---

## 🛠️ What it does

SubHawk resolves your DNS, spots **CNAMEs pointing at abandoned cloud services** — GitHub Pages, Heroku, AWS S3, Azure, Shopify, and more — then verifies provider error pages for a clear verdict. In seconds, with no exploitation and no data collection.

> **A fingerprint hit is a signal, not proof.** SubHawk helps you find and prioritize takeover risk; always confirm findings manually.

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🔍 | **DNS-first scanning** | Resolves CNAMEs plus A/AAAA records with hard timeouts. Only takeover-prone candidates get a benign HTTP GET. |
| 🏷️ | **19 provider fingerprints** | CNAME suffixes and error-page snippets for the services most commonly involved in takeovers. |
| 📊 | **Per-host verdicts** | Every host gets `vulnerable`, `review`, `safe`, or `error` with the evidence behind it. |
| 🌐 | **Subdomain discovery** | Optionally pull subdomains from certificate-transparency logs via crt.sh, deduplicated and capped for speed. |
| 📥 | **JSON / CSV export** | Download the raw report and hand it to whoever owns the DNS record. |
| 🛡️ | **Permission-first** | Scans require explicit confirmation that you own the domain or have written authorization. |
| 🧪 | **Tested core** | Classification, normalization, fingerprint matching, CIDR checks, and CSV export are unit-tested with Vitest. |
| ⚡ | **Fast by default** | 12 hosts scanned concurrently, 60-host cap, and a short-lived cache for repeat scans. |

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/results.png" alt="Scan results with verdict tags and export buttons" />
      <br /><sub><b>Live results</b> — verdicts, evidence, and exports</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/coverage.png" alt="Fingerprint coverage grid" />
      <br /><sub><b>Coverage</b> — 19 supported providers</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/mobile.png" alt="SubHawk on mobile" />
      <br /><sub><b>Responsive</b> — works on mobile</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/full-page.png" alt="Full page view of SubHawk" />
      <br /><sub><b>Full page</b> — from scan form to report</sub>
    </td>
  </tr>
</table>

## 🏗️ How it works

<img src="docs/screenshots/pipeline.svg" alt="SubHawk pipeline: discover, resolve, verify, report" width="100%" />

1. **Discover** — Optionally pull subdomains from certificate-transparency logs via crt.sh. Names are normalized, deduplicated, and capped at 60.
2. **Resolve** — Resolve CNAME chains plus A/AAAA records in parallel, 12 hosts at a time with hard DNS timeouts.
3. **Verify** — Only candidates whose CNAME matches a known provider are probed. Provider error pages and dangling targets are matched against known fingerprints.
4. **Report** — Get a verdict per host with evidence, filter the results, and export JSON or CSV.

## 🚀 Quick start

```bash
# Clone
git clone https://github.com/SHARAT-S-UNNITHAN/subhawk.git
cd subhawk

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open **http://localhost:3000**, enter a domain you own, confirm authorization, and hit **Scan now**.

### Production build

```bash
npm run build
npm start
```

### Tests

```bash
npm test          # run the Vitest suite once
npm run test:watch
```

### Regenerate screenshots

```bash
npm run build && npm start   # in one terminal
npm run shots                # in another (uses local Edge or Chrome)
```

## 🔌 API

`POST /api/scan` accepts JSON and returns a scan report.

```bash
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"domain":"example.com","authorized":true,"discover":true}'
```

| Field | Type | Required | Description |
|---|---|---|---|
| `domain` | `string` | ✅ | Domain or URL to scan (normalized server-side). |
| `authorized` | `true` | ✅ | Must be exactly `true`; otherwise the request is rejected with `403`. |
| `discover` | `boolean` | — | Pull subdomains from crt.sh. Defaults to `true`. |

Example response (trimmed):

```json
{
  "domain": "example.com",
  "scannedAt": "2026-12-13T09:30:00.000Z",
  "durationMs": 4120,
  "warnings": [],
  "results": [
    {
      "hostname": "blog.example.com",
      "cnames": ["example.github.io"],
      "addresses": ["185.199.108.153"],
      "status": "vulnerable",
      "service": "GitHub Pages",
      "evidence": "GitHub Pages error page matched: \"there isn't a github pages site here\"",
      "httpStatus": 404,
      "note": "CNAME points at a provider that does not recognize this host."
    }
  ]
}
```

**Status codes:** `200` report · `400` invalid domain/body · `403` authorization missing · `429` rate limited (8 scans/minute per IP) · `500` unexpected failure.

## 🏷️ Verdicts

| Verdict | Meaning |
|---|---|
| 🔴 `vulnerable` | Dangling CNAME target or a provider error page strongly indicates an unclaimed resource. Manual confirmation required. |
| 🟠 `review` | A provider CNAME was found but the response was inconclusive. Inspect the host and the provider dashboard. |
| 🟢 `safe` | The host resolves normally and no takeover signal was detected. |
| ⚪ `error` | No DNS records were found, or the host could not be resolved. |

## 🎯 Coverage

SubHawk fingerprints **19 providers**:

| Provider | CNAME signal |
|---|---|
| GitHub Pages | `github.io` |
| Heroku | `herokuapp.com`, `herokussl.com` |
| AWS S3 | `s3.amazonaws.com`, `s3-website`, `s3.dualstack`, regional S3 endpoints |
| Azure | `cloudapp.net`, `azurewebsites.net`, `blob.core.windows.net`, `azureedge.net` |
| Shopify | `myshopify.com` |
| Fastly | `fastly.net`, `fastlylb.net` |
| Netlify | `netlify.app`, `netlify.com` |
| Vercel | `vercel.app`, `now.sh` |
| Zendesk | `zendesk.com` |
| Bitbucket | `bitbucket.io` |
| Surge.sh | `surge.sh` |
| Tumblr | `domains.tumblr.com` |
| Pantheon | `pantheonsite.io` |
| ReadMe | `readme.io` |
| Help Scout | `helpscoutdocs.com` |
| Intercom | `custom.intercom.help` |
| Kinsta | `kinsta.cloud` |
| YouTrack Cloud | `youtrack.cloud` |
| Tilda | `tilda.ws` |

Fingerprints are intentionally conservative and inspired by the community-maintained [can-i-take-over-xyz](https://github.com/EdOverflow/can-i-take-over-xyz) project. Providers change their error pages over time — confirm findings manually.

## 📁 Project structure

```text
subhawk/
├─ app/
│  ├─ api/scan/route.ts    # POST /api/scan — validation, rate limiting, scan
│  ├─ page.tsx             # Landing page: hero, scanner, pipeline, coverage
│  ├─ layout.tsx           # Metadata and fonts
│  ├─ opengraph-image.tsx  # Generated social preview
│  └─ globals.css          # Theme tokens and shared styles
├─ components/
│  ├─ Scanner.tsx          # Scan form, results table, filters, exports
│  └─ icons.tsx            # Inline SVG icon set
├─ lib/
│  ├─ takeover.ts          # Classification, normalization, CSV/JSON helpers
│  ├─ takeover.test.ts     # Vitest unit tests
│  ├─ scan.ts              # DNS resolution, HTTP probes, crt.sh discovery
│  ├─ fingerprints.ts      # Provider fingerprint database
│  └─ demo.ts              # Sample report for demo mode
├─ docs/screenshots/       # README screenshots and pipeline diagram
└─ scripts/screenshot.mjs  # Playwright screenshot capture
```

## 🛡️ Safety & ethics

SubHawk is built for **defenders and authorized testers**.

- **No exploitation** — DNS lookups and benign HTTP GET requests only.
- **No credential attacks** — no brute-forcing, token theft, or authentication bypass.
- **No internal network scanning** — IP addresses, localhost, and reserved/internal suffixes are rejected.
- **No persistent data collection** — reports are never written to disk or a database. A 5-minute in-memory cache speeds up repeat scans.
- **Rate limited** — 8 scans per minute per IP by default.
- **Manual review required** — a fingerprint match is a lead, not proof of exploitability.

> ⚠️ Only scan domains you own or have **written permission** to test. Unauthorized scanning may violate law and provider terms.

## 🧰 Tech stack

- [Next.js 15](https://nextjs.org) (App Router, Route Handlers)
- [React 19](https://react.dev) + [TypeScript 5](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Vitest](https://vitest.dev) for unit tests
- [Playwright](https://playwright.dev) for screenshot capture
- Node.js `dns.promises` + `fetch` for scanning

## 🤝 Contributing

Ideas, provider fingerprints, and bug reports are welcome.

1. Fork the repo and create a branch.
2. Add or update tests (`npm test`).
3. Make sure `npm run build` passes.
4. Open a pull request describing the change.

## 📄 License

Released under the [MIT License](LICENSE). © 2026 Sharat S Unnithan.

---

<div align="center">

**SubHawk** — because an abandoned subdomain is still your subdomain.

[⭐ Star the repo](https://github.com/SHARAT-S-UNNITHAN/subhawk/stargazers) · [🐛 Report an issue](https://github.com/SHARAT-S-UNNITHAN/subhawk/issues) · [🔐 Built for authorized testing only](LICENSE)

</div>
