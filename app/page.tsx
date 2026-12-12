import Scanner from "@/components/Scanner";
import { FINGERPRINTS } from "@/lib/fingerprints";
import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  Github,
  Globe,
  Lock,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "@/components/icons";

const GITHUB_URL = "https://github.com/SHARAT-S-UNNITHAN/subhawk";
const PROFILE_URL = "https://github.com/SHARAT-S-UNNITHAN";

const steps = [
  {
    icon: Radar,
    number: "01",
    title: "Discover",
    body: "Optionally pull subdomains from certificate-transparency logs via crt.sh, capped for speed and deduplicated.",
  },
  {
    icon: Globe,
    number: "02",
    title: "Resolve",
    body: "Resolve CNAME chains plus A/AAAA records in parallel — 12 hosts at a time with hard timeouts.",
  },
  {
    icon: ShieldAlert,
    number: "03",
    title: "Verify",
    body: "Only takeover-prone candidates get an HTTP probe. Provider error pages and dangling targets are matched against known fingerprints.",
  },
  {
    icon: Download,
    number: "04",
    title: "Report",
    body: "Read a clear verdict per host, then export JSON or CSV and hand the fix to whoever owns the DNS record.",
  },
];

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <a href="#" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center border-2 border-ink bg-ink text-blaze">
            <Radar className="h-5 w-5" />
          </span>
          <span className="font-mono text-lg font-black tracking-tight">
            SUBHAWK
          </span>
          <span className="hidden border-2 border-ink bg-acid px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-wider sm:inline">
            beta
          </span>
        </a>

        <nav className="hidden items-center gap-6 font-mono text-[10px] font-bold uppercase tracking-[0.16em] md:flex">
          <a href="#scan" className="transition hover:text-blaze">
            Scanner
          </a>
          <a href="#how" className="transition hover:text-blaze">
            How it works
          </a>
          <a href="#coverage" className="transition hover:text-blaze">
            Coverage
          </a>
        </nav>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="press inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider"
        >
          <Github className="h-4 w-4" />
          <span className="hidden sm:inline">GitHub</span>
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b-2 border-ink">
      <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-50" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 border-2 border-ink bg-acid px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.2em]">
            <Zap className="h-3.5 w-3.5" />
            Subdomain takeover scanner
          </span>

          <h1 className="mt-6 text-[2.7rem] font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-7xl">
            Catch <span className="bg-blaze px-2 text-paper">dangling</span>
            <br />
            subdomains before
            <br />
            someone else does.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/70">
            SubHawk resolves your DNS, spots CNAMEs pointing at abandoned cloud
            services, and verifies provider error pages — in seconds. No
            exploitation, no data collection.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#scan"
              className="hard-sm press inline-flex h-12 items-center gap-2 border-2 border-ink bg-ink px-5 font-mono text-xs font-black uppercase tracking-wider text-paper"
            >
              Start scanning <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hard-sm press inline-flex h-12 items-center gap-2 border-2 border-ink bg-white px-5 font-mono text-xs font-black uppercase tracking-wider"
            >
              <Github className="h-4 w-4" /> Source
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] font-bold uppercase tracking-wider text-ink/50">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-blaze" /> DNS-only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-blaze" /> No exploitation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-blaze" /> Permission required
            </span>
          </div>
        </div>

        <div className="relative animate-float">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-2.5 translate-y-2.5 border-2 border-ink bg-cobalt"
          />
          <div className="relative border-2 border-ink bg-white">
            <div className="flex items-center justify-between border-b-2 border-ink bg-paper px-3 py-2">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 border-2 border-ink bg-blaze" />
                <span className="h-3 w-3 border-2 border-ink bg-acid" />
                <span className="h-3 w-3 border-2 border-ink bg-cobalt" />
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/50">
                subhawk · probe
              </span>
            </div>
            <div className="space-y-2.5 p-5 font-mono text-[12px] leading-relaxed">
              <p>
                <span className="text-cobalt">$</span> subhawk scan acme.com
              </p>
              <p className="text-ink/50">resolving 14 hosts… ██████░░ 78%</p>
              <p>
                shop.acme.com <span className="text-ink/40">→</span>{" "}
                acme.github.io
              </p>
              <p className="bg-acid px-1 font-bold">
                ! dangling CNAME · GitHub Pages
              </p>
              <p className="text-ink/60">
                HTTP 404 · &quot;There isn&apos;t a GitHub Pages site here&quot;
              </p>
              <p>
                verdict:{" "}
                <span className="bg-blaze px-1 font-bold text-paper">
                  TAKEOVER RISK
                </span>
              </p>
              <p className="text-ink/40">──────────────────────</p>
              <p className="text-ink/60">1 vulnerable · 2 review · 11 safe</p>
            </div>
          </div>
          <span className="absolute -right-3 -top-4 rotate-6 border-2 border-ink bg-acid px-2 py-1 font-mono text-[10px] font-black uppercase shadow-[3px_3px_0_#111]">
            in seconds
          </span>
        </div>
      </div>
    </section>
  );
}

