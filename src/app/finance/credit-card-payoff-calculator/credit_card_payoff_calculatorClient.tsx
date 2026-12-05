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
  principal: number;
  interest: number;
}

function PremiumDonut({ principal, interest }: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = principal + interest;
  if (total <= 0) return null;

  const p1 = (principal / total) * 100;
  const p2 = (interest / total) * 100;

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
            Total Paid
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
            label: "Principal Balance",
            val: principal,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Total Interest",
            val: interest,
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
                    {pct.toFixed(0)}%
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

// ─── AMORTIZATION TABLE ───────────────────────────────────────────────────────

interface AmortRow {
  num: number;
  date: string;
  begBal: number;
  payment: number;
  principal: number;
  interest: number;
  endBal: number;
  cumInt: number;
}

function AmortTable({ schedule }: { schedule: AmortRow[] }) {
  const { fmt } = useCurrency();
  const [scheduleView, setScheduleView] = useState<"monthly" | "annual">(
    "monthly",
  );

  const annualData = useMemo(() => {
    const years = Math.ceil(schedule.length / 12);
    const result: AmortRow[] = [];
    for (let year = 1; year <= years; year++) {
      const start = (year - 1) * 12;
      const end = Math.min(start + 11, schedule.length - 1);
      if (start >= schedule.length) break;
      const first = schedule[start];
      const last = schedule[end];
      let annPayment = 0;
      let annPrin = 0;
      let annInt = 0;
      for (let i = start; i <= end; i++) {
        annPayment += schedule[i].payment;
        annPrin += schedule[i].principal;
        annInt += schedule[i].interest;
      }
      result.push({
        num: year,
        date: `Year ${year}`,
        begBal: first.begBal,
        payment: annPayment,
        principal: annPrin,
        interest: annInt,
        endBal: last.endBal,
        cumInt: last.cumInt,
      });
    }
    return result;
  }, [schedule]);

  const tableData = scheduleView === "monthly" ? schedule : annualData;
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
              Payoff Amortization Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {tableData.length}{" "}
              {scheduleView === "monthly"
                ? tableData.length === 1
                  ? "monthly payment"
                  : "monthly payments"
                : tableData.length === 1
                  ? "year"
                  : "years"}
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
                { label: "Date", align: "text-left" },
                { label: "Beginning Bal", align: "text-right" },
                { label: "Payment", align: "text-right" },
                { label: "Principal", align: "text-right" },
                { label: "Interest", align: "text-right" },
                { label: "Ending Bal", align: "text-right" },
                { label: "Cum. Interest", align: "text-right" },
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
                key={`${item.num}-${item.date}-${i}`}
                className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
              >
                <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                  {scheduleView === "monthly"
                    ? `Month ${item.num}`
                    : `Year ${item.num}`}
                </td>
                <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                  {item.date}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.begBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.payment)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.principal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.interest)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.endBal)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.cumInt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// ─── PAYOFF SIMULATION HELPER ─────────────────────────────────────────────────

