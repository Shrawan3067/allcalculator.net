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
  const gap = interest > 0 ? 1.5 : 0;

  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap * 1.5);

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
            Total Cost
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
            label: "Loan Principal",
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

// ─── AMORTIZATION TABLE ───────────────────────────────────────────────────────

interface AmortRow {
  num: number;
  date: string;
  begBal: number;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  endBal: number;
  cumInt: number;
  cumPrin: number;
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
        extra: 0,
        endBal: last.endBal,
        cumInt: last.cumInt,
        cumPrin: last.cumPrin,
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
              Loan Payoff Schedule
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {tableData.length}{" "}
              {scheduleView === "monthly" ? "monthly payments" : "years"}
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

// ─── HELPER SIMULATION ────────────────────────────────────────────────────────

function simulatePayoff(
  principal: number,
  monthlyRate: number,
  totalPayment: number,
  startDate: Date,
) {
  if (principal <= 0) {
    return {
      valid: true,
      months: 0,
      totalCost: 0,
      totalInterest: 0,
      payoffDate: startDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      schedule: [] as AmortRow[],
    };
  }

  const firstMonthInt = principal * monthlyRate;
  if (totalPayment <= firstMonthInt) {
    return {
      valid: false,
      months: 0,
      totalCost: 0,
      totalInterest: 0,
      payoffDate: "",
      schedule: [] as AmortRow[],
    };
  }

  const schedule: AmortRow[] = [];
  let bal = principal;
  let cumInt = 0;
  let cumPrin = 0;
  let paymentNum = 0;

  while (bal > 0.01 && paymentNum < 600) {
    paymentNum++;
    const intCharge = bal * monthlyRate;
    const prin = Math.min(bal, totalPayment - intCharge);
    const payment = prin + intCharge;
    const endBal = Math.max(0, bal - prin);
    cumInt += intCharge;
    cumPrin += prin;

    const d = new Date(startDate);
    d.setMonth(d.getMonth() + paymentNum);

    schedule.push({
      num: paymentNum,
      date: d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      begBal: bal,
      payment,
      principal: prin,
      interest: intCharge,
      extra: 0,
      endBal,
      cumInt,
      cumPrin,
    });
    bal = endBal;
    if (bal <= 0.01) break;
  }

  const totalCost = schedule.reduce((s, r) => s + r.payment, 0);
  const totalInterest = schedule.reduce((s, r) => s + r.interest, 0);
  const payoffD = new Date(startDate);
  payoffD.setMonth(payoffD.getMonth() + schedule.length);
  const payoffDate = payoffD.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return {
    valid: true,
    months: schedule.length,
    totalCost,
    totalInterest,
    payoffDate,
    schedule,
  };
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function LoanTermCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [loanAmount, setLoanAmount] = useState(25000);
  const [interestRate, setInterestRate] = useState(7.5);
  const [monthlyPayment, setMonthlyPayment] = useState(500);
  const [extraMonthly, setExtraMonthly] = useState(0);

  // Read URL query parameters after state is initialized
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.loanAmount !== undefined) setLoanAmount(data.loanAmount);
            if (data.interestRate !== undefined)
              setInterestRate(data.interestRate);
            if (data.monthlyPayment !== undefined)
              setMonthlyPayment(data.monthlyPayment);
            if (data.extraMonthly !== undefined)
              setExtraMonthly(data.extraMonthly);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL parameters
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const safePrincipal = Math.max(0, loanAmount);
    const safeApr = Math.max(0, interestRate);
    const safeMonthly = Math.max(0, monthlyPayment);
    const safeExtra = Math.max(0, extraMonthly);
    const effectivePayment = safeMonthly + safeExtra;
    const r = safeApr / 100 / 12;
    const firstMonthInterest = safePrincipal * r;
    const startDate = new Date();

    const active = simulatePayoff(safePrincipal, r, effectivePayment, startDate);
    const base = simulatePayoff(safePrincipal, r, safeMonthly, startDate);

