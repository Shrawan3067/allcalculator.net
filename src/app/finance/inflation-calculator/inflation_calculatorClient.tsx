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

interface PremiumDonutProps {
  originalAmount: number;
  inflationAdded: number;
}

function PremiumDonut({ originalAmount, inflationAdded }: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = originalAmount + inflationAdded;
  if (total <= 0) return null;

  const p1 = (originalAmount / total) * 100;
  const p2 = (inflationAdded / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = p1 > 0 && p2 > 0 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap);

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
          {p1 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#6366f1"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d1 - gap)} ${circ - Math.max(0, d1 - gap)}`}
              strokeDashoffset={off1}
            />
          )}
          {p2 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d2 - gap)} ${circ - Math.max(0, d2 - gap)}`}
              strokeDashoffset={off2}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Future Cost
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(total)}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: "Original Base Cost",
            val: originalAmount,
            pct: p1,
          },
          {
            color: "bg-amber-400",
            label: "Cumulative Inflation Added",
            val: inflationAdded,
            pct: p2,
          },
        ]
          .filter((x) => x.pct > 0)
          .map(({ color, label, val, pct }) => (
            <div key={label}>
              <div className="flex justify-between text-xs mb-0.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`}
                  />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {pct.toFixed(1)}%
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {fmt(val, 0)}
                  </span>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ─── INFLATION SCHEDULE TABLE ─────────────────────────────────────────────────

interface InflationRow {
  year: number;
  adjustedAmount: number;
  yearlyIncrease: number;
  cumulativePct: number;
  purchasingPowerPct: number;
  realValue: number;
}

