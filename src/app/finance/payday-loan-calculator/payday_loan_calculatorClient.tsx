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
  fees: number;
}

function PremiumDonut({ principal, fees }: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = principal + fees;
  if (total <= 0) return null;

  const p1 = (principal / total) * 100;
  const p2 = (fees / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = fees > 0 ? 1.5 : 0;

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
              stroke="#f59e0b"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d2 - gap)} ${circ - Math.max(0, d2 - gap)}`}
              strokeDashoffset={off2}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total Due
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
            label: "Amount Borrowed",
            val: principal,
            pct: p1,
          },
          {
            color: "bg-amber-400",
            label: "Total Finance Fees",
            val: fees,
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

// ─── ROLLOVER SCHEDULE TABLE ──────────────────────────────────────────────────

interface RolloverRow {
  cycle: number;
  days: number;
  cycleFee: number;
  cumFees: number;
  totalDue: number;
  feePctOfPrincipal: number;
}

function RolloverTable({
  rows,
  activeCycles,
}: {
  rows: RolloverRow[];
  activeCycles: number;
}) {
  const { fmt } = useCurrency();

  return (
    <SectionCard>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
            <i className="fas fa-table-list" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Rollover &amp; Debt-Cycle Escalation
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Cost impact if the payday loan is renewed across multiple terms
            </p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full self-start sm:self-auto">
          Selected: {activeCycles} {activeCycles === 1 ? "cycle" : "cycles"}
        </span>
      </div>

      <div className="overflow-x-auto max-h-[420px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
        <table className="w-full border-collapse min-w-[540px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              {[
                { label: "Loan Cycle", align: "text-left" },
                { label: "Total Days", align: "text-right" },
                { label: "Cycle Fee", align: "text-right" },
                { label: "Cumulative Fees", align: "text-right" },
                { label: "Total Repayment", align: "text-right" },
                { label: "Fees % of Loan", align: "text-right" },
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
            {rows.map((row) => {
              const isSelected = row.cycle === activeCycles;
              return (
                <tr
                  key={row.cycle}
                  className={
                    isSelected
                      ? "bg-indigo-50/70 dark:bg-indigo-950/35 font-semibold"
                      : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-colors"
                  }
                >
                  <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 whitespace-nowrap text-xs">
                    {row.cycle === 1
                      ? "Initial Term"
                      : `Rollover #${row.cycle - 1}`}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums text-xs">
                    {row.days} days
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                    {fmt(row.cycleFee)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-rose-600 dark:text-rose-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                    {fmt(row.cumFees)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                    {fmt(row.totalDue)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums text-xs">
                    {row.feePctOfPrincipal.toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function PaydayLoanCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [loanAmount, setLoanAmount] = useState(500);
  const [fee, setFee] = useState(50);
  const [loanTerm, setLoanTerm] = useState(14);
  const [rollovers, setRollovers] = useState(0);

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
            if (data.fee !== undefined) setFee(data.fee);
            if (data.loanTerm !== undefined) setLoanTerm(data.loanTerm);
            if (data.rollovers !== undefined) setRollovers(data.rollovers);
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
    const safeFee = Math.max(0, fee);
    const safeDays = Math.max(1, Math.round(loanTerm));
    const safeRollovers = Math.max(0, Math.round(rollovers));
    const activeCycles = 1 + safeRollovers;

    const totalCost = safeFee * activeCycles;
    const totalRepayment = safePrincipal + totalCost;
    const totalDays = safeDays * activeCycles;

    const apr =
      safePrincipal > 0 ? (safeFee / safePrincipal) * (365 / safeDays) * 100 : 0;
    const feePer100 = safePrincipal > 0 ? (safeFee / safePrincipal) * 100 : 0;
    const feeRatioPct =
      safePrincipal > 0 ? (totalCost / safePrincipal) * 100 : 0;
    const dailyCost = totalCost / totalDays;
    const creditCardEquivCost = safePrincipal * 0.24 * (totalDays / 365);

    const rowsCount = Math.min(12, Math.max(4, activeCycles));
    const rolloverRows: RolloverRow[] = [];
    for (let c = 1; c <= rowsCount; c++) {
      const cumFees = safeFee * c;
      rolloverRows.push({
        cycle: c,
        days: safeDays * c,
        cycleFee: safeFee,
        cumFees,
        totalDue: safePrincipal + cumFees,
        feePctOfPrincipal:
          safePrincipal > 0 ? (cumFees / safePrincipal) * 100 : 0,
      });
    }

    return {
      safePrincipal,
      safeFee,
      safeDays,
      activeCycles,
      totalDays,
      apr,
      totalRepayment,
      totalCost,
      feePer100,
      feeRatioPct,
      dailyCost,
      creditCardEquivCost,
      rolloverRows,
    };
  }, [loanAmount, fee, loanTerm, rollovers]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-exclamation-triangle" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Payday Loan Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter loan amount, finance fee, and term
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
              step="50"
            />

            {/* 2. Finance Fee */}
            <NumInput
              id="fee"
              label="Finance Fee"
              value={fee}
              onChange={(v) => setFee(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="5"
            />

            {/* 3. Loan Term (Days) */}
            <NumInput
              id="loanTerm"
              label="Loan Term"
              value={loanTerm}
              onChange={(v) => setLoanTerm(Math.max(1, Math.round(v)))}
              suffix="days"
              min="1"
              max="365"
              step="1"
            />

            {/* 4. Rollover Cycles */}
            <NumInput
              id="rollovers"
              label="Rollover Renewals"
              value={rollovers}
              onChange={(v) => setRollovers(Math.max(0, Math.round(v)))}
              suffix="cycles"
              min="0"
              max="11"
              step="1"
            />

            {/* Fee Rate per $100 Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas fa-percent ${
                    result.apr >= 100 ? "text-rose-500" : "text-amber-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Cost per {fmt(100, 0)}:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.apr >= 100
                    ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                    : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                }`}
              >
                {fmt(result.feePer100)} / {fmt(100, 0)}
              </span>
            </div>

            {/* TILA Info Box */}
            <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">
                  APR Annualization:
                </strong>{" "}
                Federal TILA rules annualize short-term fees over 365 days,
                making a {fmt(result.feePer100)} per {fmt(100, 0)} fee over{" "}
                {result.safeDays} days equal{" "}
                <strong className="tabular-nums text-slate-700 dark:text-slate-200">
                  {result.apr.toFixed(1)}% APR
                </strong>
                .
              </p>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero APR Card + Cost Donut */}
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
                      Effective Annual Percentage Rate
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {result.apr.toFixed(1)}%
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        APR
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i className="fas fa-bolt text-amber-300 text-[11px]" />
                    {rollovers > 0
                      ? `${result.activeCycles} cycles (${result.totalDays} days)`
                      : `${result.safeDays}-day term`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Repayment
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalRepayment)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Fees Paid
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalCost)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Daily Fee Cost
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.dailyCost)}/day
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                principal={result.safePrincipal}
                fees={result.totalCost}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Effective APR"
                value={`${result.apr.toFixed(1)}%`}
                accent
              />
              <StatPill
                label="Total Fees"
                value={fmt(result.totalCost, 0)}
              />
              <StatPill
                label="Fee % of Loan"
                value={`${result.feeRatioPct.toFixed(1)}%`}
              />
              <StatPill
                label="Total Repayment"
                value={fmt(result.totalRepayment, 0)}
              />
            </div>

            {/* Summary & Rollover Table */}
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
                          Principal Borrowed
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.safePrincipal)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                        <span>Initial Finance Fee</span>
                        <span className="font-semibold tabular-nums">
                          + {fmt(result.safeFee)}
                        </span>
                      </div>
                      {rollovers > 0 && (
                        <div className="flex justify-between py-2.5 text-sm text-rose-600 dark:text-rose-400">
                          <span>Rollover Fees ({rollovers}x)</span>
                          <span className="font-semibold tabular-nums">
                            + {fmt(result.safeFee * rollovers)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Total Borrowing Period
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {result.totalDays} days
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Total Due at Maturity</span>
                      <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                        {fmt(result.totalRepayment)}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Cost & Alternative Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Charging{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.safeFee)}
                        </span>{" "}
                        to borrow{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.safePrincipal)}
                        </span>{" "}
                        for{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {result.safeDays} days
                        </span>{" "}
                        carries a true annualized rate of{" "}
                        <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                          {result.apr.toFixed(1)}% APR
                        </span>
                        .
                      </p>
                    </div>

                    {result.apr >= 36 && (
                      <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                          <strong>High-Cost Alert:</strong> Over{" "}
                          {result.totalDays} days, a typical 24% APR credit card
                          would cost roughly{" "}
                          <strong className="tabular-nums">
                            {fmt(result.creditCardEquivCost)}
                          </strong>{" "}
                          in interest compared to{" "}
                          <strong className="tabular-nums">
                            {fmt(result.totalCost)}
                          </strong>{" "}
                          here.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              <RolloverTable
                rows={result.rolloverRows}
                activeCycles={result.activeCycles}
              />
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Figures are educational estimates. Payday lending laws, fee
                caps, cooling-off periods, and rollover restrictions vary by
                state. Consider credit union PALs or personal loans for lower
                APRs.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="payday-loan-calculator"
          calculatorName="Payday Loan Calculator"
          inputData={{ loanAmount, fee, loanTerm, rollovers }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
