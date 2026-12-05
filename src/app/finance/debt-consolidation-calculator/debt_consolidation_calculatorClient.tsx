"use client";

import { useEffect, useRef, useState, useMemo } from "react";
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
  principal: number;
  newInterest: number;
  originationFee: number;
  currentInterest: number;
  isInfinite: boolean;
}

function PremiumDonut({
  principal,
  newInterest,
  originationFee,
  currentInterest,
  isInfinite,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = principal + newInterest + originationFee;
  if (total <= 0) return null;

  const p1 = (principal / total) * 100;
  const p2 = (newInterest / total) * 100;
  const p3 = (originationFee / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const activeSegs = [p1, p2, p3].filter((p) => p > 0).length;
  const gap = activeSegs > 1 ? 1.5 : 0;

  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;
  const d3 = (p3 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap * 1.5);
  const off3 = -(d1 + d2 + gap * 2.5);

  const barBase = Math.max(
    principal,
    newInterest,
    isInfinite ? newInterest : currentInterest,
    originationFee,
    1,
  );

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
            New Total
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
            label: "Debt Principal",
            val: fmt(principal, 0),
            pct: (principal / barBase) * 100,
          },
          {
            color: "bg-emerald-500",
            label: "Consolidated Interest",
            val: fmt(newInterest, 0),
            pct: (newInterest / barBase) * 100,
          },
          {
            color: "bg-amber-400",
            label: "Current Debt Interest",
            val: isInfinite ? "Infinite" : fmt(currentInterest, 0),
            pct: isInfinite ? 100 : (currentInterest / barBase) * 100,
          },
          ...(originationFee > 0
            ? [
                {
                  color: "bg-violet-500",
                  label: "Origination Fee",
                  val: fmt(originationFee, 0),
                  pct: (originationFee / barBase) * 100,
                },
              ]
            : []),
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
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {val}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${color} transition-all duration-500`}
                style={{ width: `${Math.min(100, pct).toFixed(4)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PAYOFF COMPARISON TABLE ──────────────────────────────────────────────────

interface CompareRow {
  num: number;
  currPaid: number;
  currBal: number;
  newPaid: number;
  newBal: number;
  cumSavings: number;
}

function PayoffScheduleTable({ schedule }: { schedule: CompareRow[] }) {
  const { fmt } = useCurrency();
  const [scheduleView, setScheduleView] = useState<"monthly" | "annual">(
    "monthly",
  );

  const annualData = useMemo(() => {
    const years = Math.ceil(schedule.length / 12);
    const result: CompareRow[] = [];
    for (let year = 1; year <= years; year++) {
      const start = (year - 1) * 12;
      const end = Math.min(start + 11, schedule.length - 1);
      if (start >= schedule.length) break;
      const last = schedule[end];
      let annCurrPaid = 0;
      let annNewPaid = 0;
      for (let i = start; i <= end; i++) {
        annCurrPaid += schedule[i].currPaid;
        annNewPaid += schedule[i].newPaid;
      }
      result.push({
        num: year,
        currPaid: annCurrPaid,
        currBal: last.currBal,
        newPaid: annNewPaid,
        newBal: last.newBal,
        cumSavings: last.cumSavings,
      });
    }
    return result;
  }, [schedule]);

  const tableData = scheduleView === "monthly" ? schedule : annualData;

  return (
    <SectionCard>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
            <i className="fas fa-table-list" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Current vs. Consolidated Payoff Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {tableData.length}{" "}
              {scheduleView === "monthly" ? "monthly periods" : "years"}
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 self-start sm:self-auto">
          {(["monthly", "annual"] as const).map((view) => (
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
        <table className="w-full border-collapse min-w-[660px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              {[
                { label: "Period", align: "text-left" },
                { label: "Current Paid", align: "text-right" },
                { label: "Current Bal", align: "text-right" },
                { label: "New Paid", align: "text-right" },
                { label: "New Balance", align: "text-right" },
                { label: "Cum. Savings", align: "text-right" },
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
            {tableData.map((item, i) => (
              <tr
                key={`${item.num}-${i}`}
                className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
              >
                <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                  {scheduleView === "monthly"
                    ? `Month ${item.num}`
                    : `Year ${item.num}`}
                </td>
                <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.currPaid)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.currBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.newPaid)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.newBal)}
                </td>
                <td
                  className={`px-3.5 py-2.5 text-right font-semibold whitespace-nowrap tabular-nums text-xs ${
                    item.cumSavings >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {item.cumSavings >= 0 ? "+" : "-"}
                  {fmt(Math.abs(item.cumSavings))}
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

export default function DebtConsolidationCalculatorClient() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [totalDebt, setTotalDebt] = useState(15000);
  const [currentRate, setCurrentRate] = useState(18.9);
  const [currentMonthly, setCurrentMonthly] = useState(450);

  const [newRate, setNewRate] = useState(8.5);
  const [newTerm, setNewTerm] = useState(36);
  const [originationFeePct, setOriginationFeePct] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.totalDebt !== undefined) setTotalDebt(data.totalDebt);
            if (data.currentRate !== undefined) setCurrentRate(data.currentRate);
            if (data.currentMonthly !== undefined)
              setCurrentMonthly(data.currentMonthly);
            if (data.newRate !== undefined) setNewRate(data.newRate);
            if (data.newTerm !== undefined) setNewTerm(data.newTerm);
            if (data.originationFeePct !== undefined)
              setOriginationFeePct(data.originationFeePct);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL query params
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const safeDebt = Math.max(0, totalDebt);
    const safeCurrRate = Math.max(0, currentRate);
    const safeCurrMonthly = Math.max(0, currentMonthly);
    const safeNewRate = Math.max(0, newRate);
    const safeNewTerm = Math.max(1, Math.round(newTerm));
    const originationFee = safeDebt * (Math.max(0, originationFeePct) / 100);

    const rCurrent = safeCurrRate / 100 / 12;
    const minPaymentAllowed = safeDebt * rCurrent;
    let currentMonths = 0;
    let currentTotalInterest = 0;
    let currentTotalPaid = 0;
    let isInfinite = false;

    if (safeDebt === 0) {
      currentMonths = 0;
      currentTotalPaid = 0;
    } else if (safeCurrMonthly <= minPaymentAllowed) {
      isInfinite = true;
    } else if (rCurrent === 0) {
      currentMonths = Math.ceil(safeDebt / safeCurrMonthly);
      currentTotalPaid = safeDebt;
    } else {
      const n =
        -Math.log(1 - (safeDebt * rCurrent) / safeCurrMonthly) /
        Math.log(1 + rCurrent);
      currentMonths = Math.ceil(n);
      let remaining = safeDebt;
      for (let i = 0; i < Math.min(currentMonths, 600); i++) {
        const interestCharge = remaining * rCurrent;
        currentTotalInterest += interestCharge;
        const pmt =
          i === currentMonths - 1
            ? remaining + interestCharge
            : Math.min(remaining + interestCharge, safeCurrMonthly);
        currentTotalPaid += pmt;
        remaining = Math.max(0, remaining - (pmt - interestCharge));
      }
    }

    const rNew = safeNewRate / 100 / 12;
    let newMonthly = 0;
    let newTotalInterest = 0;
    let newTotalPayments = 0;

    if (safeDebt > 0) {
      if (rNew === 0) {
        newMonthly = safeDebt / safeNewTerm;
        newTotalPayments = safeDebt;
      } else {
        const factor = Math.pow(1 + rNew, safeNewTerm);
        newMonthly = (safeDebt * rNew * factor) / (factor - 1);
        let remaining = safeDebt;
        for (let i = 0; i < safeNewTerm; i++) {
          const interestCharge = remaining * rNew;
          newTotalInterest += interestCharge;
          const pmt =
            i === safeNewTerm - 1 ? remaining + interestCharge : newMonthly;
          newTotalPayments += pmt;
          remaining = Math.max(0, remaining - (pmt - interestCharge));
        }
      }
    }

    const newTotalPaid = newTotalPayments + originationFee;
    const totalSavings = isInfinite ? 0 : currentTotalPaid - newTotalPaid;
    const monthlySavings = safeCurrMonthly - newMonthly;
    const timeSavings = isInfinite ? 0 : currentMonths - safeNewTerm;
    const interestSaved = isInfinite
      ? 0
      : currentTotalInterest - newTotalInterest - originationFee;

    const maxSimMonths = Math.min(
      360,
      Math.max(safeNewTerm, isInfinite ? safeNewTerm : currentMonths),
    );
    const schedule: CompareRow[] = [];
    let currBal = safeDebt;
    let newBal = safeDebt;
    let cumCurrPaid = 0;
    let cumNewPaid = originationFee;

    for (let m = 1; m <= maxSimMonths; m++) {
      let currPaid = 0;
      if (currBal > 0.01) {
        const cInt = currBal * rCurrent;
        if (isInfinite) {
          currPaid = safeCurrMonthly;
          currBal = Math.max(0, currBal + cInt - safeCurrMonthly);
        } else {
          const cPrin = Math.min(currBal, Math.max(0, safeCurrMonthly - cInt));
          currPaid = cPrin + cInt;
          currBal = Math.max(0, currBal - cPrin);
        }
      }

      let newPaid = 0;
      if (m <= safeNewTerm && newBal > 0.01) {
        const nInt = newBal * rNew;
        const nPrin =
          m === safeNewTerm
            ? newBal
            : Math.min(newBal, Math.max(0, newMonthly - nInt));
        newPaid = nPrin + nInt;
        newBal = Math.max(0, newBal - nPrin);
      }

      cumCurrPaid += currPaid;
      cumNewPaid += newPaid;

      schedule.push({
        num: m,
        currPaid,
        currBal,
        newPaid,
        newBal,
        cumSavings: cumCurrPaid - cumNewPaid,
      });
    }

    return {
      safeDebt,
      safeNewTerm,
      isInfinite,
      minPaymentAllowed,
      currentMonths,
      currentTotalInterest,
      currentTotalPaid,
      newMonthly,
      newTotalInterest,
      originationFee,
      newTotalPaid,
      totalSavings,
      monthlySavings,
      timeSavings,
      interestSaved,
      schedule,
    };
  }, [
    totalDebt,
    currentRate,
    currentMonthly,
    newRate,
    newTerm,
    originationFeePct,
  ]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-link" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Consolidation Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compare current debts vs. new consolidated loan
                  </p>
                </div>
              </div>
            </div>

            {/* Current Debts Section */}
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Current Combined Debts
              </span>
            </div>

            <NumInput
              id="totalDebt"
              label="Total Debt Balance"
              value={totalDebt}
              onChange={(v) => setTotalDebt(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            <NumInput
              id="currentRate"
              label="Current Weighted APR"
              value={currentRate}
              onChange={(v) => setCurrentRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            <NumInput
              id="currentMonthly"
              label="Current Monthly Payment"
              value={currentMonthly}
              onChange={(v) => setCurrentMonthly(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* New Consolidation Loan Section */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                New Consolidation Loan
              </span>
            </div>

            <NumInput
              id="newRate"
              label="New Loan Rate (APR)"
              value={newRate}
              onChange={(v) => setNewRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="40"
              step="0.1"
            />

            <NumInput
              id="newTerm"
              label="New Loan Term"
              value={newTerm}
              onChange={(v) => setNewTerm(Math.max(1, Math.round(v)))}
              suffix={`${(result.safeNewTerm / 12).toFixed(1)} yrs`}
              min="6"
              max="120"
              step="6"
            />

            <NumInput
              id="originationFeePct"
              label="Origination Fee"
              value={originationFeePct}
              onChange={(v) => setOriginationFeePct(Math.max(0, v))}
              suffix="%"
              min="0"
              max="15"
              step="0.5"
            />

            {/* Monthly Cash Flow Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.monthlySavings >= 0
                      ? "fa-arrow-trend-down text-emerald-500"
                      : "fa-arrow-trend-up text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Monthly Impact:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.monthlySavings >= 0
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {result.monthlySavings >= 0
                  ? `Save ${fmt(result.monthlySavings, 0)}/mo`
                  : `+${fmt(Math.abs(result.monthlySavings), 0)}/mo`}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {result.isInfinite && (
              <SectionCard className="border-rose-300/70 dark:border-rose-800/70 p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0 text-sm">
                    <i
                      className="fas fa-exclamation-triangle"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Current Payment Does Not Cover Monthly Interest
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Your current payment ({fmt(currentMonthly)}/mo) is below
                      monthly interest accrued ({fmt(result.minPaymentAllowed)}
                      /mo), creating an endless balance. Consolidating sets a
                      fixed{" "}
                      <strong className="text-indigo-600 dark:text-indigo-400">
                        {result.safeNewTerm}-month
                      </strong>{" "}
                      payoff path.
                    </p>
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Hero Consolidated Payment + Cost Donut */}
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
                      New Consolidated Monthly Payment
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.newMonthly)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /mo
                      </span>
                    </div>
                  </div>
                  {(result.isInfinite || result.totalSavings > 0) && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                      <i className="fas fa-bolt text-amber-300 text-[11px]" />
                      {result.isInfinite
                        ? "Breaks infinite debt cycle"
                        : `Save ${fmt(result.totalSavings, 0)} lifetime`}
                    </div>
                  )}
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Current Monthly
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(currentMonthly)}/mo
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Lifetime Savings
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.isInfinite
                        ? "Eliminates Debt"
                        : `${result.totalSavings >= 0 ? "" : "-"}${fmt(Math.abs(result.totalSavings), 0)}`}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      New Payoff Term
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.safeNewTerm} mos
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                principal={result.safeDebt}
                newInterest={result.newTotalInterest}
                originationFee={result.originationFee}
                currentInterest={result.currentTotalInterest}
                isInfinite={result.isInfinite}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Lifetime Savings"
                value={
                  result.isInfinite
                    ? "Fixed Payoff"
                    : `${result.totalSavings >= 0 ? "+" : "-"}${fmt(Math.abs(result.totalSavings), 0)}`
                }
                accent
              />
              <StatPill
                label="New Interest"
                value={fmt(result.newTotalInterest, 0)}
              />
              <StatPill
                label="Current Interest"
                value={
                  result.isInfinite
                    ? "Infinite"
                    : fmt(result.currentTotalInterest, 0)
                }
              />
              <StatPill
                label="Term Difference"
                value={
                  result.isInfinite
                    ? `${result.safeNewTerm} mos`
                    : `${result.timeSavings >= 0 ? "-" : "+"}${Math.abs(result.timeSavings)} mos`
                }
              />
            </div>

            {/* Summary & Payoff Comparison Table */}
            <div className="w-full min-w-0 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SectionCard>
                  <SectionHead
                    iconClass="fa-scale-balanced"
                    title="Debt Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Total Debt Consolidated
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.safeDebt)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Current Path Total (
                          {result.isInfinite ? "∞" : `${result.currentMonths} mo`}
                          )
                        </span>
                        <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                          {result.isInfinite
                            ? "Infinite"
                            : fmt(result.currentTotalPaid)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                        <span>New Loan Total ({result.safeNewTerm} mo)</span>
                        <span className="font-semibold tabular-nums">
                          {fmt(result.newTotalPaid - result.originationFee)}
                        </span>
                      </div>
                      {result.originationFee > 0 && (
                        <div className="flex justify-between py-2.5 text-sm text-violet-600 dark:text-violet-400">
                          <span>Origination Fee ({originationFeePct}%)</span>
                          <span className="font-semibold tabular-nums">
                            + {fmt(result.originationFee)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Net Lifetime Savings</span>
                      <span
                        className={`text-base tabular-nums ${
                          result.isInfinite || result.totalSavings >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {result.isInfinite
                          ? "Infinite"
                          : `${result.totalSavings >= 0 ? "+" : "-"}${fmt(Math.abs(result.totalSavings))}`}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Consolidation Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Refinancing{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.safeDebt, 0)}
                        </span>{" "}
                        from{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {currentRate.toFixed(1)}% APR
                        </span>{" "}
                        to{" "}
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {newRate.toFixed(1)}% APR
                        </span>{" "}
                        sets a fixed payment of{" "}
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.newMonthly)}/mo
                        </span>
                        .
                      </p>
                    </div>

                    {!result.isInfinite && result.totalSavings > 0 && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          Consolidation saves{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(result.interestSaved, 0)}
                          </span>{" "}
                          in net borrowing costs
                          {result.timeSavings > 0
                            ? ` and clears your debt ${result.timeSavings} months sooner.`
                            : "."}
                        </p>
                      </div>
                    )}

                    {!result.isInfinite && result.totalSavings < 0 && (
                      <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                          <strong>Trade-Off Notice:</strong> This consolidation
                          plan costs{" "}
                          <strong className="tabular-nums">
                            {fmt(Math.abs(result.totalSavings), 0)}
                          </strong>{" "}
                          more overall than keeping your current payoff pace,
                          primarily due to term length or fees.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              <PayoffScheduleTable schedule={result.schedule} />
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations assume fixed monthly payments and omit variable
                credit card minimum-payment formulas or balance transfer fees.
                Avoid racking up new card balances after consolidating.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="debt-consolidation-calculator"
          calculatorName="Debt Consolidation Calculator"
          inputData={{
            totalDebt,
            currentRate,
            currentMonthly,
            newRate,
            newTerm,
            originationFeePct,
          }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
