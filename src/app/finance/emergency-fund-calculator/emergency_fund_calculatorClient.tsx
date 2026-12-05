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
  fundedAmount: number;
  remainingNeeded: number;
  targetFund: number;
}

function PremiumDonut({
  fundedAmount,
  remainingNeeded,
  targetFund,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  if (targetFund <= 0) return null;

  const cappedFunded = Math.min(fundedAmount, targetFund);
  const p1 = (cappedFunded / targetFund) * 100;
  const p2 = (remainingNeeded / targetFund) * 100;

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
              stroke="#10b981"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d2 - gap)} ${circ - Math.max(0, d2 - gap)}`}
              strokeDashoffset={off2}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Target Fund
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(targetFund)}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: "Current Savings",
            val: fundedAmount,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Remaining Needed",
            val: remainingNeeded,
            pct: p2,
          },
        ].map(({ color, label, val, pct }) => (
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
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BUILDUP SCHEDULE TABLE ───────────────────────────────────────────────────

interface BuildRow {
  num: number;
  date: string;
  begBal: number;
  deposit: number;
  endBal: number;
  monthsCovered: number;
  progressPct: number;
}

function BuildScheduleTable({ schedule }: { schedule: BuildRow[] }) {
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
              Savings Build-Up Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {schedule.length}{" "}
              {schedule.length === 1 ? "monthly step" : "monthly steps"} to full
              coverage
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
        <table className="w-full border-collapse min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              {[
                { label: "Period", align: "text-left" },
                { label: "Date", align: "text-left" },
                { label: "Beginning Bal", align: "text-right" },
                { label: "Contribution", align: "text-right" },
                { label: "Ending Bal", align: "text-right" },
                { label: "Runway", align: "text-right" },
                { label: "Funded %", align: "text-right" },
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
                key={item.num}
                className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
              >
                <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                  Month {item.num}
                </td>
                <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                  {item.date}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.begBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  + {fmt(item.deposit)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.endBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums text-xs">
                  {item.monthsCovered.toFixed(1)} mos
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {item.progressPct.toFixed(1)}%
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

const COVERAGE_PRESETS = [3, 6, 9, 12, 18, 24];
const TIMELINE_PRESETS = [6, 12, 18, 24, 36, 60];

export default function EmergencyFundCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [monthlyExpenses, setMonthlyExpenses] = useState(4000);
  const [months, setMonths] = useState(6);
  const [currentSavings, setCurrentSavings] = useState(5000);
  const [timelineMonths, setTimelineMonths] = useState(12);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.monthlyExpenses === "number")
          setMonthlyExpenses(data.monthlyExpenses);
        if (typeof data.months === "number") setMonths(data.months);
        if (typeof data.currentSavings === "number")
          setCurrentSavings(data.currentSavings);
        if (typeof data.timelineMonths === "number")
          setTimelineMonths(data.timelineMonths);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore invalid shared query payloads
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safeExpenses = Math.max(0, monthlyExpenses);
    const safeMonths = Math.max(1, Math.min(36, Math.round(months || 1)));
    const safeSavings = Math.max(0, currentSavings);
    const safeTimeline = Math.max(
      1,
      Math.min(120, Math.round(timelineMonths || 1)),
    );

    const targetFund = safeExpenses * safeMonths;
    const remainingNeeded = Math.max(0, targetFund - safeSavings);
    const surplus = Math.max(0, safeSavings - targetFund);
    const percentageComplete =
      targetFund > 0 ? Math.min(100, (safeSavings / targetFund) * 100) : 100;
    const monthlySavingTarget = remainingNeeded / safeTimeline;
    const weeklySavingTarget = (monthlySavingTarget * 12) / 52;
    const currentMonthsCovered =
      safeExpenses > 0 ? safeSavings / safeExpenses : 0;

    const isComplete = remainingNeeded <= 0;
    let status = "Getting Started";
    if (isComplete) status = "Fully Funded";
    else if (percentageComplete >= 50) status = "On Track";
    else if (percentageComplete >= 20) status = "Making Progress";

    const startDate = new Date();
    const targetDateObj = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + (isComplete ? 0 : safeTimeline),
      1,
    );
    const targetDateLabel = isComplete
      ? "Already Funded"
      : targetDateObj.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });

    const schedule: BuildRow[] = [];
    if (!isComplete && monthlySavingTarget > 0) {
      let runningBal = safeSavings;
      for (let i = 1; i <= safeTimeline; i++) {
        const begBal = runningBal;
        runningBal = Math.min(targetFund, begBal + monthlySavingTarget);
        const d = new Date(
          startDate.getFullYear(),
          startDate.getMonth() + i,
          1,
        );
        schedule.push({
          num: i,
          date: d.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
          begBal,
          deposit: runningBal - begBal,
          endBal: runningBal,
          monthsCovered: safeExpenses > 0 ? runningBal / safeExpenses : 0,
          progressPct:
            targetFund > 0 ? Math.min(100, (runningBal / targetFund) * 100) : 100,
        });
      }
    }

    return {
      targetFund,
      remainingNeeded,
      surplus,
      percentageComplete,
      monthlySavingTarget,
      weeklySavingTarget,
      currentMonthsCovered,
      isComplete,
      status,
      targetDateLabel,
      schedule,
    };
  }, [monthlyExpenses, months, currentSavings, timelineMonths]);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Emergency Fund Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-umbrella" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Emergency Fund Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter living costs, coverage goal, and timeline
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Monthly Living Expenses */}
            <NumInput
              id="monthlyExpenses"
              label="Monthly Essential Expenses"
              value={monthlyExpenses}
              onChange={(v) => setMonthlyExpenses(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="100"
            />

            {/* 2. Coverage Period (Months) */}
            <NumInput
              id="months"
              label="Target Coverage Period"
              value={months}
              onChange={(v) =>
                setMonths(Math.max(1, Math.min(36, Math.round(v))))
              }
              suffix="mos"
              min="1"
              max="36"
              step="1"
            />

            {/* Quick Coverage Presets */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Coverage Presets (Months)
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {COVERAGE_PRESETS.map((m) => {
                  const active = months === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMonths(m)}
                      className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                        active
                          ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white shadow-xs"
                          : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-600"
                      }`}
                    >
                      {m}m
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Current Emergency Savings */}
            <NumInput
              id="currentSavings"
              label="Current Emergency Savings"
              value={currentSavings}
              onChange={(v) => setCurrentSavings(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            {/* 4. Savings Timeline */}
            <NumInput
              id="timelineMonths"
              label="Timeline to Reach Goal"
              value={timelineMonths}
              onChange={(v) =>
                setTimelineMonths(Math.max(1, Math.min(120, Math.round(v))))
              }
              suffix={`${(Math.max(1, timelineMonths) / 12).toFixed(1)} yrs`}
              min="1"
              max="120"
              step="1"
            />

            {/* Quick Timeline Presets */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Timeline Presets (Months)
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {TIMELINE_PRESETS.map((m) => {
                  const active = timelineMonths === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTimelineMonths(m)}
                      className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                        active
                          ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white shadow-xs"
                          : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-600"
                      }`}
                    >
                      {m}m
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Runway Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.isComplete
                      ? "fa-circle-check text-emerald-500"
                      : "fa-shield-halved text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Current Runway:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.isComplete
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {result.currentMonthsCovered.toFixed(1)} mos ({result.status})
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Target Fund + Breakdown Donut */}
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
                      Target Emergency Fund ({months}{" "}
                      {months === 1 ? "Month" : "Months"})
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.targetFund)}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        result.isComplete
                          ? "fa-circle-check text-emerald-300"
                          : "fa-hourglass-half text-amber-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {result.percentageComplete.toFixed(1)}% Funded &middot;{" "}
                    {result.status}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Current Savings
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.max(0, currentSavings))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Remaining Gap
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.remainingNeeded)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Monthly Goal ({timelineMonths} mo)
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.isComplete
                        ? "Goal Reached"
                        : `${fmt(result.monthlySavingTarget)}/mo`}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                fundedAmount={Math.max(0, currentSavings)}
                remainingNeeded={result.remainingNeeded}
                targetFund={result.targetFund}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Monthly Target"
                value={
                  result.isComplete
                    ? "Funded"
                    : fmt(result.monthlySavingTarget, 0)
                }
                sub={
                  result.isComplete
                    ? "Reserve complete"
                    : `For ${timelineMonths} months`
                }
                accent
              />
              <StatPill
                label="Weekly Target"
                value={
                  result.isComplete
                    ? "Funded"
                    : fmt(result.weeklySavingTarget, 0)
                }
                sub="Auto-transfer pace"
              />
              <StatPill
                label="Current Runway"
                value={`${result.currentMonthsCovered.toFixed(1)} mos`}
                sub={`At ${fmt(monthlyExpenses, 0)}/mo`}
              />
              <StatPill
                label="Target Completion"
                value={result.targetDateLabel}
                sub={`${result.percentageComplete.toFixed(0)}% complete`}
              />
            </div>

            {/* Fund Breakdown & Readiness Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Reserve Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Monthly Essential Expenses
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, monthlyExpenses))}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Coverage Target
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {months} {months === 1 ? "month" : "months"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                      <span>Current Emergency Savings</span>
                      <span className="font-semibold tabular-nums">
                        - {fmt(Math.max(0, currentSavings))}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                      <span>Remaining Needed</span>
                      <span className="font-semibold tabular-nums">
                        {fmt(result.remainingNeeded)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Emergency Goal</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.targetFund)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Readiness Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {result.isComplete ? (
                        <>
                          Your{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(currentSavings)}
                          </span>{" "}
                          reserve covers{" "}
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {result.currentMonthsCovered.toFixed(1)} months
                          </span>{" "}
                          of expenses
                          {result.surplus > 0
                            ? ` — ${fmt(result.surplus)} above your ${months}-month goal.`
                            : `, meeting your ${months}-month target.`}
                        </>
                      ) : (
                        <>
                          To close the remaining{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(result.remainingNeeded)}
                          </span>{" "}
                          gap in{" "}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {timelineMonths} months
                          </span>
                          , set aside{" "}
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                            {fmt(result.monthlySavingTarget)}/mo
                          </span>{" "}
                          (about{" "}
                          <span className="font-semibold tabular-nums">
                            {fmt(result.weeklySavingTarget)}/wk
                          </span>
                          ).
                        </>
                      )}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                    <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                      <strong>Recommended Benchmark:</strong>{" "}
                      {months < 3
                        ? "Consider targeting at least 3–6 months of core expenses for durable income protection."
                        : months <= 6
                          ? "A 3–6 month reserve is ideal for dual-income or steady salaried households."
                          : "A 6+ month reserve provides strong resilience for single-income households, freelancers, or variable pay."}
                    </p>
                  </div>

                  {!result.isComplete &&
                    result.currentMonthsCovered < 1 &&
                    monthlyExpenses > 0 && (
                      <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                          <strong>Starter Milestone First:</strong> Reaching your
                          first full month ({fmt(monthlyExpenses)}) requires{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(Math.max(0, monthlyExpenses - currentSavings))}
                          </span>{" "}
                          more — keep your emergency fund in an FDIC-insured
                          high-yield savings account for instant access.
                        </p>
                      </div>
                    )}
                </div>
              </SectionCard>
            </div>

            <BuildScheduleTable schedule={result.schedule} />

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Base your target on essential monthly obligations (housing,
                utilities, groceries, insurance, and minimum debt payments).
                High-yield savings interest is not included in the build-up
                schedule, which may help you reach your goal slightly sooner.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="emergency-fund-calculator"
        calculatorName="Emergency Fund Calculator"
        inputData={{
          monthlyExpenses,
          months,
          currentSavings,
          timelineMonths,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
