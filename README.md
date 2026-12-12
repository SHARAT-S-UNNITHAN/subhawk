<div align="center">

# 🦅 SubHawk

**Fast subdomain takeover scanner with DNS-only checks, provider fingerprinting, and permission-first workflow.**

[![GitHub](https://img.shields.io/badge/GitHub-private-181717?logo=github&logoColor=white)](https://github.com/SHARAT-S-UNNITHAN/subhawk)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6)](LICENSE)
[![GitHub stars](https://img.shields.io/badge/stars-0-333333.svg?style=flat-square)](https://github.com/SHARAT-S-UNNITHAN/subhawk/stargazers)
[![GitHub forks](https://img.shields.io/badge/forks-0-333333.svg?style=flat-square)](https://github.com/SHARAT-S-UNNITHAN/subhawk/network/members)

</div>

---

## 🛠️ What it does

SubHawk resolves your DNS, spots CNAMEs pointing at abandoned cloud services (GitHub Pages, Heroku, AWS S3, Azure, Shopify, and 20+ more), and verifies provider error pages — in seconds. No exploitation, no data collection, permission required.

| Feature | Description |
|---|---|
| 🔍 **DNS-only scanning** | Resolves CNAMEs + A/AAAA records; no active probing beyond benign HTTP GET |
| 🏷️ **Provider fingerprints** | 20+ providers matched against known error-page snippets |
| 📊 **Verdict per host** | `vulnerable` · `review` · `safe` · `error` |
| 📥 **Export** | Download results as JSON or CSV |
| 🛡️ **Permission-first** | Confirm you own the domain or have written permission before scanning |
| 🌐 **Subdomain discovery** | Optional: pull subdomains from certificate-transparency logs (crt.sh) |
| 📂 **Report sharing** | One-click export of raw scan data |

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/hero.png" alt="SubHawk hero section" width="48%" />
  <br /><sub>Landing page with scan form</sub>
</p>

<p align="center">
  <img src="docs/screenshots/results.png" alt="SubHawk results" width="48%" />
  <br /><sub>Live scan results with verdict tags and export buttons</sub>
</p>

<p align="center">
  <img src="docs/screenshots/coverage.png" alt="SubHawk coverage grid" width="48%" />
  <br /><sub>Fingerprints grid showing 20+ providers</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="SubHawk mobile layout" width="32%" />
  <br /><sub>Responsive on mobile devices</sub>
</p>

<p align="center">
  <img src="docs/screenshots/full-page.png" alt="SubHawk full page" width="100%" />
  <br /><sub>Full-page capture of the scanner</sub>
</p>

---

## 🏗️ How it works

<ol>
  <li><strong>Discover</strong> — Optionally pull subdomains from certificate-transparency logs via crt.sh, capped for speed and deduplicated.</li>
  <li><strong>Resolve</strong> — Resolve CNAME chains plus A/AAAA records in parallel — 12 hosts at a time with hard timeouts.</li>
  <li><strong>Verify</strong> — Only takeover-prone candidates get an HTTP probe. Provider error pages and dangling targets are matched against known fingerprints.</li>
  <li><strong>Report</strong> — Read a clear verdict per host, then export JSON or CSV and hand the fix to whoever owns the DNS record.</li>
</ol>

<details>
  <summary>Pipeline diagram</summary>
  <img src="docs/screenshots/pipeline.svg" alt="Pipeline diagram" />
</details>

---

## 🔑 Usage

SubHawk is a **permission-first** tool. Only scan domains you own or are explicitly authorized to test.

```bash
# Via the API (curl)
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"domain":"example.com","authorized":true}'

# Or via the web UI at http://localhost:3000
# 1. Enter a domain (e.g., example.com)
# 2. Check "I own this domain or have written permission"
# 3. Click Scan now
# 4. Review results, export JSON/CSV
```

## 🔒 Ethics

- **No exploitation** — DNS lookups and benign HTTP GET requests only
- **No credential attacks** — No password brute-forcing or token theft
- **No internal network scanning** — Only public DNS records
- **No data retention** — Scan results are not stored server-side
- **Findings require manual review** — A fingerprint hit is a signal, not proof of exploitability

## 📦 License

Released under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with care for people who take their DNS security seriously.</sub>
</div>
