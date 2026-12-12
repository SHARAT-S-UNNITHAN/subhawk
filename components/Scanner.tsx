"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { DEMO_SCAN } from "@/lib/demo";
import {
  computeStats,
  resultsToCsv,
  STATUS_LABELS,
  type HostResult,
  type ScanResponse,
  type ScanStatus,
} from "@/lib/takeover";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Lock,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "@/components/icons";

const STATUS_STYLES: Record<ScanStatus, string> = {
  vulnerable: "bg-blaze text-paper",
  review: "bg-amber-300 text-ink",
  safe: "bg-acid text-ink",
  error: "bg-paper-dim text-ink",
};

const FILTERS = ["all", "vulnerable", "review", "safe"] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_LABELS: Record<Filter, string> = {
  all: "All",
  vulnerable: "Takeover risk",
  review: "Review",
  safe: "Safe",
};

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div
      className={`border-2 border-paper/25 px-3 py-2.5 ${
        accent ? `${accent} border-ink` : "bg-paper/5"
      }`}
    >
      <p className="text-2xl font-black leading-none">{value}</p>
      <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] opacity-70">
        {label}
      </p>
    </div>
  );
}

function ResultRow({ result }: { result: HostResult }) {
  const addresses = result.addresses;
  const extra = addresses.length > 4 ? ` +${addresses.length - 4} more` : "";

  return (
    <li
      className={`border-2 border-ink bg-white p-4 ${
        result.status === "vulnerable"
          ? "border-l-[10px] border-l-blaze"
          : result.status === "review"
            ? "border-l-[10px] border-l-amber-300"
            : result.status === "safe"
              ? "border-l-[10px] border-l-acid"
              : ""
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`border-2 border-ink px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider ${
            STATUS_STYLES[result.status]
          }`}
        >
          {STATUS_LABELS[result.status]}
        </span>
        <span className="break-all font-mono text-sm font-bold">
          {result.hostname}
        </span>
        {result.service && (
          <span className="ml-auto border border-ink/20 bg-paper px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
            {result.service}
          </span>
        )}
      </div>

      <dl className="mt-3 space-y-1 font-mono text-[11px] text-ink/60">
        {result.cnames.length > 0 && (
          <div className="break-all">
            <dt className="inline text-ink/40">CNAME → </dt>
            <dd className="inline">{result.cnames.join(", ")}</dd>
          </div>
        )}
        {addresses.length > 0 && (
          <div className="break-all">
            <dt className="inline text-ink/40">A/AAAA → </dt>
            <dd className="inline">
              {addresses.slice(0, 4).join(", ")}
              {extra}
            </dd>
          </div>
        )}
        {result.httpStatus && (
          <div>
            <dt className="inline text-ink/40">HTTP → </dt>
            <dd className="inline">{result.httpStatus}</dd>
          </div>
        )}
      </dl>

      {result.evidence && (
        <p className="mt-3 border-l-4 border-blaze bg-paper px-3 py-2 font-mono text-xs leading-relaxed">
          {result.evidence}
        </p>
      )}

      {result.note && (
        <p className="mt-2 text-xs leading-relaxed text-ink/60">{result.note}</p>
      )}
    </li>
  );
}

function Report({
  result,
  filter,
  setFilter,
}: {
  result: ScanResponse;
  filter: Filter;
  setFilter: (filter: Filter) => void;
}) {
  const stats = useMemo(() => computeStats(result.results), [result]);
  const visible = useMemo(
    () =>
      filter === "all"
        ? result.results
        : result.results.filter((item) => item.status === filter),
    [result, filter],
  );

  const exportJson = () =>
    downloadFile(
      `subhawk-${result.domain}.json`,
      JSON.stringify(result, null, 2),
      "application/json",
    );

  const exportCsv = () =>
    downloadFile(
      `subhawk-${result.domain}.csv`,
      resultsToCsv(result.results),
      "text/csv",
    );

  return (
    <div id="results" className="scroll-mt-24">
      <div className="hard bg-ink p-5 text-paper sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-paper/60">
              Scan report
            </p>
            <h3 className="mt-1 break-all text-2xl font-black uppercase tracking-tight">
              {result.domain}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-paper/60">
              {result.results.length} hosts · {(result.durationMs / 1000).toFixed(1)}s ·{" "}
              {new Date(result.scannedAt).toLocaleString()}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {result.demo && (
              <span className="border-2 border-acid bg-acid px-2 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-ink">
                Sample data
              </span>
            )}
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 border-2 border-paper/30 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition hover:border-acid hover:text-acid"
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 border-2 border-paper/30 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition hover:border-acid hover:text-acid"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Hosts" value={stats.total} />
          <Stat
            label="Takeover risk"
            value={stats.vulnerable}
            accent="bg-blaze text-paper"
          />
          <Stat label="Review" value={stats.review} accent="bg-amber-300 text-ink" />
          <Stat label="Safe" value={stats.safe} accent="bg-acid text-ink" />
        </div>

        {result.warnings.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {result.warnings.map((warning) => (
              <li
                key={warning}
                className="flex items-start gap-2 border-l-2 border-amber-300/70 pl-2 font-mono text-[11px] leading-relaxed text-paper/70"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                {warning}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => {
          const count =
            item === "all" ? stats.total : stats[item as keyof typeof stats];
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`inline-flex items-center gap-2 border-2 border-ink px-3 py-1.5 font-mono text-[10px] font-black uppercase tracking-wider transition ${
                active
                  ? "bg-ink text-paper"
                  : "bg-white hover:bg-acid"
              }`}
            >
              {FILTER_LABELS[item]}
              <span
                className={`border border-current px-1.5 py-0.5 text-[9px] ${
                  active ? "text-acid" : "text-ink/60"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 border-2 border-dashed border-ink/30 bg-white/60 p-6 text-center font-mono text-xs uppercase tracking-wider text-ink/50">
          No hosts in this category.
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {visible.map((item) => (
            <ResultRow key={`${item.hostname}-${item.status}`} result={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Scanner() {
  const [domain, setDomain] = useState("");
  const [discover, setDiscover] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const target = domain.trim();

    if (!target) {
      setError("Enter a domain first, for example example.com.");
      return;
    }
    if (!authorized) {
      setError("Confirm that you own this domain or have written permission.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setFilter("all");

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain: target, discover, authorized: true }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof (payload as { error?: unknown }).error === "string"
            ? (payload as { error: string }).error
            : "The scan failed. Try again in a moment.";
        setError(message);
        return;
      }

      const report = payload as ScanResponse;
      setResult(report);
      setDomain(report.domain);
    } catch {
      setError("Network error — check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function runDemo() {
    setError(null);
    setLoading(false);
    setFilter("all");
    setDomain("example.com");
    setResult(DEMO_SCAN);
  }

  return (
    <div ref={resultsRef} className="space-y-6">
      <form
        id="scan-form"
        onSubmit={handleSubmit}
        className="hard bg-white p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ink/50">
              Target
            </p>
            <h2 className="mt-1 text-2xl font-black uppercase tracking-tight">
              Run a scan
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-paper px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider">
            <Lock className="h-3 w-3" /> Permission required
          </span>
        </div>

        <label
          htmlFor="target"
          className="mt-6 block font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ink/60"
        >
          Domain
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              id="target"
              name="domain"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="example.com"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="h-12 w-full border-2 border-ink bg-paper pl-10 pr-3 font-mono text-sm font-semibold uppercase tracking-wide outline-none placeholder:text-ink/30 focus:bg-white focus:ring-4 focus:ring-acid"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !authorized || domain.trim().length === 0}
            className="hard-sm press inline-flex h-12 shrink-0 items-center justify-center gap-2 border-2 border-ink bg-ink px-5 font-mono text-xs font-black uppercase tracking-wider text-paper disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            {loading ? (
              <>
                <Radar className="h-4 w-4 radar-spinner" /> Scanning
              </>
            ) : (
              <>
                Scan now <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={discover}
              onChange={(event) => setDiscover(event.target.checked)}
              className="h-4 w-4 accent-[#ff4d00]"
            />
            Discover subdomains from certificate transparency logs
          </label>
          <button
            type="button"
            onClick={runDemo}
            className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] font-bold uppercase tracking-wider underline decoration-2 underline-offset-4 transition hover:text-blaze"
          >
            <Zap className="h-3.5 w-3.5" /> Run demo scan
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 border-2 border-ink/15 bg-paper-dim/60 p-3 text-xs leading-relaxed">
          <input
            type="checkbox"
            checked={authorized}
            onChange={(event) => setAuthorized(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#ff4d00]"
          />
          <span>
            I <strong>own this domain</strong> or have written permission to
            test it. I understand SubHawk performs DNS lookups and may request
            public web pages.
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 border-2 border-blaze bg-blaze/10 p-3 text-sm font-semibold"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-blaze" />
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-5 flex items-center gap-4 border-2 border-dashed border-ink/40 bg-paper p-4">
            <Radar className="h-9 w-9 shrink-0 radar-spinner text-blaze" />
            <div>
              <p className="font-mono text-xs font-black uppercase tracking-wider">
                Scanning {domain.trim() || "target"}…
              </p>
              <p className="mt-0.5 text-xs text-ink/60">
                Resolving CNAMEs · probing providers · matching fingerprints
              </p>
            </div>
            <span className="ml-auto h-2.5 w-2.5 shrink-0 bg-blaze blink" />
          </div>
        )}
      </form>

      {result ? (
        <Report result={result} filter={filter} setFilter={setFilter} />
      ) : (
        !loading && (
          <div className="hard-sm bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center border-2 border-ink bg-acid">
                <Radar className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-black uppercase tracking-tight">
                  No scan yet
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink/40">
                  Awaiting a target
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/60">
              Point SubHawk at a domain you own. It resolves every host, flags
              CNAMEs pointing at takeover-prone services, and verifies provider
              error pages — without exploiting anything.
            </p>
            <div className="mt-4 grid gap-2 font-mono text-[11px] font-semibold sm:grid-cols-3">
              <div className="border-2 border-ink bg-paper px-3 py-2">
                01 — discover hosts
              </div>
              <div className="border-2 border-ink bg-paper px-3 py-2">
                02 — resolve CNAMEs
              </div>
              <div className="border-2 border-ink bg-paper px-3 py-2">
                03 — verify providers
              </div>
            </div>
            <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink/40">
              <ShieldCheck className="h-3.5 w-3.5" /> Try the demo to see a
              sample report instantly
            </p>
          </div>
        )
      )}
    </div>
  );
}