    const yearsWhole = Math.floor(active.months / 12);
    const remMonths = active.months % 12;
    const yearsDecimal = active.months / 12;
    const interestSaved =
      base.valid && active.valid
        ? Math.max(0, base.totalInterest - active.totalInterest)
        : 0;
    const monthsSaved =
      base.valid && active.valid ? Math.max(0, base.months - active.months) : 0;

    return {
      safePrincipal,
      safeApr,
      effectivePayment,
      firstMonthInterest,
      principalReductionFirstMonth: effectivePayment - firstMonthInterest,
      valid: active.valid,
      months: active.months,
      yearsWhole,
      remMonths,
      yearsDecimal,
      totalCost: active.totalCost,
      totalInterest: active.totalInterest,
      payoffDate: active.payoffDate,
      schedule: active.schedule,
      interestSaved,
      monthsSaved,
    };
  }, [loanAmount, interestRate, monthlyPayment, extraMonthly]);

  const formattedTermHeadline =
    result.yearsWhole > 0
      ? `${result.yearsWhole} yr${result.yearsWhole === 1 ? "" : "s"} ${result.remMonths} mo`
      : `${result.months} mos`;

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-clock" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Loan Term Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Calculate payoff duration from monthly payment
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Loan Amount */}
            <NumInput
              id="loanAmount"
              label="Loan Amount"
              value={loanAmount}
              onChange={(v) => setLoanAmount(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            {/* 2. Interest Rate (APR) */}
            <NumInput
              id="interestRate"
              label="Interest Rate (APR)"
              value={interestRate}
              onChange={(v) => setInterestRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="100"
              step="0.1"
            />

            {/* 3. Monthly Payment */}
            <NumInput
              id="monthlyPayment"
              label="Monthly Payment"
              value={monthlyPayment}
              onChange={(v) => setMonthlyPayment(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* 4. Extra Monthly Boost */}
            <NumInput
              id="extraMonthly"
              label="Extra Monthly Payment"
              value={extraMonthly}
              onChange={(v) => setExtraMonthly(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* Payment Coverage Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.valid
                      ? "fa-arrow-trend-up text-emerald-500"
                      : "fa-triangle-exclamation text-rose-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  1st-Month Principal:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.valid
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                }`}
              >
                {result.valid
                  ? `+${fmt(result.principalReductionFirstMonth, 0)}/mo`
                  : "Payment Too Low"}
              </span>
            </div>

            {/* Minimum Interest Info Box */}
            <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">
                  Minimum Threshold:
                </strong>{" "}
                First-month accrued interest is{" "}
                <strong className="tabular-nums text-slate-700 dark:text-slate-200">
                  {fmt(result.firstMonthInterest)}
                </strong>
                . Payments must exceed this amount to amortize your balance.
              </p>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {!result.valid ? (
              <SectionCard className="border-rose-300/70 dark:border-rose-800/70 p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0 text-lg">
                    <i className="fas fa-triangle-exclamation" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Monthly Payment Is Too Low to Pay Off Loan
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      At{" "}
                      <strong className="text-slate-900 dark:text-white">
                        {interestRate}% APR
                      </strong>{" "}
                      on{" "}
                      <strong className="text-slate-900 dark:text-white tabular-nums">
                        {fmt(result.safePrincipal)}
                      </strong>
                      , your first month&apos;s interest alone is{" "}
                      <strong className="text-rose-600 dark:text-rose-400 tabular-nums">
                        {fmt(result.firstMonthInterest)}
                      </strong>
                      . Increase your monthly payment above{" "}
                      <strong className="text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(Math.ceil(result.firstMonthInterest + 1), 0)}
                      </strong>{" "}
                      to pay down principal.
                    </p>
                  </div>
                </div>
              </SectionCard>
            ) : (
              <>
                {/* Hero Payoff Time + Cost Donut */}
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
                          Estimated Payoff Term
                        </div>
                        <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                          {formattedTermHeadline}
                          <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-2">
                            ({result.months} mos)
                          </span>
                        </div>
                      </div>
                      {extraMonthly > 0 && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                          <i className="fas fa-bolt text-amber-300 text-[11px]" />
                          +{fmt(extraMonthly, 0)}/mo extra applied
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                      <div>
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Monthly Payment
                        </div>
                        <div className="text-sm sm:text-base font-bold tabular-nums">
                          {fmt(result.effectivePayment)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Total Payments
                        </div>
                        <div className="text-sm sm:text-base font-bold tabular-nums">
                          {result.months} mos
                        </div>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                          Payoff Date
                        </div>
                        <div className="text-sm sm:text-base font-bold">
                          {result.payoffDate}
                        </div>
                      </div>
                    </div>
                  </div>

                  <PremiumDonut
                    principal={result.safePrincipal}
                    interest={result.totalInterest}
                  />
                </SectionCard>

                {/* 4 Key Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatPill
                    label="Total Interest"
                    value={fmt(result.totalInterest, 0)}
                    accent
                  />
                  <StatPill
                    label="Payoff Time"
                    value={`${result.yearsDecimal.toFixed(1)} yrs`}
                  />
                  <StatPill
                    label="Monthly Outflow"
                    value={fmt(result.effectivePayment, 0)}
                  />
                  <StatPill
                    label="Total Cost"
                    value={fmt(result.totalCost, 0)}
                  />
                </div>

                {/* Summary & Amortization Schedule */}
                <div className="w-full min-w-0 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <SectionCard>
                      <SectionHead
                        iconClass="fa-receipt"
                        title="Term Breakdown"
                        color="indigo"
                      />
                      <div className="p-5">
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                            <span className="text-slate-600 dark:text-slate-400">
                              Loan Principal
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {fmt(result.safePrincipal)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                            <span>Total Interest</span>
                            <span className="font-semibold tabular-nums">
                              + {fmt(result.totalInterest)}
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm">
                            <span className="text-slate-600 dark:text-slate-400">
                              Scheduled Payment
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {fmt(result.effectivePayment)}/mo
                            </span>
                          </div>
                          <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                            <span>Exact Term Length</span>
                            <span className="font-semibold tabular-nums">
                              {result.months} months
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                          <span>Total Repayment Cost</span>
                          <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                            {fmt(result.totalCost)}
                          </span>
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard>
                      <SectionHead
                        iconClass="fa-lightbulb"
                        title="Term Insights"
                        color="amber"
                      />
                      <div className="p-5 space-y-3.5">
                        <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            Paying{" "}
                            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                              {fmt(result.effectivePayment)}/mo
                            </span>{" "}
                            at{" "}
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {interestRate}% APR
                            </span>{" "}
                            retires your{" "}
                            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                              {fmt(result.safePrincipal, 0)}
                            </span>{" "}
                            loan in{" "}
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">
                              {result.months} months
                            </span>
                            .
                          </p>
                        </div>

                        {extraMonthly > 0 && result.monthsSaved > 0 && (
                          <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                            <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                              Your{" "}
                              <span className="font-bold tabular-nums">
                                +{fmt(extraMonthly, 0)}/mo
                              </span>{" "}
                              extra payment trims{" "}
                              <span className="font-bold">
                                {result.monthsSaved} months
                              </span>{" "}
                              off the loan and saves{" "}
                              <span className="font-bold tabular-nums">
                                {fmt(result.interestSaved, 0)}
                              </span>{" "}
                              in interest.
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
                Calculations assume fixed monthly compounding without prepayment
                penalties. Your final month&apos;s installment is automatically
                prorated to settle the exact remaining balance.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="loan-term-calculator"
          calculatorName="Loan Term Calculator"
          inputData={{
            loanAmount,
            interestRate,
            monthlyPayment,
            extraMonthly,
          }}
          resultData={result.valid ? result : {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