function ScannerSection() {
  return (
    <section
      id="scan"
      className="mx-auto max-w-5xl scroll-mt-24 px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-blaze">
            Scanner
          </p>
          <h2 className="mt-1 text-3xl font-black uppercase tracking-tight sm:text-4xl">
            Check your own surface
          </h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-ink/60">
          Heuristic results, not proof. Always verify a flag before acting — and
          only scan domains you control.
        </p>
      </div>
      <Scanner />
    </section>
  );
}

function HowItWorks() {
  return (
    <section
      id="how"
      className="border-y-2 border-ink bg-paper-dim/50 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-blaze">
            Pipeline
          </p>
          <h2 className="mt-1 text-3xl font-black uppercase tracking-tight sm:text-4xl">
            Fast by design
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/60">
            Most subdomains are boring. SubHawk spends its time only where a
            takeover could actually happen.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number} className="hard-sm bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center border-2 border-ink bg-paper">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-2xl font-black text-ink/15">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-4 font-mono text-xs font-black uppercase tracking-[0.16em]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink/60">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Coverage() {
  return (
    <section id="coverage" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-blaze">
            Fingerprints
          </p>
          <h2 className="mt-1 text-3xl font-black uppercase tracking-tight sm:text-4xl">
            {FINGERPRINTS.length} providers, one lookup
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/60">
            CNAME suffixes and provider error-page snippets are matched locally
            on the server. A hit means the service is worth checking by hand,
            not that the domain is already compromised.
          </p>
        </div>
        <span className="border-2 border-ink bg-ink px-3 py-2 font-mono text-xs font-black uppercase tracking-wider text-paper">
          {FINGERPRINTS.length} services
        </span>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {FINGERPRINTS.map((fingerprint, index) => (
          <li
            key={fingerprint.id}
            className="flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wide"
          >
            <span className="text-blaze">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="truncate">{fingerprint.service}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-ink/40">
        Fingerprints drift over time — confirm findings manually.
      </p>
    </section>
  );
}

function Ethics() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <div className="hard bg-acid p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-start">
          <div>
            <span className="inline-flex items-center gap-2 border-2 border-ink bg-ink px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.2em] text-paper">
              <Lock className="h-3.5 w-3.5" /> Rules of engagement
            </span>
            <h2 className="mt-4 text-3xl font-black uppercase leading-none tracking-tight sm:text-4xl">
              Authorized targets only.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/80">
              Subdomain takeover is a defensive hygiene problem: a forgotten
              CNAME can hand an attacker your brand, cookies, or email. Use
              SubHawk on domains you own or are explicitly authorized to test.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/80">
              SubHawk performs DNS lookups and benign HTTP GET requests. It
              never attempts to claim a resource, brute-force, or store scan
              results.
            </p>
          </div>

          <ul className="space-y-2 font-mono text-[11px] font-bold uppercase tracking-wide">
            {[
              "No exploitation",
              "No credential attacks",
              "No internal network scanning",
              "No data retention",
              "Findings require manual review",
            ].map((rule) => (
              <li
                key={rule}
                className="flex items-center gap-2 border-2 border-ink bg-paper px-3 py-2"
              >
                <Check className="h-4 w-4 shrink-0 text-blaze" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center border-2 border-paper/30 bg-paper/10 text-blaze">
                <Radar className="h-5 w-5" />
              </span>
              <span className="font-mono text-lg font-black tracking-tight">
                SUBHAWK
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-paper/60">
              A fast, permission-first subdomain takeover scanner. Built as an
              open-source cybersecurity project.
            </p>
            <div className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-paper/50">
              <ShieldCheck className="h-3.5 w-3.5" />
              Open source · MIT licensed
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 font-mono text-[11px] sm:grid-cols-3">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-paper/40">
                Explore
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#scan" className="text-paper/70 transition hover:text-acid">
                    Scanner
                  </a>
                </li>
                <li>
                  <a href="#how" className="text-paper/70 transition hover:text-acid">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#coverage" className="text-paper/70 transition hover:text-acid">
                    Coverage
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-paper/40">
                Project
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-paper/70 transition hover:text-acid"
                  >
                    Source code <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href={`${GITHUB_URL}#readme`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/70 transition hover:text-acid"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/EdOverflow/can-i-take-over-xyz"
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/70 transition hover:text-acid"
                  >
                    Takeover knowledge base
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-paper/40">
                Credits
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  Built by{" "}
                  <a
                    href={PROFILE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/80 transition hover:text-acid"
                  >
                    Sharat S Unnithan
                  </a>
                </li>
                <li>Next.js · Tailwind CSS</li>
                <li>Fingerprints: can-i-take-over-xyz</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-paper/15 pt-4 font-mono text-[10px] uppercase tracking-wider text-paper/40 sm:flex-row sm:justify-between">
          <p>© 2026 SubHawk · MIT License</p>
          <p>Educational tool · Authorized targets only</p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="relative">
      <Header />
      <main>
        <Hero />
        <ScannerSection />
        <HowItWorks />
        <Coverage />
        <Ethics />
      </main>
      <Footer />
    </div>
  );
}
