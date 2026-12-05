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
  bestPrincipal: number;
  bestInterest: number;
  loan1Total: number;
  loan2Total: number;
  interestDiff: number;
}

function PremiumDonut({
  bestPrincipal,
  bestInterest,
  loan1Total,
  loan2Total,
  interestDiff,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const bestTotal = bestPrincipal + bestInterest;
  if (bestTotal <= 0 && loan1Total <= 0 && loan2Total <= 0) return null;

  const p1 = bestTotal > 0 ? (bestPrincipal / bestTotal) * 100 : 0;
  const p2 = bestTotal > 0 ? (bestInterest / bestTotal) * 100 : 0;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = bestInterest > 0 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap * 1.5);

  const barBase = Math.max(loan1Total, loan2Total, 1);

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
            Best Total
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(bestTotal)}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: "Loan Option 1 Total",
            val: loan1Total,
            pct: (loan1Total / barBase) * 100,
          },
          {
            color: "bg-emerald-500",
            label: "Loan Option 2 Total",
            val: loan2Total,
            pct: (loan2Total / barBase) * 100,
          },
          {
            color: "bg-amber-400",
            label: "Interest Difference",
            val: Math.abs(interestDiff),
            pct: (Math.abs(interestDiff) / barBase) * 100,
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
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {fmt(val, 0)}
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

// ─── AMORTIZATION COMPARISON TABLE ────────────────────────────────────────────

interface CompareRow {
  num: number;
  p1: number;
  b1: number;
  p2: number;
  b2: number;
  cumDiff: number;
}

function CompareScheduleTable({ schedule }: { schedule: CompareRow[] }) {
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
      let annP1 = 0;
      let annP2 = 0;
      for (let i = start; i <= end; i++) {
        annP1 += schedule[i].p1;
        annP2 += schedule[i].p2;
      }
      result.push({
        num: year,
        p1: annP1,
        b1: last.b1,
        p2: annP2,
        b2: last.b2,
        cumDiff: last.cumDiff,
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
              Side-by-Side Repayment Schedule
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
                { label: "Opt 1 Paid", align: "text-right" },
                { label: "Opt 1 Balance", align: "text-right" },
                { label: "Opt 2 Paid", align: "text-right" },
                { label: "Opt 2 Balance", align: "text-right" },
                { label: "Cum. Opt 2 Advantage", align: "text-right" },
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
                <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.p1)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.b1)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.p2)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                  {fmt(item.b2)}
                </td>
                <td
                  className={`px-3.5 py-2.5 text-right font-semibold whitespace-nowrap tabular-nums text-xs ${
                    item.cumDiff >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-indigo-600 dark:text-indigo-400"
                  }`}
                >
                  {item.cumDiff >= 0 ? "+" : "-"}
                  {fmt(Math.abs(item.cumDiff))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// ─── HELPER CALCULATION ───────────────────────────────────────────────────────

function computeLoanOption(amount: number, rate: number, termMonths: number) {
  const safeAmount = Math.max(0, amount);
  const safeTerm = Math.max(1, Math.round(termMonths));
  const r = Math.max(0, rate) / 100 / 12;
  const monthly =
    r === 0
      ? safeAmount / safeTerm
      : (safeAmount * r * Math.pow(1 + r, safeTerm)) /
        (Math.pow(1 + r, safeTerm) - 1);
  const total = monthly * safeTerm;
  const interest = Math.max(0, total - safeAmount);
  return {
    amount: safeAmount,
    term: safeTerm,
    rate: Math.max(0, rate),
    monthly,
    total,
    interest,
    r,
  };
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function LoanComparisonCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [loan1Amount, setLoan1Amount] = useState(25000);
  const [loan1Rate, setLoan1Rate] = useState(7.5);
  const [loan1Term, setLoan1Term] = useState(60);

  const [loan2Amount, setLoan2Amount] = useState(25000);
  const [loan2Rate, setLoan2Rate] = useState(6.5);
  const [loan2Term, setLoan2Term] = useState(60);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.loan1Amount !== undefined) setLoan1Amount(data.loan1Amount);
            if (data.loan1Rate !== undefined) setLoan1Rate(data.loan1Rate);
            if (data.loan1Term !== undefined) setLoan1Term(data.loan1Term);
            if (data.loan2Amount !== undefined) setLoan2Amount(data.loan2Amount);
            if (data.loan2Rate !== undefined) setLoan2Rate(data.loan2Rate);
            if (data.loan2Term !== undefined) setLoan2Term(data.loan2Term);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL parameters
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const loan1 = computeLoanOption(loan1Amount, loan1Rate, loan1Term);
    const loan2 = computeLoanOption(loan2Amount, loan2Rate, loan2Term);

    const savings = loan1.total - loan2.total;
    const interestDiff = loan1.interest - loan2.interest;
    const monthlyDiff = loan1.monthly - loan2.monthly;
    const winner: "loan2" | "loan1" | "tie" =
      Math.abs(savings) < 0.5 ? "tie" : savings > 0 ? "loan2" : "loan1";

    const bestLoan = winner === "loan1" ? loan1 : loan2;
    const higherTotal = Math.max(loan1.total, loan2.total);
    const savingsPct =
      higherTotal > 0 ? (Math.abs(savings) / higherTotal) * 100 : 0;

    const maxMonths = Math.min(360, Math.max(loan1.term, loan2.term));
    const schedule: CompareRow[] = [];
    let b1 = loan1.amount;
    let b2 = loan2.amount;
    let cumPaid1 = 0;
    let cumPaid2 = 0;

    for (let m = 1; m <= maxMonths; m++) {
      let p1 = 0;
      if (m <= loan1.term && b1 > 0.001) {
        const i1 = b1 * loan1.r;
        const prin1 = Math.min(b1, Math.max(0, loan1.monthly - i1));
        p1 = i1 + prin1;
        b1 = Math.max(0, b1 - prin1);
      }

      let p2 = 0;
      if (m <= loan2.term && b2 > 0.001) {
        const i2 = b2 * loan2.r;
        const prin2 = Math.min(b2, Math.max(0, loan2.monthly - i2));
        p2 = i2 + prin2;
        b2 = Math.max(0, b2 - prin2);
      }

      cumPaid1 += p1;
      cumPaid2 += p2;

      schedule.push({
        num: m,
        p1,
        b1,
        p2,
        b2,
        cumDiff: cumPaid1 - cumPaid2,
      });
    }

    return {
      loan1,
      loan2,
      savings,
      interestDiff,
      monthlyDiff,
      winner,
      bestLoan,
      savingsPct,
      schedule,
    };
  }, [loan1Amount, loan1Rate, loan1Term, loan2Amount, loan2Rate, loan2Term]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for Both Loan Offers ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-columns" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Loan Offer Inputs
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compare two financing options side by side
                  </p>
                </div>
              </div>
            </div>

            {/* Option 1 Section */}
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Loan Option 1
              </span>
            </div>

            <NumInput
              id="loan1Amount"
              label="Loan 1 Amount"
              value={loan1Amount}
              onChange={(v) => setLoan1Amount(Math.max(0, v))}
              prefix={symbol}
              min="500"
              step="500"
            />

            <NumInput
              id="loan1Rate"
              label="Loan 1 Interest Rate (APR)"
              value={loan1Rate}
              onChange={(v) => setLoan1Rate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            <NumInput
              id="loan1Term"
              label="Loan 1 Term"
              value={loan1Term}
              onChange={(v) => setLoan1Term(Math.max(1, Math.round(v)))}
              suffix={`${(result.loan1.term / 12).toFixed(1)} yrs`}
              min="6"
              max="360"
              step="6"
            />

            {/* Option 2 Section */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Loan Option 2
              </span>
            </div>

            <NumInput
              id="loan2Amount"
              label="Loan 2 Amount"
              value={loan2Amount}
              onChange={(v) => setLoan2Amount(Math.max(0, v))}
              prefix={symbol}
              min="500"
              step="500"
            />

            <NumInput
              id="loan2Rate"
              label="Loan 2 Interest Rate (APR)"
              value={loan2Rate}
              onChange={(v) => setLoan2Rate(Math.max(0, v))}
              suffix="%"
              min="0"
              max="50"
              step="0.1"
            />

            <NumInput
              id="loan2Term"
              label="Loan 2 Term"
              value={loan2Term}
              onChange={(v) => setLoan2Term(Math.max(1, Math.round(v)))}
              suffix={`${(result.loan2.term / 12).toFixed(1)} yrs`}
              min="6"
              max="360"
              step="6"
            />

            {/* Winner Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className="fas fa-trophy text-emerald-500 text-xs"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Best Value:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.winner === "loan2"
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {result.winner === "tie"
                  ? "Equal Total Cost"
                  : result.winner === "loan2"
                    ? `Option 2 (-${fmt(Math.abs(result.savings), 0)})`
                    : `Option 1 (-${fmt(Math.abs(result.savings), 0)})`}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Savings Banner + Comparison Donut */}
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
                      {result.winner === "tie"
                        ? "Equal Lifetime Repayment Cost"
                        : result.winner === "loan2"
                          ? "Loan Option 2 Saves You"
                          : "Loan Option 1 Saves You"}
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(Math.abs(result.savings))}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        total
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i className="fas fa-bolt text-amber-300 text-[11px]" />
                    {result.winner === "tie"
                      ? "Same total cost"
                      : `${result.savingsPct.toFixed(1)}% lower total cost`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Option 1 Monthly
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.loan1.monthly)}/mo
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Option 2 Monthly
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.loan2.monthly)}/mo
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Monthly Spread
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.abs(result.monthlyDiff))}/mo
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                bestPrincipal={result.bestLoan.amount}
                bestInterest={result.bestLoan.interest}
                loan1Total={result.loan1.total}
                loan2Total={result.loan2.total}
                interestDiff={result.interestDiff}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Total Savings"
                value={fmt(Math.abs(result.savings), 0)}
                accent
              />
              <StatPill
                label="Option 1 Interest"
                value={fmt(result.loan1.interest, 0)}
              />
              <StatPill
                label="Option 2 Interest"
                value={fmt(result.loan2.interest, 0)}
              />
              <StatPill
                label="APR Spread"
                value={`${Math.abs(loan1Rate - loan2Rate).toFixed(2)}%`}
              />
            </div>

            {/* Summary & Schedule */}
            <div className="w-full min-w-0 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SectionCard>
                  <SectionHead
                    iconClass="fa-scale-balanced"
                    title="Offer Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm text-indigo-600 dark:text-indigo-400">
                        <span>Option 1 Monthly ({result.loan1.term} mo)</span>
                        <span className="font-semibold tabular-nums">
                          {fmt(result.loan1.monthly)}/mo
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                        <span>Option 2 Monthly ({result.loan2.term} mo)</span>
                        <span className="font-semibold tabular-nums">
                          {fmt(result.loan2.monthly)}/mo
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Option 1 Total Interest
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.loan1.interest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Option 2 Total Interest
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.loan2.interest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                        <span>Term Difference</span>
                        <span className="font-semibold tabular-nums">
                          {Math.abs(result.loan1.term - result.loan2.term)} mos
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Lifetime Cost Advantage</span>
                      <span className="text-base tabular-nums text-emerald-600 dark:text-emerald-400">
                        {fmt(Math.abs(result.savings))}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Comparison Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Option 1 totals{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.loan1.total)}
                        </span>{" "}
                        at{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {loan1Rate.toFixed(2)}% APR
                        </span>{" "}
                        vs. Option 2 at{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.loan2.total)}
                        </span>{" "}
                        ({loan2Rate.toFixed(2)}% APR).
                      </p>
                    </div>

                    {result.winner !== "tie" && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          <span className="font-bold">
                            {result.winner === "loan2"
                              ? "Loan Option 2"
                              : "Loan Option 1"}
                          </span>{" "}
                          is cheaper overall by{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(Math.abs(result.savings), 0)}
                          </span>{" "}
                          and cuts total interest difference by{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(Math.abs(result.interestDiff), 0)}
                          </span>
                          .
                        </p>
                      </div>
                    )}

                    {Math.abs(result.monthlyDiff) > 0.5 && (
                      <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-900/50">
                        <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
                          Cash-flow note:{" "}
                          <strong>
                            {result.monthlyDiff > 0 ? "Option 2" : "Option 1"}
                          </strong>{" "}
                          has a{" "}
                          <strong className="tabular-nums">
                            {fmt(Math.abs(result.monthlyDiff))}/mo
                          </strong>{" "}
                          lower monthly payment.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              <CompareScheduleTable schedule={result.schedule} />
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations compare fixed-rate principal and interest repayment
                estimates only. Factor in lender origination fees and closing
                costs when comparing final Loan Estimates.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="loan-comparison-calculator"
          calculatorName="Loan Comparison Calculator"
          inputData={{
            loan1Amount,
            loan1Rate,
            loan1Term,
            loan2Amount,
            loan2Rate,
            loan2Term,
          }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