function InflationScheduleTable({ schedule }: { schedule: InflationRow[] }) {
  const { fmt } = useCurrency();
  if (schedule.length === 0) return null;

  return (
    <SectionCard>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
            <i className="fas fa-table-list" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Year-by-Year Purchasing Power Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {schedule.length}{" "}
              {schedule.length === 1 ? "year projection" : "years projected"}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
        <table className="w-full border-collapse min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              {[
                { label: "Year", align: "text-left" },
                { label: "Adjusted Cost", align: "text-right" },
                { label: "Annual Increase", align: "text-right" },
                { label: "Cum. Inflation", align: "text-right" },
                { label: "Purchasing Power", align: "text-right" },
                { label: "Real Cash Value", align: "text-right" },
              ].map((h) => (
                <th
                  key={h.label}
                  className={`sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 ${h.align} font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700`}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {schedule.map((item) => (
              <tr
                key={item.year}
                className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
              >
                <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap text-xs">
                  {item.year}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.adjustedAmount)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                  + {fmt(item.yearlyIncrease)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  +{item.cumulativePct.toFixed(1)}%
                </td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  {item.purchasingPowerPct.toFixed(1)}%
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.realValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

const RATE_PRESETS = [
  { label: "2.0%", value: 2.0 },
  { label: "3.0%", value: 3.0 },
  { label: "3.5%", value: 3.5 },
  { label: "5.0%", value: 5.0 },
  { label: "7.0%", value: 7.0 },
];

export default function InflationCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [amount, setAmount] = useState(1000);
  const [startYear, setStartYear] = useState(2020);
  const [endYear, setEndYear] = useState(2024);
  const [inflationRate, setInflationRate] = useState(3.5);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.amount === "number") setAmount(data.amount);
        if (typeof data.startYear === "number") setStartYear(data.startYear);
        if (typeof data.endYear === "number") setEndYear(data.endYear);
        if (typeof data.inflationRate === "number")
          setInflationRate(data.inflationRate);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safeAmount = Math.max(0, amount);
    const safeRate = Math.max(0, Math.min(50, inflationRate));
    const years = Math.max(0, Math.round(endYear) - Math.round(startYear));

    if (years <= 0) {
      return {
        adjustedAmount: safeAmount,
        inflationImpact: 0,
        purchasingPower: 100,
        realValueOfOriginal: safeAmount,
        cumulativeInflationPct: 0,
        doublingYears: safeRate > 0 ? 72 / safeRate : 0,
        years: 0,
        invalidSpan: endYear < startYear,
        schedule: [] as InflationRow[],
      };
    }

    const cappedYears = Math.min(years, 100);
    const r = safeRate / 100;
    const schedule: InflationRow[] = [];
    let prevAmount = safeAmount;

    for (let i = 1; i <= cappedYears; i++) {
      const currentAmount = safeAmount * Math.pow(1 + r, i);
      const yearlyIncrease = currentAmount - prevAmount;
      const purchasingPowerPct =
        currentAmount > 0 ? (safeAmount / currentAmount) * 100 : 100;
      const realValue =
        currentAmount > 0 ? (safeAmount * safeAmount) / currentAmount : 0;
      const cumulativePct =
        safeAmount > 0 ? ((currentAmount - safeAmount) / safeAmount) * 100 : 0;

      schedule.push({
        year: Math.round(startYear) + i,
        adjustedAmount: currentAmount,
        yearlyIncrease,
        cumulativePct,
        purchasingPowerPct,
        realValue,
      });
      prevAmount = currentAmount;
    }

    const adjustedAmount = safeAmount * Math.pow(1 + r, years);
    const inflationImpact = adjustedAmount - safeAmount;
    const purchasingPower =
      adjustedAmount > 0 ? (safeAmount / adjustedAmount) * 100 : 100;
    const realValueOfOriginal = (purchasingPower * safeAmount) / 100;
    const cumulativeInflationPct =
      safeAmount > 0 ? (inflationImpact / safeAmount) * 100 : 0;

    return {
      adjustedAmount,
      inflationImpact,
      purchasingPower,
      realValueOfOriginal,
      cumulativeInflationPct,
      doublingYears: safeRate > 0 ? 72 / safeRate : 0,
      years,
      invalidSpan: false,
      schedule,
    };
  }, [amount, startYear, endYear, inflationRate]);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Inflation Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Inflation Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter amount, years, and annual inflation rate
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Original Amount */}
            <NumInput
              id="amount"
              label="Starting Amount"
              value={amount}
              onChange={(v) => setAmount(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="100"
            />

            {/* 2. Start & End Years */}
            <div className="grid grid-cols-2 gap-3">
              <NumInput
                id="startYear"
                label="Start Year"
                value={startYear}
                onChange={(v) => setStartYear(Math.round(v))}
                min="1900"
                max="2100"
                step="1"
              />
              <NumInput
                id="endYear"
                label="End Year"
                value={endYear}
                onChange={(v) => setEndYear(Math.round(v))}
                min="1900"
                max="2100"
                step="1"
              />
            </div>

            {/* 3. Annual Inflation Rate */}
            <NumInput
              id="inflationRate"
              label="Annual Inflation Rate"
              value={inflationRate}
              onChange={(v) => setInflationRate(Math.max(0, Math.min(50, v)))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            {/* Quick Rate Presets */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Rate Presets (Annual)
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {RATE_PRESETS.map((preset) => {
                  const active = Math.abs(inflationRate - preset.value) < 0.01;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setInflationRate(preset.value)}
                      className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                        active
                          ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white shadow-xs"
                          : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-600"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cumulative Inflation Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.invalidSpan
                      ? "fa-triangle-exclamation text-rose-500"
                      : "fa-arrow-trend-up text-amber-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Cumulative Impact:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.invalidSpan
                    ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                    : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                }`}
              >
                {result.invalidSpan
                  ? "End < Start Year"
                  : `+${result.cumulativeInflationPct.toFixed(1)}% (${result.years} yrs)`}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Adjusted Amount + Donut */}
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
                      Inflation-Adjusted Equivalent ({endYear})
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.adjustedAmount)}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className="fas fa-arrow-trend-up text-amber-300 text-[11px]"
                      aria-hidden="true"
                    />
                    +{result.cumulativeInflationPct.toFixed(1)}% over{" "}
                    {result.years} {result.years === 1 ? "yr" : "yrs"}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Starting Amount ({startYear})
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.max(0, amount))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Price Increase
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      + {fmt(result.inflationImpact)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Real Cash Value ({endYear})
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.realValueOfOriginal)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                originalAmount={Math.max(0, amount)}
                inflationAdded={result.inflationImpact}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Inflation Added"
                value={`+${fmt(result.inflationImpact, 0)}`}
                sub={`+${result.cumulativeInflationPct.toFixed(1)}% cumulative`}
                accent
              />
              <StatPill
                label="Purchasing Power"
                value={`${result.purchasingPower.toFixed(1)}%`}
                sub="Of original retained"
              />
              <StatPill
                label="Real Cash Value"
                value={fmt(result.realValueOfOriginal, 0)}
                sub={`In ${startYear} dollars`}
              />
              <StatPill
                label="Doubling Time"
                value={
                  result.doublingYears > 0
                    ? `${result.doublingYears.toFixed(1)} yrs`
                    : "—"
                }
                sub="Rule of 72 estimate"
              />
            </div>

            {/* Inflation Summary & Purchasing Power Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Inflation Summary"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Starting Value ({startYear})
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, amount))}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Elapsed Period
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {result.years} {result.years === 1 ? "year" : "years"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Annual Inflation Rate
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {inflationRate.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                      <span>Cumulative Inflation</span>
                      <span className="font-semibold tabular-nums">
                        + {fmt(result.inflationImpact)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Equivalent Cost ({endYear})</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.adjustedAmount)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Purchasing Power Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Goods costing{" "}
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {fmt(Math.max(0, amount))}
                      </span>{" "}
                      in {startYear} cost{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(result.adjustedAmount)}
                      </span>{" "}
                      in {endYear}. Meanwhile,{" "}
                      <span className="font-semibold tabular-nums">
                        {fmt(Math.max(0, amount))}
                      </span>{" "}
                      kept uninvested holds only{" "}
                      <span className="font-semibold tabular-nums">
                        {fmt(result.realValueOfOriginal)}
                      </span>{" "}
                      of its original buying power.
                    </p>
                  </div>

                  {result.doublingYears > 0 && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Rule of 72 Benchmark:</strong> At{" "}
                        {inflationRate.toFixed(1)}% annual inflation, prices
                        double (and uninvested cash loses half its purchasing
                        power) roughly every{" "}
                        <span className="font-bold tabular-nums">
                          {result.doublingYears.toFixed(1)} years
                        </span>
                        .
                      </p>
                    </div>
                  )}

                  {result.invalidSpan && (
                    <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                      <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                        <strong>Year Range Notice:</strong> Set End Year later
                        than Start Year to project cumulative price inflation
                        over time.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            <InflationScheduleTable schedule={result.schedule} />

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations apply a constant compound annual inflation rate
                over the selected year span. Actual year-to-year Consumer Price
                Index (CPI) changes vary across categories and economic cycles.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="inflation-calculator"
        calculatorName="Inflation Calculator"
        inputData={{ amount, startYear, endYear, inflationRate }}
        resultData={{
          adjustedAmount: result.adjustedAmount,
          inflationImpact: result.inflationImpact,
          purchasingPower: result.purchasingPower,
          years: result.years,
        }}
        resultRef={resultRef}
      />
    </div>
  );
}
