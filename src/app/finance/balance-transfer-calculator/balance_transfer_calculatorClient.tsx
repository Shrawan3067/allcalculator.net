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
  transferFee: number;
}

function PremiumDonut({
  principal,
  newInterest,
  transferFee,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = principal + newInterest + transferFee;
  if (total <= 0) return null;

  const p1 = (principal / total) * 100;
  const p2 = (newInterest / total) * 100;
  const p3 = (transferFee / total) * 100;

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
            New Cost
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
            label: "Transferred Balance",
            val: principal,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "New Card Interest",
            val: newInterest,
            pct: p2,
          },
          {
            color: "bg-amber-400",
            label: "Transfer Fee",
            val: transferFee,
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
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {fmt(val, 0)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-500`}
                  style={{ width: `${pct.toFixed(4)}%` }}
                />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ─── PAYOFF COMPARISON TABLE ──────────────────────────────────────────────────

interface TransferRow {
  num: number;
  phase: string;
  currBal: number;
  currInt: number;
  newBal: number;
  newInt: number;
  cumSavings: number;
}

function TransferScheduleTable({ schedule }: { schedule: TransferRow[] }) {
  const { fmt } = useCurrency();
  const [scheduleView, setScheduleView] = useState<"monthly" | "annual">(
    "monthly",
  );

  const annualData = useMemo(() => {
    const years = Math.ceil(schedule.length / 12);
    const result: TransferRow[] = [];
    for (let year = 1; year <= years; year++) {
      const start = (year - 1) * 12;
      const end = Math.min(start + 11, schedule.length - 1);
      if (start >= schedule.length) break;
      const last = schedule[end];
      let annCurrInt = 0;
      let annNewInt = 0;
      for (let i = start; i <= end; i++) {
        annCurrInt += schedule[i].currInt;
        annNewInt += schedule[i].newInt;
      }
      result.push({
        num: year,
        phase: `Year ${year}`,
        currBal: last.currBal,
        currInt: annCurrInt,
        newBal: last.newBal,
        newInt: annNewInt,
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
              Card Balance Comparison Schedule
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
                { label: "Phase", align: "text-left" },
                { label: "Current Int.", align: "text-right" },
                { label: "Current Bal", align: "text-right" },
                { label: "Transfer Int.", align: "text-right" },
                { label: "Transfer Bal", align: "text-right" },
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
                <td className="px-3.5 py-2.5 whitespace-nowrap text-xs">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.phase === "Promo"
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {item.phase}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.currInt)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.currBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.newInt)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap tabular-nums text-xs">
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

export default function BalanceTransferCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [currentBalance, setCurrentBalance] = useState(5000);
  const [currentRate, setCurrentRate] = useState(18.9);
  const [newRate, setNewRate] = useState(0);
  const [newStandardRate, setNewStandardRate] = useState(24.9);
  const [transferFee, setTransferFee] = useState(3);
  const [promoPeriod, setPromoPeriod] = useState(15);
  const [monthlyPayment, setMonthlyPayment] = useState(200);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.currentBalance !== undefined)
              setCurrentBalance(data.currentBalance);
            if (data.currentRate !== undefined) setCurrentRate(data.currentRate);
            if (data.newRate !== undefined) setNewRate(data.newRate);
            if (data.newStandardRate !== undefined)
              setNewStandardRate(data.newStandardRate);
            if (data.transferFee !== undefined) setTransferFee(data.transferFee);
            if (data.promoPeriod !== undefined) setPromoPeriod(data.promoPeriod);
            if (data.monthlyPayment !== undefined)
              setMonthlyPayment(data.monthlyPayment);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL query params
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const safeBalance = Math.max(0, currentBalance);
    const safeCurrApr = Math.max(0, currentRate);
    const safePromoApr = Math.max(0, newRate);
    const safeStdApr = Math.max(0, newStandardRate);
    const safeFeePct = Math.max(0, transferFee);
    const safePromoMonths = Math.max(1, Math.round(promoPeriod));
    const safeMonthly = Math.max(0, monthlyPayment);

    const rCurrent = safeCurrApr / 100 / 12;
    const rPromo = safePromoApr / 100 / 12;
    const rStandard = safeStdApr / 100 / 12;

    const feeAmount = safeBalance * (safeFeePct / 100);
    const startingNewBalance = safeBalance + feeAmount;

    const promoPayoffMonthly =
      rPromo === 0
        ? startingNewBalance / safePromoMonths
        : (startingNewBalance * rPromo * Math.pow(1 + rPromo, safePromoMonths)) /
          (Math.pow(1 + rPromo, safePromoMonths) - 1);

    const infiniteDebtCurrent =
      safeBalance > 0 && safeMonthly <= safeBalance * rCurrent;
    let infiniteDebtNew = false;

    let balCurr = safeBalance;
    let balNew = startingNewBalance;
    let interestCurrent = 0;
    let interestNew = 0;
    let monthsCurrent = 0;
    let monthsNew = 0;
    let totalPaidCurrent = 0;
    let totalPaidNew = 0;

    const schedule: TransferRow[] = [];

    for (let m = 1; m <= 360; m++) {
      let cInt = 0;
      let cPaid = 0;
      if (balCurr > 0.01) {
        cInt = balCurr * rCurrent;
        interestCurrent += cInt;
        if (infiniteDebtCurrent) {
          cPaid = safeMonthly;
          balCurr = Math.max(0, balCurr + cInt - safeMonthly);
        } else {
          const cPrin = Math.min(balCurr, Math.max(0, safeMonthly - cInt));
          cPaid = cPrin + cInt;
          balCurr = Math.max(0, balCurr - cPrin);
        }
        monthsCurrent = m;
        totalPaidCurrent += cPaid;
      }

      const activeR = m <= safePromoMonths ? rPromo : rStandard;
      let nInt = 0;
      let nPaid = 0;
      if (balNew > 0.01) {
        if (m > safePromoMonths && balNew * activeR >= safeMonthly) {
          infiniteDebtNew = true;
        }
        nInt = balNew * activeR;
        interestNew += nInt;
        if (infiniteDebtNew) {
          nPaid = safeMonthly;
          balNew = Math.max(0, balNew + nInt - safeMonthly);
        } else {
          const nPrin = Math.min(balNew, Math.max(0, safeMonthly - nInt));
          nPaid = nPrin + nInt;
          balNew = Math.max(0, balNew - nPrin);
        }
        monthsNew = m;
        totalPaidNew += nPaid;
      }

      schedule.push({
        num: m,
        phase: m <= safePromoMonths ? "Promo" : "Standard",
        currBal: balCurr,
        currInt: cInt,
        newBal: balNew,
        newInt: nInt,
        cumSavings: totalPaidCurrent - totalPaidNew,
      });

      if (balCurr <= 0.01 && balNew <= 0.01) break;
    }

    const totalCostCurrent = safeBalance + interestCurrent;
    const totalCostNew = safeBalance + feeAmount + interestNew;
    const totalSavings = totalCostCurrent - totalCostNew;
    const monthsSaved = monthsCurrent - monthsNew;
    const clearedWithinPromo = !infiniteDebtNew && monthsNew <= safePromoMonths;

    return {
      safeBalance,
      safePromoMonths,
      transferFeeAmount: feeAmount,
      startingNewBalance,
      promoPayoffMonthly,
      currentInterest: interestCurrent,
      newInterest: interestNew,
      totalCostCurrent,
      totalCostNew,
      totalSavings,
      payoffTimeCurrent: monthsCurrent,
      payoffTimeNew: monthsNew,
      monthsSaved,
      clearedWithinPromo,
      infiniteDebtCurrent,
      infiniteDebtNew,
      schedule,
    };
  }, [
    currentBalance,
    currentRate,
    newRate,
    newStandardRate,
    transferFee,
    promoPeriod,
    monthlyPayment,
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
                  <i className="fas fa-credit-card" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Transfer Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compare current card APR vs. balance transfer offer
                  </p>
                </div>
              </div>
            </div>

            {/* Current Card Section */}
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Current Credit Card
              </span>
            </div>

            <NumInput
              id="currentBalance"
              label="Current Balance"
              value={currentBalance}
              onChange={(v) => setCurrentBalance(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="250"
            />

            <NumInput
              id="currentRate"
              label="Current Interest Rate (APR)"
              value={currentRate}
              onChange={(v) => setCurrentRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            {/* New Balance Transfer Card Section */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Balance Transfer Card
              </span>
            </div>

            <NumInput
              id="newRate"
              label="Promotional APR"
              value={newRate}
              onChange={(v) => setNewRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="40"
              step="0.1"
            />

            <NumInput
              id="promoPeriod"
              label="Promotional Period"
              value={promoPeriod}
              onChange={(v) => setPromoPeriod(Math.max(1, Math.round(v)))}
              suffix="mos"
              min="1"
              max="60"
              step="3"
            />

            <NumInput
              id="transferFee"
              label="Balance Transfer Fee"
              value={transferFee}
              onChange={(v) => setTransferFee(Math.max(0, v))}
              suffix="%"
              min="0"
              max="10"
              step="0.5"
            />

            <NumInput
              id="newStandardRate"
              label="Post-Promo Standard APR"
              value={newStandardRate}
              onChange={(v) => setNewStandardRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            {/* Monthly Repayment */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="monthlyPayment"
                  className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Planned Monthly Payment
                </label>
                {Math.abs(monthlyPayment - result.promoPayoffMonthly) > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setMonthlyPayment(
                        Math.ceil(result.promoPayoffMonthly),
                      )
                    }
                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer tabular-nums"
                  >
                    Clear in {result.safePromoMonths}m (
                    {fmt(Math.ceil(result.promoPayoffMonthly), 0)})
                  </button>
                )}
              </div>
              <div className="relative group">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                  {symbol}
                </span>
                <input
                  id="monthlyPayment"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={25}
                  value={isNaN(monthlyPayment) ? "" : monthlyPayment}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setMonthlyPayment(isNaN(v) ? 0 : Math.max(0, v));
                  }}
                  className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 pl-8 pr-3.5"
                />
              </div>
            </div>

            {/* Transfer Fee Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className="fas fa-receipt text-amber-500 text-xs"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Upfront Transfer Fee:
                </span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 tabular-nums">
                {fmt(result.transferFeeAmount)} ({transferFee}%)
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {(result.infiniteDebtCurrent || result.infiniteDebtNew) && (
              <SectionCard className="border-rose-300/70 dark:border-rose-800/70 p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0 text-sm">
                    <i
                      className="fas fa-triangle-exclamation"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Payment Too Low to Cover Monthly Interest
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Your monthly payment ({fmt(monthlyPayment)}/mo) is less
                      than or equal to accrued monthly interest
                      {result.infiniteDebtNew
                        ? " after the promotional window expires."
                        : " on your current card."}{" "}
                      Consider increasing payments toward{" "}
                      <strong className="text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(Math.ceil(result.promoPayoffMonthly), 0)}/mo
                      </strong>{" "}
                      to eliminate the balance within {result.safePromoMonths}{" "}
                      months.
                    </p>
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Hero Savings Banner + Cost Donut */}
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
                      {result.totalSavings >= 0
                        ? "Estimated Net Transfer Savings"
                        : "Estimated Net Transfer Loss"}
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {result.totalSavings >= 0 ? "" : "-"}
                      {fmt(Math.abs(result.totalSavings))}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        net
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i className="fas fa-bolt text-amber-300 text-[11px]" />
                    {result.clearedWithinPromo
                      ? `Paid off within ${result.safePromoMonths}-mo promo`
                      : `${Math.max(0, result.monthsSaved)} mos faster`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Current Total Cost
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.infiniteDebtCurrent
                        ? "Never Ends"
                        : fmt(result.totalCostCurrent)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      New Total Cost
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.infiniteDebtNew
                        ? "Never Ends"
                        : fmt(result.totalCostNew)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Promo Payoff Target
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.ceil(result.promoPayoffMonthly), 0)}/mo
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                principal={result.safeBalance}
                newInterest={result.newInterest}
                transferFee={result.transferFeeAmount}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Net Savings"
                value={
                  (result.totalSavings >= 0 ? "+" : "-") +
                  fmt(Math.abs(result.totalSavings), 0)
                }
                accent
              />
              <StatPill
                label="Transfer Fee"
                value={fmt(result.transferFeeAmount, 0)}
              />
              <StatPill
                label="Current Payoff"
                value={
                  result.infiniteDebtCurrent
                    ? "Never"
                    : `${result.payoffTimeCurrent} mos`
                }
              />
              <StatPill
                label="New Payoff"
                value={
                  result.infiniteDebtNew
                    ? "Never"
                    : `${result.payoffTimeNew} mos`
                }
              />
            </div>

            {/* Summary & Schedule */}
            <div className="w-full min-w-0 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SectionCard>
                  <SectionHead
                    iconClass="fa-receipt"
                    title="Cost Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Current Card Interest
                        </span>
                        <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                          {fmt(result.currentInterest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                        <span>New Card Interest</span>
                        <span className="font-semibold tabular-nums">
                          {fmt(result.newInterest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                        <span>Transfer Fee ({transferFee}%)</span>
                        <span className="font-semibold tabular-nums">
                          + {fmt(result.transferFeeAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Starting New Balance
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.startingNewBalance)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Net Savings vs. Staying</span>
                      <span
                        className={`text-base tabular-nums ${
                          result.totalSavings >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {result.totalSavings >= 0 ? "+" : "-"}
                        {fmt(Math.abs(result.totalSavings))}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Transfer Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Paying{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(monthlyPayment)}/mo
                        </span>{" "}
                        after a{" "}
                        <span className="font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                          {fmt(result.transferFeeAmount)}
                        </span>{" "}
                        fee clears your transferred balance in{" "}
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {result.payoffTimeNew} months
                        </span>
                        .
                      </p>
                    </div>

                    {result.totalSavings > 0 ? (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          {result.clearedWithinPromo ? (
                            <>
                              You eliminate the full debt before the{" "}
                              <strong>{newStandardRate}%</strong> standard APR
                              kicks in, saving{" "}
                              <strong className="tabular-nums">
                                {fmt(result.totalSavings, 0)}
                              </strong>{" "}
                              net.
                            </>
                          ) : (
                            <>
                              Paying{" "}
                              <strong className="tabular-nums">
                                {fmt(Math.ceil(result.promoPayoffMonthly), 0)}
                                /mo
                              </strong>{" "}
                              clears the balance before the{" "}
                              {result.safePromoMonths}-month promo ends and
                              avoids post-promo {newStandardRate}% APR.
                            </>
                          )}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                          <strong>Not Cost-Effective:</strong> The {transferFee}%
                          fee and post-promo {newStandardRate}% APR exceed your
                          current card&apos;s interest cost. Increase monthly
                          payments or look for a lower transfer fee.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              <TransferScheduleTable schedule={result.schedule} />
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Estimates assume no new purchases are charged to either card and
                payments arrive on time so the promotional APR is not revoked.
                Actual card terms vary by issuer.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="balance-transfer-calculator"
          calculatorName="Balance Transfer Calculator"
          inputData={{
            currentBalance,
            currentRate,
            newRate,
            newStandardRate,
            transferFee,
            promoPeriod,
            monthlyPayment,
          }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
