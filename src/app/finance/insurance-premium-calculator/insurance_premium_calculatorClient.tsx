"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CalculatorActions from "@/components/CalculatorActions";
import { useCurrency } from "@/hooks/useCurrency";

// ─── Shared Input Components ──────────────────────────────────────────────────

interface LabelProps {
  children: React.ReactNode;
  htmlFor?: string;
}

function Label({ children, htmlFor }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
    >
      {children}
    </label>
  );
}

interface NumInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: string;
  min?: string;
  max?: string;
  placeholder?: string;
}

function NumInput({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = "any",
  min = "0",
  max,
  placeholder,
}: NumInputProps) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative group">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          value={isNaN(value) ? "" : value}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            onChange(isNaN(v) ? 0 : v);
          }}
          className={`w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 ${
            prefix ? "pl-8" : "pl-3.5"
          } ${suffix ? (suffix.length > 2 ? "pr-16" : "pr-10") : "pr-3.5"}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

interface SectionCardProps {
  children: React.ReactNode;
  className?: string;
}

function SectionCard({ children, className = "" }: SectionCardProps) {
  return (
    <div
      className={`bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

type SectionHeadColor = "indigo" | "amber" | "emerald" | "violet";

interface SectionHeadProps {
  iconClass: string;
  title: string;
  badge?: string;
  color?: SectionHeadColor;
}

function SectionHead({
  iconClass,
  title,
  badge,
  color = "indigo",
}: SectionHeadProps) {
  const colors: Record<SectionHeadColor, string> = {
    indigo:
      "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400",
    amber:
      "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400",
    emerald:
      "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400",
    violet:
      "bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400",
  };
  return (
    <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-2.5">
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${colors[color]}`}
        >
          <i className={`fas ${iconClass}`} aria-hidden="true" />
        </span>
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {title}
        </span>
      </div>
      {badge && (
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </div>
  );
}

interface StatPillProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

function StatPill({ label, value, sub, accent = false }: StatPillProps) {
  return (
    <div
      className={`rounded-2xl px-4 py-3.5 border transition-colors ${
        accent
          ? "bg-indigo-50/80 dark:bg-indigo-950/45 border-indigo-200/70 dark:border-indigo-800/60 shadow-[0_2px_10px_-4px_rgba(79,70,229,0.08)] dark:shadow-[0_4px_14px_-6px_rgba(0,0,0,0.45)]"
          : "bg-white/95 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800/90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.04)] dark:shadow-[0_4px_14px_-6px_rgba(0,0,0,0.45)]"
      }`}
    >
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
        {label}
      </div>
      <div
        className={`text-base sm:text-lg font-bold tabular-nums tracking-tight ${
          accent
            ? "text-indigo-600 dark:text-indigo-400"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
}

interface PolicySlice {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

function PremiumDonut({
  items,
  totalAnnual,
}: {
  items: PolicySlice[];
  totalAnnual: number;
}) {
  const { fmt, fmtShort } = useCurrency();
  const active = [...items]
    .filter((d) => d.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  if (totalAnnual <= 0 || active.length === 0) return null;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = active.length > 1 ? 1.5 : 0;

  const slices = active.reduce<
    (PolicySlice & {
      annual: number;
      strokeDash: number;
      offset: number;
      nextOffset: number;
    })[]
  >((acc, d) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    const strokeDash = (d.percentage / 100) * circ;
    acc.push({
      ...d,
      annual: d.amount * 12,
      strokeDash: Math.max(0, strokeDash - gap),
      offset: -prevOffset,
      nextOffset: prevOffset + strokeDash + gap,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 p-4 sm:p-5">
      <div
        className="relative flex-shrink-0"
        style={{ width: 140, height: 140 }}
      >
        <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
          <circle
            cx="65"
            cy="65"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            className="text-slate-100 dark:text-slate-800"
          />
          {slices.map((slice) => (
            <circle
              key={slice.category}
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke={slice.color}
              strokeWidth="14"
              strokeDasharray={`${slice.strokeDash} ${circ - slice.strokeDash}`}
              strokeDashoffset={slice.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Annual Cost
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(totalAnnual)}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 flex-1 min-w-0 w-full">
        {slices.slice(0, 5).map((slice) => (
          <div key={slice.category}>
            <div className="flex justify-between text-xs mb-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                  {slice.category}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                  {slice.percentage.toFixed(1)}%
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {fmt(slice.annual, 0)}/yr
                </span>
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${slice.percentage}%`,
                  backgroundColor: slice.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function InsurancePremiumCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [health, setHealth] = useState(300);
  const [auto, setAuto] = useState(150);
  const [home, setHome] = useState(120);
  const [life, setLife] = useState(50);
  const [disability, setDisability] = useState(30);
  const [other, setOther] = useState(20);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.health === "number") setHealth(data.health);
        if (typeof data.auto === "number") setAuto(data.auto);
        if (typeof data.home === "number") setHome(data.home);
        if (typeof data.life === "number") setLife(data.life);
        if (typeof data.disability === "number")
          setDisability(data.disability);
        if (typeof data.other === "number") setOther(data.other);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safePolicies = [
      {
        category: "Health Insurance",
        amount: Math.max(0, health),
        color: "#6366f1",
      },
      {
        category: "Auto Insurance",
        amount: Math.max(0, auto),
        color: "#10b981",
      },
      {
        category: "Home Insurance",
        amount: Math.max(0, home),
        color: "#f59e0b",
      },
      {
        category: "Life Insurance",
        amount: Math.max(0, life),
        color: "#8b5cf6",
      },
      {
        category: "Disability Insurance",
        amount: Math.max(0, disability),
        color: "#06b6d4",
      },
      {
        category: "Other Insurance",
        amount: Math.max(0, other),
        color: "#64748b",
      },
    ];

    const totalMonthly = safePolicies.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    const totalAnnual = totalMonthly * 12;

    const breakdown: PolicySlice[] = safePolicies.map((item) => ({
      ...item,
      percentage: totalMonthly > 0 ? (item.amount / totalMonthly) * 100 : 0,
    }));

    const sortedBreakdown = [...breakdown].sort((a, b) => b.amount - a.amount);
    const highestPolicy = sortedBreakdown[0];
    const activePoliciesCount = safePolicies.filter((p) => p.amount > 0).length;
    const bundleSavingsEstimate =
      auto > 0 && home > 0 ? (Math.max(0, auto) + Math.max(0, home)) * 12 * 0.12 : 0;

    return {
      totalMonthly,
      totalAnnual,
      breakdown,
      sortedBreakdown,
      highestPolicy,
      activePoliciesCount,
      bundleSavingsEstimate,
    };
  }, [health, auto, home, life, disability, other]);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Monthly Policy Premiums ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i
                    className="fas fa-file-invoice-dollar"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Policy Premium Inputs
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter your monthly cost per policy
                  </p>
                </div>
              </div>
            </div>

            <NumInput
              id="health"
              label="Health Insurance"
              value={health}
              onChange={(v) => setHealth(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="10"
            />
            <NumInput
              id="auto"
              label="Auto Insurance"
              value={auto}
              onChange={(v) => setAuto(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="10"
            />
            <NumInput
              id="home"
              label="Home / Renters Insurance"
              value={home}
              onChange={(v) => setHome(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="10"
            />
            <NumInput
              id="life"
              label="Life Insurance"
              value={life}
              onChange={(v) => setLife(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="10"
            />
            <div className="grid grid-cols-2 gap-3">
              <NumInput
                id="disability"
                label="Disability"
                value={disability}
                onChange={(v) => setDisability(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="5"
              />
              <NumInput
                id="other"
                label="Other Policies"
                value={other}
                onChange={(v) => setOther(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="5"
              />
            </div>

            {/* Annual Policy Cost Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className="fas fa-shield-halved text-indigo-500 text-xs"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Annual Commitment:
                </span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 tabular-nums">
                {fmt(result.totalAnnual, 0)}/yr
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Monthly Premium + Breakdown Donut */}
            <SectionCard className="border-indigo-500/20 dark:border-indigo-400/20">
              <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-blue-600 dark:from-indigo-950 dark:via-slate-900 dark:to-indigo-900/70 p-4 sm:p-6 text-white">
                <div
                  className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full opacity-20 blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, #ffffff 0%, transparent 70%)",
                  }}
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100/80 mb-1">
                      Total Monthly Insurance Premiums
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.totalMonthly)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /mo
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className="fas fa-shield-check text-emerald-300 text-[11px]"
                      aria-hidden="true"
                    />
                    {result.activePoliciesCount} Active{" "}
                    {result.activePoliciesCount === 1 ? "Policy" : "Policies"}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Annual Total
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalAnnual)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Quarterly Reserve
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalAnnual / 4)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Daily Cost
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalAnnual / 365)}/day
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                items={result.breakdown}
                totalAnnual={result.totalAnnual}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Annual Total"
                value={fmt(result.totalAnnual, 0)}
                sub="12-month expenditure"
                accent
              />
              <StatPill
                label="Largest Policy"
                value={fmt(result.highestPolicy.amount, 0)}
                sub={`${result.highestPolicy.category.replace(" Insurance", "")} (${result.highestPolicy.percentage.toFixed(0)}%)`}
              />
              <StatPill
                label="Quarterly Reserve"
                value={fmt(result.totalAnnual / 4, 0)}
                sub="Every 3 months"
              />
              <StatPill
                label="5-Year Outlay"
                value={fmt(result.totalAnnual * 5, 0)}
                sub="At current premiums"
              />
            </div>

            {/* Category Summary & Savings Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Coverage Group Summary"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Health &amp; Disability
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, health) + Math.max(0, disability))}/mo
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Auto &amp; Home Property
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, auto) + Math.max(0, home))}/mo
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Life &amp; Supplemental
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, life) + Math.max(0, other))}/mo
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                      <span>Annual Total (12 mos)</span>
                      <span className="font-semibold tabular-nums">
                        {fmt(result.totalAnnual)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Monthly Premiums</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.totalMonthly)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Policy & Cost Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Your largest insurance expense is{" "}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {result.highestPolicy.category}
                      </span>{" "}
                      at{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(result.highestPolicy.amount)}/mo
                      </span>{" "}
                      ({result.highestPolicy.percentage.toFixed(1)}% of your
                      total coverage budget).
                    </p>
                  </div>

                  {result.bundleSavingsEstimate > 0 ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Bundle &amp; Pay-in-Full Tip:</strong> Bundling
                        Home + Auto often reduces premiums by 10–15% (around{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(result.bundleSavingsEstimate, 0)}/yr
                        </span>{" "}
                        potential savings), and annual billing can waive
                        installment fees.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Annual Review Tip:</strong> Comparing quotes
                        annually and raising deductibles alongside an emergency
                        fund can lower monthly outlays without sacrificing core
                        protection.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Policy Breakdown Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Policy Cost Breakdown"
                badge={`${result.activePoliciesCount} active`}
                color="indigo"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[520px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "Policy Type", align: "text-left" },
                        { label: "Monthly", align: "text-right" },
                        { label: "Quarterly", align: "text-right" },
                        { label: "Annual", align: "text-right" },
                        { label: "Share", align: "text-right" },
                      ].map((h) => (
                        <th
                          key={h.label}
                          className={`bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 ${h.align} font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700`}
                        >
                          {h.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {result.sortedBreakdown.map((item) => (
                      <tr
                        key={item.category}
                        className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                      >
                        <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-medium whitespace-nowrap text-xs">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.category}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                          {fmt(item.amount)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                          {fmt(item.amount * 3, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-800 dark:text-slate-100 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(item.amount * 12, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                          {item.percentage.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                For household budgeting estimates only. Actual insurance
                premiums vary by coverage limits, deductibles, location, claims
                history, and insurer discounts.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="insurance-premium-calculator"
        calculatorName="Insurance Premium Calculator"
        inputData={{ health, auto, home, life, disability, other }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
