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
              Student Loan Amortization Schedule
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

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function StudentLoanCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [loanAmount, setLoanAmount] = useState(30000);
  const [interestRate, setInterestRate] = useState(6.8);
  const [loanTerm, setLoanTerm] = useState(120);
  const [extraPayment, setExtraPayment] = useState(0);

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
            if (data.loanTerm !== undefined) setLoanTerm(data.loanTerm);
            if (data.extraPayment !== undefined)
              setExtraPayment(data.extraPayment);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL query params
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const safePrincipal = Math.max(0, loanAmount);
    const safeTerm = Math.max(1, Math.round(loanTerm));
    const safeApr = Math.max(0, interestRate);
    const safeExtra = Math.max(0, extraPayment);

    const r = safeApr / 100 / 12;
    const baseMonthly =
      r === 0
        ? safePrincipal / safeTerm
        : (safePrincipal * r * Math.pow(1 + r, safeTerm)) /
          (Math.pow(1 + r, safeTerm) - 1);

    const schedule: AmortRow[] = [];
    let bal = safePrincipal;
    let cumInt = 0;
    let cumPrin = 0;
    const startDate = new Date();
    let paymentNum = 0;
    let effectivePayoff = 0;

    while (bal > 0.01 && paymentNum < 480) {
      paymentNum++;
      const intCharge = bal * r;
      let prin = Math.min(bal, baseMonthly - intCharge + safeExtra);
      if (prin < 0) prin = 0;
      const payment = Math.min(bal + intCharge, baseMonthly + safeExtra);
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
        extra: safeExtra,
        endBal,
        cumInt,
        cumPrin,
      });
      bal = endBal;
      effectivePayoff = paymentNum;
      if (bal <= 0.01) break;
    }

    const totalCost = schedule.reduce((s, row) => s + row.payment, 0);
    const totalInterest = schedule.reduce((s, row) => s + row.interest, 0);
    const baselineInterest = Math.max(
      0,
      baseMonthly * safeTerm - safePrincipal,
    );
    const interestSaved = Math.max(0, baselineInterest - totalInterest);
    const timeSaved = Math.max(0, safeTerm - effectivePayoff);

    const payoffD = new Date(startDate);
    payoffD.setMonth(payoffD.getMonth() + effectivePayoff);
    const payoffDate = payoffD.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const yearsDecimal = effectivePayoff / 12;

    return {
      safePrincipal,
      safeTerm,
      monthly: baseMonthly,
      totalInterest,
      totalCost,
      effectivePayoff,
      payoffDate,
      timeSaved,
      interestSaved,
      yearsDecimal,
      schedule,
    };
  }, [loanAmount, interestRate, loanTerm, extraPayment]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-graduation-cap" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Student Loan Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter loan balance, APR, term, and extra payments
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Loan Amount */}
            <NumInput
              id="loanAmount"
              label="Loan Balance"
              value={loanAmount}
              onChange={(v) => setLoanAmount(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="1000"
            />

            {/* 2. Interest Rate (APR) */}
            <NumInput
              id="interestRate"
              label="Interest Rate (APR)"
              value={interestRate}
              onChange={(v) => setInterestRate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="30"
              step="0.1"
            />

            {/* 3. Loan Term */}
            <NumInput
              id="loanTerm"
              label="Repayment Term"
              value={loanTerm}
              onChange={(v) => setLoanTerm(Math.max(1, Math.round(v)))}
              suffix={`${(result.safeTerm / 12).toFixed(1)} yrs`}
              min="12"
              max="360"
              step="12"
            />

            {/* 4. Extra Monthly Payment */}
            <NumInput
              id="extraPayment"
              label="Extra Monthly Payment"
              value={extraPayment}
              onChange={(v) => setExtraPayment(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* Payoff Savings Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    extraPayment > 0
                      ? "fa-bolt text-emerald-500"
                      : "fa-clock text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {extraPayment > 0 ? "Interest Saved:" : "Payoff Horizon:"}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  extraPayment > 0
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {extraPayment > 0
                  ? `${fmt(result.interestSaved, 0)} (${result.timeSaved} mos)`
                  : `${result.yearsDecimal.toFixed(1)} Years`}
              </span>
            </div>

            {/* Federal Standard Note Box */}
            <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">
                  Standard Repayment Plan:
                </strong>{" "}
                Federal student loans default to a 10-year (120-month) fixed
                term. Paying even $25–$100 extra per month cuts years of
                compounding interest.
              </p>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Monthly Payment + Cost Donut */}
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
                      Estimated Monthly Payment
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.monthly)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /mo
                      </span>
                    </div>
                  </div>
                  {extraPayment > 0 && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                      <i className="fas fa-bolt text-amber-300 text-[11px]" />
                      +{fmt(extraPayment, 0)}/mo extra applied
                    </div>
                  )}
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Loan Balance
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.safePrincipal)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Effective Term
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.effectivePayoff} mos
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
                label="Interest Saved"
                value={fmt(result.interestSaved, 0)}
              />
              <StatPill
                label="Time Saved"
                value={`${result.timeSaved} mos`}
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
                    title="Payment Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Starting Loan Balance
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.safePrincipal)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                        <span>Total Interest Paid</span>
                        <span className="font-semibold tabular-nums">
                          + {fmt(result.totalInterest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Base Monthly Payment
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.monthly)}
                        </span>
                      </div>
                      {extraPayment > 0 && (
                        <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                          <span>Total Monthly Payment</span>
                          <span className="font-semibold tabular-nums">
                            {fmt(result.monthly + extraPayment)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Total Cost of Borrowing</span>
                      <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                        {fmt(result.totalCost)}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Repayment Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        On a{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.safePrincipal, 0)}
                        </span>{" "}
                        student loan at{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {interestRate}% APR
                        </span>
                        , you will pay{" "}
                        <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                          {fmt(result.totalInterest)}
                        </span>{" "}
                        in interest over{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {result.effectivePayoff} months
                        </span>
                        .
                      </p>
                    </div>

                    {extraPayment > 0 && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          Adding{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(extraPayment)}/mo
                          </span>{" "}
                          extra eliminates{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(result.interestSaved, 0)}
                          </span>{" "}
                          in interest and clears your debt{" "}
                          <span className="font-bold">
                            {result.timeSaved} months
                          </span>{" "}
                          ahead of schedule.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              <AmortTable schedule={result.schedule} />
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations model standard fixed-rate amortization and do not
                account for income-driven repayment plans (SAVE/IBR), accrued
                grace-period capitalization, or loan forgiveness programs.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="student-loan-calculator"
          calculatorName="Student Loan Calculator"
          inputData={{ loanAmount, interestRate, loanTerm, extraPayment }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