function simulateFixedPayment(
  balance: number,
  monthlyRate: number,
  payment: number,
  maxMonths = 600,
) {
  if (balance <= 0) {
    return { months: 0, totalInterest: 0, totalPaid: 0, isInfinite: false };
  }
  const minInterest = balance * monthlyRate;
  if (payment <= minInterest || payment <= 0) {
    return { months: 0, totalInterest: 0, totalPaid: 0, isInfinite: true };
  }

  let remaining = balance;
  let totalInterest = 0;
  let months = 0;

  while (remaining > 0.005 && months < maxMonths) {
    months += 1;
    const interest = remaining * monthlyRate;
    const actualPayment = Math.min(payment, remaining + interest);
    const principal = actualPayment - interest;
    totalInterest += interest;
    remaining = Math.max(0, remaining - principal);
  }

  return {
    months,
    totalInterest,
    totalPaid: balance + totalInterest,
    isInfinite: remaining > 0.01,
  };
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function CreditCardPayoffCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [balance, setBalance] = useState(5000);
  const [interestRate, setInterestRate] = useState(19.9);
  const [mode, setMode] = useState<"fixed-payment" | "fixed-time">(
    "fixed-payment",
  );
  const [monthlyPayment, setMonthlyPayment] = useState(250);
  const [targetMonths, setTargetMonths] = useState(24);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.balance === "number") setBalance(data.balance);
        if (typeof data.interestRate === "number")
          setInterestRate(data.interestRate);
        if (data.mode === "fixed-payment" || data.mode === "fixed-time")
          setMode(data.mode);
        if (typeof data.monthlyPayment === "number")
          setMonthlyPayment(data.monthlyPayment);
        if (typeof data.targetMonths === "number")
          setTargetMonths(data.targetMonths);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore invalid shared query payloads
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safeBalance = Math.max(0, balance);
    const safeRate = Math.max(0, interestRate);
    const r = safeRate / 100 / 12;
    const firstMonthInterest = safeBalance * r;
    const safeTargetMonths = Math.max(1, Math.round(targetMonths || 1));

    if (safeBalance === 0) {
      const nowLabel = new Date().toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      return {
        isInfinite: false,
        minPaymentAllowed: 0,
        firstMonthInterest: 0,
        monthlyPayment: 0,
        months: 0,
        years: 0,
        totalInterest: 0,
        totalPaid: 0,
        payoffDate: nowLabel,
        interestShare: 0,
        extraBoostPayment: 50,
        monthsSavedWithBoost: 0,
        interestSavedWithBoost: 0,
        schedule: [] as AmortRow[],
      };
    }

    let calculatedPayment = 0;

    if (mode === "fixed-payment") {
      calculatedPayment = Math.max(0, monthlyPayment);
      if (calculatedPayment <= firstMonthInterest) {
        return {
          isInfinite: true,
          minPaymentAllowed: firstMonthInterest,
          firstMonthInterest,
          monthlyPayment: calculatedPayment,
          months: 0,
          years: 0,
          totalInterest: 0,
          totalPaid: 0,
          payoffDate: "Never",
          interestShare: 0,
          extraBoostPayment: 50,
          monthsSavedWithBoost: 0,
          interestSavedWithBoost: 0,
          schedule: [] as AmortRow[],
        };
      }
    } else {
      if (r === 0) {
        calculatedPayment = safeBalance / safeTargetMonths;
      } else {
        const factor = Math.pow(1 + r, safeTargetMonths);
        calculatedPayment = (safeBalance * (r * factor)) / (factor - 1);
      }
    }

    // Build exact monthly amortization schedule
    const schedule: AmortRow[] = [];
    const startDate = new Date();
    let remaining = safeBalance;
    let totalInterest = 0;
    let monthCount = 0;
    const maxMonths = mode === "fixed-time" ? safeTargetMonths : 600;

    while (remaining > 0.005 && monthCount < maxMonths) {
      monthCount += 1;
      const begBal = remaining;
      const interest = begBal * r;
      const isLastFixedTime =
        mode === "fixed-time" && monthCount === safeTargetMonths;
      const payment = isLastFixedTime
        ? begBal + interest
        : Math.min(calculatedPayment, begBal + interest);
      const principal = payment - interest;
      remaining = Math.max(0, begBal - principal);
      totalInterest += interest;

      const d = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + monthCount,
        1,
      );
      schedule.push({
        num: monthCount,
        date: d.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        begBal,
        payment,
        principal,
        interest,
        endBal: remaining,
        cumInt: totalInterest,
      });
    }

    // If fixed-payment exceeds 50 years (600 months), treat as effectively unpayable at current budget
    if (remaining > 0.05 && mode === "fixed-payment") {
      return {
        isInfinite: true,
        minPaymentAllowed: firstMonthInterest,
        firstMonthInterest,
        monthlyPayment: calculatedPayment,
        months: 0,
        years: 0,
        totalInterest: 0,
        totalPaid: 0,
        payoffDate: "Never",
        interestShare: 0,
        extraBoostPayment: 50,
        monthsSavedWithBoost: 0,
        interestSavedWithBoost: 0,
        schedule: [] as AmortRow[],
      };
    }

    const totalPaid = safeBalance + totalInterest;
    const payoffDateObj = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + monthCount,
      1,
    );
    const payoffDate = payoffDateObj.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });

    const extraBoostPayment = Math.max(25, Math.round(calculatedPayment * 0.2 / 5) * 5);
    const boostedSim = simulateFixedPayment(
      safeBalance,
      r,
      calculatedPayment + extraBoostPayment,
    );
    const monthsSavedWithBoost = boostedSim.isInfinite
      ? 0
      : Math.max(0, monthCount - boostedSim.months);
    const interestSavedWithBoost = boostedSim.isInfinite
      ? 0
      : Math.max(0, totalInterest - boostedSim.totalInterest);

    return {
      isInfinite: false,
      minPaymentAllowed: firstMonthInterest,
      firstMonthInterest,
      monthlyPayment: calculatedPayment,
      months: monthCount,
      years: monthCount / 12,
      totalInterest,
      totalPaid,
      payoffDate,
      interestShare: totalPaid > 0 ? (totalInterest / totalPaid) * 100 : 0,
      extraBoostPayment,
      monthsSavedWithBoost,
      interestSavedWithBoost,
      schedule,
    };
  }, [balance, interestRate, mode, monthlyPayment, targetMonths]);

  const paymentCoversInterest =
    balance <= 0 ||
    mode === "fixed-time" ||
    monthlyPayment > result.firstMonthInterest;
  const principalCoveredFirstMonth =
    mode === "fixed-payment"
      ? monthlyPayment - result.firstMonthInterest
      : result.monthlyPayment - result.firstMonthInterest;

  return (
    <div className="w-full">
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
                    Card &amp; Payoff Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter balance, APR, and payment strategy
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Current Balance */}
            <NumInput
              id="balance"
              label="Current Card Balance"
              value={balance}
              onChange={(v) => setBalance(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="100"
            />

            {/* 2. Interest Rate (APR) */}
            <NumInput
              id="interestRate"
              label="Interest Rate (APR)"
              value={interestRate}
              onChange={(v) => setInterestRate(Math.max(0, Math.min(99.9, v)))}
              suffix="%"
              min="0"
              max="99.9"
              step="0.1"
            />

            {/* 3. Payoff Goal Toggle */}
            <div>
              <Label>Payoff Strategy</Label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setMode("fixed-payment")}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all text-center ${
                    mode === "fixed-payment"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Fixed Payment
                </button>
                <button
                  type="button"
                  onClick={() => setMode("fixed-time")}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all text-center ${
                    mode === "fixed-time"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Target Timeline
                </button>
              </div>
            </div>

            {/* 4. Conditional Strategy Input */}
            {mode === "fixed-payment" ? (
              <NumInput
                id="monthlyPayment"
                label="Monthly Payment Budget"
                value={monthlyPayment}
                onChange={(v) => setMonthlyPayment(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="25"
              />
            ) : (
              <NumInput
                id="targetMonths"
                label="Target Payoff Time"
                value={targetMonths}
                onChange={(v) => setTargetMonths(Math.max(1, Math.round(v)))}
                suffix={`${(Math.max(1, targetMonths) / 12).toFixed(1)} yrs`}
                min="1"
                max="360"
                step="1"
              />
            )}

            {/* Month 1 Interest & Principal Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    paymentCoversInterest
                      ? "fa-arrow-trend-down text-emerald-500"
                      : "fa-triangle-exclamation text-rose-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Month 1 Interest:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  paymentCoversInterest
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                }`}
              >
                {fmt(result.firstMonthInterest)}/mo
              </span>
            </div>

            {/* Strategy Helper Box */}
            <div className="p-3.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                {mode === "fixed-payment"
                  ? "Monthly Principal Reduction"
                  : "Payoff Goal Summary"}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {!paymentCoversInterest ? (
                  <>
                    Enter more than{" "}
                    <span className="font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                      {fmt(result.minPaymentAllowed)}
                    </span>{" "}
                    per month so your payment reduces the principal balance.
                  </>
                ) : mode === "fixed-payment" ? (
                  <>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                      {fmt(Math.max(0, principalCoveredFirstMonth))}
                    </span>{" "}
                    of your first payment lowers your principal after covering
                    monthly interest.
                  </>
                ) : (
                  <>
                    Paying{" "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                      {fmt(result.monthlyPayment)}/mo
                    </span>{" "}
                    clears your card in {result.months}{" "}
                    {result.months === 1 ? "month" : "months"} ({result.payoffDate}).
                  </>
                )}
              </p>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {result.isInfinite ? (
              <SectionCard className="border-rose-500/25 dark:border-rose-400/20">
                <div className="relative overflow-hidden bg-gradient-to-br from-rose-600 via-rose-600 to-amber-600 dark:from-rose-950 dark:via-slate-900 dark:to-rose-900/70 p-5 sm:p-6 text-white">
                  <div
                    className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full opacity-20 blur-2xl"
                    style={{
                      background:
                        "radial-gradient(circle, #ffffff 0%, transparent 70%)",
                    }}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold uppercase tracking-wider mb-3">
                        <i
                          className="fas fa-triangle-exclamation text-amber-300"
                          aria-hidden="true"
                        />
                        Payment Too Low
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Balance Will Never Pay Off
                      </h3>
                      <p className="text-sm text-rose-100/90 mt-2 max-w-xl leading-relaxed">
                        Your monthly budget of{" "}
                        <span className="font-bold text-white tabular-nums">
                          {fmt(monthlyPayment)}
                        </span>{" "}
                        does not exceed the{" "}
                        <span className="font-bold text-white tabular-nums">
                          {fmt(result.minPaymentAllowed)}
                        </span>{" "}
                        in monthly interest charges, so the balance stays flat or
                        grows each billing cycle.
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                    <div>
                      <div className="text-[10px] text-rose-100/80 uppercase tracking-wider font-semibold mb-0.5">
                        Current Balance
                      </div>
                      <div className="text-sm sm:text-base font-bold tabular-nums">
                        {fmt(balance)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-rose-100/80 uppercase tracking-wider font-semibold mb-0.5">
                        Monthly Interest
                      </div>
                      <div className="text-sm sm:text-base font-bold tabular-nums">
                        {fmt(result.minPaymentAllowed)}/mo
                      </div>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <div className="text-[10px] text-rose-100/80 uppercase tracking-wider font-semibold mb-0.5">
                        Minimum Needed
                      </div>
                      <div className="text-sm sm:text-base font-bold tabular-nums">
                        &gt; {fmt(Math.ceil(result.minPaymentAllowed), 0)}/mo
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-5 bg-rose-50/50 dark:bg-rose-950/20">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-rose-700 dark:text-rose-300">
                      How to fix:
                    </strong>{" "}
                    Increase your monthly payment above{" "}
                    <span className="font-semibold tabular-nums">
                      {fmt(result.minPaymentAllowed)}
                    </span>{" "}
                    or switch to{" "}
                    <button
                      type="button"
                      onClick={() => setMode("fixed-time")}
                      className="font-semibold text-indigo-600 dark:text-indigo-400 underline underline-offset-2 cursor-pointer"
                    >
                      Target Timeline
                    </button>{" "}
                    mode to calculate the exact monthly payment needed.
                  </p>
                </div>
              </SectionCard>
            ) : (
              <>
                {/* Hero Payoff Summary + Cost Donut */}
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
                          {mode === "fixed-payment"
                            ? "Estimated Time to Payoff"
                            : "Required Monthly Payment"}
                        </div>
                        {mode === "fixed-payment" ? (
                          <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                            {result.months}{" "}
                            <span className="text-xl sm:text-2xl font-bold text-indigo-100/95">
                              {result.months === 1 ? "Month" : "Months"}
                            </span>
                          </div>
                        ) : (
                          <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                            {fmt(result.monthlyPayment)}
                            <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                              /mo
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                        <i
                          className="fas fa-calendar-check text-emerald-300 text-[11px]"
                          aria-hidden="true"
                        />
                        Debt-Free {result.payoffDate}
                      </div>
                    </div>

                    <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                      <div>
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Starting Balance
                        </div>
                        <div className="text-sm sm:text-base font-bold tabular-nums">
                          {fmt(balance)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Monthly Payment
                        </div>
                        <div className="text-sm sm:text-base font-bold tabular-nums">
                          {fmt(result.monthlyPayment)}
                        </div>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Total Interest
                        </div>
                        <div className="text-sm sm:text-base font-bold tabular-nums">
                          {fmt(result.totalInterest)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <PremiumDonut
                    principal={balance}
                    interest={result.totalInterest}
                  />
                </SectionCard>

                {/* 4 Key Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatPill
                    label="Total Interest"
                    value={fmt(result.totalInterest, 0)}
                    sub={`${result.interestShare.toFixed(1)}% of total paid`}
                    accent
                  />
                  <StatPill
                    label="Monthly Payment"
                    value={fmt(result.monthlyPayment, 0)}
                    sub={`${interestRate.toFixed(1)}% APR`}
                  />
                  <StatPill
                    label="Payoff Timeline"
                    value={`${result.months} mos`}
                    sub={`${result.years.toFixed(1)} years`}
                  />
                  <StatPill
                    label="Total Amount Paid"
                    value={fmt(result.totalPaid, 0)}
                    sub={`Payoff ${result.payoffDate}`}
                  />
                </div>

                {/* Summary & Insights */}
                <div className="w-full min-w-0 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <SectionCard>
                      <SectionHead
                        iconClass="fa-receipt"
                        title="Payoff Breakdown"
                        color="indigo"
                      />
                      <div className="p-5">
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                            <span className="text-slate-600 dark:text-slate-400">
                              Principal Balance
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {fmt(balance)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm">
                            <span className="text-slate-600 dark:text-slate-400">
                              Interest Rate (APR)
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {interestRate.toFixed(2)}%
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm">
                            <span className="text-slate-600 dark:text-slate-400">
                              Monthly Payment
                            </span>
                            <span className="font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                              {fmt(result.monthlyPayment)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                            <span>First Month Interest</span>
                            <span className="font-semibold tabular-nums">
                              {fmt(result.firstMonthInterest)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                            <span>Total Interest Charges</span>
                            <span className="font-semibold tabular-nums">
                              + {fmt(result.totalInterest)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                          <span>Total Paid</span>
                          <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                            {fmt(result.totalPaid)}
                          </span>
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard>
                      <SectionHead
                        iconClass="fa-lightbulb"
                        title="Interest Insights"
                        color="amber"
                      />
                      <div className="p-5 space-y-3.5">
                        <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            At{" "}
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {interestRate.toFixed(1)}% APR
                            </span>{" "}
                            paying{" "}
                            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                              {fmt(result.monthlyPayment)}/mo
                            </span>
                            , you will clear the balance in{" "}
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {result.months}{" "}
                              {result.months === 1 ? "month" : "months"}
                            </span>{" "}
                            with{" "}
                            <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                              {fmt(result.totalInterest)}
                            </span>{" "}
                            in interest ({result.interestShare.toFixed(1)}% of
                            your total cost).
                          </p>
                        </div>

                        {result.monthsSavedWithBoost > 0 && (
                          <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                            <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                              <strong>Payoff Boost Tip:</strong> Adding{" "}
                              <span className="font-bold tabular-nums">
                                +{fmt(result.extraBoostPayment, 0)}/mo
                              </span>{" "}
                              cuts your timeline by{" "}
                              <span className="font-bold">
                                {result.monthsSavedWithBoost}{" "}
                                {result.monthsSavedWithBoost === 1
                                  ? "month"
                                  : "months"}
                              </span>{" "}
                              and saves{" "}
                              <span className="font-bold tabular-nums">
                                {fmt(result.interestSavedWithBoost)}
                              </span>{" "}
                              in interest.
                            </p>
                          </div>
                        )}

                        {result.interestShare >= 25 && (
                          <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                            <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                              <strong>High Interest Cost:</strong> Over{" "}
                              {result.interestShare.toFixed(0)}% of your total
                              payoff goes to interest. Increasing your monthly
                              payment or exploring a 0% intro APR balance
                              transfer could reduce financing charges
                              significantly.
                            </p>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  </div>

                  <AmortTable schedule={result.schedule} />
                </div>
              </>
            )}

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations assume a fixed APR, no new purchases, and consistent
                monthly payments. Actual credit card interest may compound daily
                and vary based on billing cycle dates, fees, or variable APR
                changes.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="credit-card-payoff-calculator"
        calculatorName="Credit Card Payoff Calculator"
        inputData={{
          balance,
          interestRate,
          mode,
          monthlyPayment,
          targetMonths,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
