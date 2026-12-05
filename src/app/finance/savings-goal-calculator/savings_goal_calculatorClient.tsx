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
  startingSavings: number;
  monthlyDeposits: number;
  interest: number;
}

function PremiumDonut({
  startingSavings,
  monthlyDeposits,
  interest,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = startingSavings + monthlyDeposits + interest;
  if (total <= 0) return null;

  const p1 = (startingSavings / total) * 100;
  const p2 = (monthlyDeposits / total) * 100;
  const p3 = (interest / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const activeCount = [p1, p2, p3].filter((p) => p > 0).length;
  const gap = activeCount > 1 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;
  const d3 = (p3 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + (p1 > 0 ? gap * 1.5 : 0));
  const off3 = -(d1 + d2 + ((p1 > 0 ? 1 : 0) + (p2 > 0 ? 1 : 0)) * gap * 1.25);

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
          {p3 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d3 - gap)} ${circ - Math.max(0, d3 - gap)}`}
              strokeDashoffset={off3}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Goal Total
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
            label: "Starting Savings",
            val: startingSavings,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Future Monthly Deposits",
            val: monthlyDeposits,
            pct: p2,
          },
          {
            color: "bg-amber-400",
            label: "Compound Interest",
            val: interest,
            pct: p3,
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

// ─── GOAL MILESTONE SCHEDULE ──────────────────────────────────────────────────

interface GoalRow {
  num: number;
  label: string;
  begBal: number;
  deposits: number;
  interest: number;
  endBal: number;
  progressPct: number;
}

function GoalScheduleTable({
  annualSchedule,
  monthlySchedule,
}: {
  annualSchedule: GoalRow[];
  monthlySchedule: GoalRow[];
}) {
  const { fmt } = useCurrency();
  const [scheduleView, setScheduleView] = useState<"annual" | "monthly">(
    "annual",
  );

  const tableData =
    scheduleView === "annual" ? annualSchedule : monthlySchedule;

  return (
    <SectionCard>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
            <i className="fas fa-table-list" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Goal Milestone Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {tableData.length}{" "}
              {scheduleView === "annual"
                ? tableData.length === 1
                  ? "year"
                  : "years"
                : tableData.length === 1
                  ? "month"
                  : "months"}
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 self-start sm:self-auto">
          {(["annual", "monthly"] as const).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => setScheduleView(view)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all capitalize ${
                scheduleView === view
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {view.charAt(0).toUpperCase() + view.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
        <table className="w-full border-collapse min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              {[
                { label: "Period", align: "text-left" },
                { label: "Beginning Bal", align: "text-right" },
                { label: "Deposits", align: "text-right" },
                { label: "Interest", align: "text-right" },
                { label: "Ending Bal", align: "text-right" },
                { label: "Goal Progress", align: "text-right" },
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
            {tableData.map((item) => (
              <tr
                key={`${scheduleView}-${item.num}`}
                className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
              >
                <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                  {item.label}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.begBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.deposits)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.interest)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.endBal)}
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

const YEAR_PRESETS = [1, 2, 3, 5, 10, 15, 20];

export default function SavingsGoalCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [goalAmount, setGoalAmount] = useState(50000);
  const [currentSavings, setCurrentSavings] = useState(10000);
  const [interestRate, setInterestRate] = useState(4.5);
  const [compounding, setCompounding] = useState<
    "daily" | "monthly" | "quarterly" | "annually"
  >("monthly");
  const [targetDate, setTargetDate] = useState(5);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.goalAmount === "number") setGoalAmount(data.goalAmount);
        if (typeof data.currentSavings === "number")
          setCurrentSavings(data.currentSavings);
        if (typeof data.interestRate === "number")
          setInterestRate(data.interestRate);
        if (
          data.compounding === "daily" ||
          data.compounding === "monthly" ||
          data.compounding === "quarterly" ||
          data.compounding === "annually"
        )
          setCompounding(data.compounding);
        if (typeof data.targetDate === "number") setTargetDate(data.targetDate);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const fv = Math.max(0, goalAmount);
    const pv = Math.max(0, currentSavings);
    const safeRate = Math.max(0, interestRate);
    const safeYears = Math.max(1, Math.min(50, Math.round(targetDate || 1)));
    const totalMonths = safeYears * 12;

    const rAnnual = safeRate / 100;
    const nComp =
      compounding === "daily"
        ? 365
        : compounding === "monthly"
          ? 12
          : compounding === "quarterly"
            ? 4
            : 1;

    const rMo = Math.pow(1 + rAnnual / nComp, nComp / 12) - 1;
    const effectiveAPY = (Math.pow(1 + rAnnual / nComp, nComp) - 1) * 100;

    const fvCurrentOnly = pv * Math.pow(1 + rMo, totalMonths);
    const goalCoveredByInitial = fv <= fvCurrentOnly;

    let monthlySavings = 0;
    if (!goalCoveredByInitial) {
      const remainingTarget = fv - fvCurrentOnly;
      if (rMo === 0) {
        monthlySavings = remainingTarget / totalMonths;
      } else {
        monthlySavings =
          (remainingTarget * rMo) / (Math.pow(1 + rMo, totalMonths) - 1);
      }
    }

    const zeroAprMonthlySavings = Math.max(0, fv - pv) / totalMonths;

    // Simulate month-by-month growth schedule
    const annualSchedule: GoalRow[] = [];
    const monthlySchedule: GoalRow[] = [];
    const startDate = new Date();
    let currentBal = pv;
    let totalMonthlyDeposits = 0;
    let globalMonth = 0;

    for (let y = 1; y <= safeYears; y++) {
      const yearBeg = currentBal;
      let yearDeposits = 0;

      for (let m = 1; m <= 12; m++) {
        globalMonth += 1;
        const mBeg = currentBal;
        const interest = currentBal * rMo;
        currentBal = currentBal + interest + monthlySavings;
        yearDeposits += monthlySavings;

        const d = new Date(
          startDate.getFullYear(),
          startDate.getMonth() + globalMonth,
          1,
        );
        monthlySchedule.push({
          num: globalMonth,
          label: `Mo ${globalMonth} (${d.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          })})`,
          begBal: mBeg,
          deposits: monthlySavings,
          interest,
          endBal: currentBal,
          progressPct: fv > 0 ? Math.min(100, (currentBal / fv) * 100) : 100,
        });
      }

      totalMonthlyDeposits += yearDeposits;
      annualSchedule.push({
        num: y,
        label: `Year ${y}`,
        begBal: yearBeg,
        deposits: yearDeposits,
        interest: currentBal - yearBeg - yearDeposits,
        endBal: currentBal,
        progressPct: fv > 0 ? Math.min(100, (currentBal / fv) * 100) : 100,
      });
    }

    const finalBalance = currentBal;
    const totalContributions = pv + totalMonthlyDeposits;
    const totalInterest = Math.max(0, finalBalance - totalContributions);
    const targetDateObj = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + totalMonths,
      1,
    );
    const targetDateLabel = targetDateObj.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });

    return {
      monthlySavings,
      weeklySavings: (monthlySavings * 12) / 52,
      zeroAprMonthlySavings,
      monthlyInterestSavings: Math.max(0, zeroAprMonthlySavings - monthlySavings),
      totalMonthlyDeposits,
      totalContributions,
      totalInterest,
      finalBalance,
      effectiveAPY,
      goalCoveredByInitial,
      startingPct: fv > 0 ? Math.min(100, (pv / fv) * 100) : 100,
      interestShare: finalBalance > 0 ? (totalInterest / finalBalance) * 100 : 0,
      targetDateLabel,
      annualSchedule,
      monthlySchedule,
    };
  }, [goalAmount, currentSavings, interestRate, compounding, targetDate]);

  const compoundingLabel =
    compounding === "daily"
      ? "Daily"
      : compounding === "monthly"
        ? "Monthly"
        : compounding === "quarterly"
          ? "Quarterly"
          : "Annually";

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Goal Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-bullseye" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Savings Goal Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter target goal, starting balance, and deadline
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Goal Amount */}
            <NumInput
              id="goalAmount"
              label="Target Goal Amount"
              value={goalAmount}
              onChange={(v) => setGoalAmount(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="1000"
            />

            {/* 2. Current Savings */}
            <NumInput
              id="currentSavings"
              label="Current Savings Balance"
              value={currentSavings}
              onChange={(v) => setCurrentSavings(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            {/* 3. Interest Rate */}
            <NumInput
              id="interestRate"
              label="Annual Interest Rate"
              value={interestRate}
              onChange={(v) => setInterestRate(Math.max(0, Math.min(50, v)))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            {/* 4. Compounding Frequency */}
            <div>
              <Label htmlFor="compounding">Compounding Frequency</Label>
              <select
                id="compounding"
                value={compounding}
                onChange={(e) =>
                  setCompounding(
                    e.target.value as
                      | "daily"
                      | "monthly"
                      | "quarterly"
                      | "annually",
                  )
                }
                className="w-full h-10.5 px-3.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 cursor-pointer"
              >
                <option value="daily">Daily (365/yr)</option>
                <option value="monthly">Monthly (12/yr)</option>
                <option value="quarterly">Quarterly (4/yr)</option>
                <option value="annually">Annually (1/yr)</option>
              </select>
            </div>

            {/* 5. Target Date (Years) */}
            <NumInput
              id="targetDate"
              label="Target Time Horizon"
              value={targetDate}
              onChange={(v) =>
                setTargetDate(Math.max(1, Math.min(50, Math.round(v))))
              }
              suffix="yrs"
              min="1"
              max="50"
              step="1"
            />

            {/* Quick Year Presets */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Timeline Presets (Years)
              </div>
              <div className="grid grid-cols-7 gap-1">
                {YEAR_PRESETS.map((y) => {
                  const active = targetDate === y;
                  return (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setTargetDate(y)}
                      className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                        active
                          ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white shadow-xs"
                          : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-600"
                      }`}
                    >
                      {y}y
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Starting Progress Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.goalCoveredByInitial
                      ? "fa-circle-check text-emerald-500"
                      : "fa-chart-line text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Starting Progress:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.goalCoveredByInitial
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {result.goalCoveredByInitial
                  ? "Already Funded"
                  : `${result.startingPct.toFixed(0)}% Funded`}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Monthly Savings + Donut */}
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
                      Required Monthly Savings
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.monthlySavings)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /mo
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className="fas fa-calendar-check text-emerald-300 text-[11px]"
                      aria-hidden="true"
                    />
                    {result.goalCoveredByInitial
                      ? "Goal Covered by Existing Savings"
                      : `Target: ${result.targetDateLabel}`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Goal Target
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.max(0, goalAmount))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Interest
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalInterest)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Final Projected Balance
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.finalBalance)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                startingSavings={Math.max(0, currentSavings)}
                monthlyDeposits={result.totalMonthlyDeposits}
                interest={result.totalInterest}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Monthly Savings"
                value={fmt(result.monthlySavings, 0)}
                sub={`${targetDate * 12} monthly deposits`}
                accent
              />
              <StatPill
                label="Weekly Equivalent"
                value={fmt(result.weeklySavings, 0)}
                sub="Auto-transfer pace"
              />
              <StatPill
                label="Total Interest"
                value={fmt(result.totalInterest, 0)}
                sub={`${result.interestShare.toFixed(1)}% of total`}
              />
              <StatPill
                label="Total Contributed"
                value={fmt(result.totalContributions, 0)}
                sub={`${result.effectiveAPY.toFixed(2)}% APY`}
              />
            </div>

            {/* Funding Breakdown & Strategy Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Goal Funding Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Starting Savings
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, currentSavings))}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                      <span>Future Deposits ({targetDate * 12} mos)</span>
                      <span className="font-semibold tabular-nums">
                        + {fmt(result.totalMonthlyDeposits)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                      <span>Compound Interest Earned</span>
                      <span className="font-semibold tabular-nums">
                        + {fmt(result.totalInterest)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Compounding &amp; APY
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {compoundingLabel} ({result.effectiveAPY.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Projected Balance ({result.targetDateLabel})</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.finalBalance)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Goal Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {result.goalCoveredByInitial ? (
                        <>
                          Your existing{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(currentSavings)}
                          </span>{" "}
                          will compound to{" "}
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {fmt(result.finalBalance)}
                          </span>{" "}
                          by {result.targetDateLabel}, exceeding your{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(goalAmount)}
                          </span>{" "}
                          target without additional contributions.
                        </>
                      ) : (
                        <>
                          Saving{" "}
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                            {fmt(result.monthlySavings)}/mo
                          </span>{" "}
                          (about{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(result.weeklySavings)}/wk
                          </span>
                          ) reaches{" "}
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {fmt(goalAmount)}
                          </span>{" "}
                          by {result.targetDateLabel}.
                        </>
                      )}
                    </p>
                  </div>

                  {result.monthlyInterestSavings > 0.5 && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Interest Benefit:</strong> Earning{" "}
                        {result.effectiveAPY.toFixed(2)}% APY lowers your
                        required savings by{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(result.monthlyInterestSavings)}/mo
                        </span>{" "}
                        compared to a 0% account ({fmt(result.zeroAprMonthlySavings)}
                        /mo).
                      </p>
                    </div>
                  )}

                  {result.goalCoveredByInitial &&
                    result.finalBalance > goalAmount && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          <strong>Projected Surplus:</strong> You are on track to
                          finish{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(result.finalBalance - goalAmount)}
                          </span>{" "}
                          above your target goal.
                        </p>
                      </div>
                    )}
                </div>
              </SectionCard>
            </div>

            <GoalScheduleTable
              annualSchedule={result.annualSchedule}
              monthlySchedule={result.monthlySchedule}
            />

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations assume consistent end-of-month contributions and a
                steady interest rate before taxes or inflation. Actual savings
                yields may fluctuate with market rates.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="savings-goal-calculator"
        calculatorName="Savings Goal Calculator"
        inputData={{
          goalAmount,
          currentSavings,
          interestRate,
          compounding,
          targetDate,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
