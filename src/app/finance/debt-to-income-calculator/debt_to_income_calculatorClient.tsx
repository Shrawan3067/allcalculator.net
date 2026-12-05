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

interface DonutSegment {
  label: string;
  val: number;
  stroke: string;
  barClass: string;
}

function PremiumDonut({
  segments,
  total,
}: {
  segments: DonutSegment[];
  total: number;
}) {
  const { fmt, fmtShort } = useCurrency();
  const active = segments.filter((s) => s.val > 0);
  if (total <= 0 || active.length === 0) return null;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = active.length > 1 ? 1.5 : 0;

  const computed = active.reduce<
    Array<
      DonutSegment & {
        pct: number;
        strokeDash: number;
        strokeOffset: number;
        cumulativeDash: number;
      }
    >
  >((acc, seg) => {
    const prevCumulative =
      acc.length > 0 ? acc[acc.length - 1].cumulativeDash : 0;
    const pct = (seg.val / total) * 100;
    const dashLen = (pct / 100) * circ;
    acc.push({
      ...seg,
      pct,
      strokeDash: Math.max(0, dashLen - gap),
      strokeOffset: -prevCumulative,
      cumulativeDash: prevCumulative + dashLen,
    });
    return acc;
  }, []);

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
          {computed.map((slice) => (
            <circle
              key={slice.label}
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke={slice.stroke}
              strokeWidth="14"
              strokeDasharray={`${slice.strokeDash} ${circ - slice.strokeDash}`}
              strokeDashoffset={slice.strokeOffset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total Debt
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(total)}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {computed.map(({ barClass, label, val, pct }) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-0.5">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${barClass}`}
                />
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {label}
                </span>
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {fmt(val, 0)}{" "}
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  ({pct.toFixed(1)}%)
                </span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${barClass} transition-all duration-500`}
                style={{ width: `${pct.toFixed(4)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── LENDER BENCHMARK TABLE ───────────────────────────────────────────────────

const DTI_BENCHMARKS = [
  {
    tier: "Excellent",
    range: "20% or lower",
    min: 0,
    max: 20,
    view: "Top-tier borrower profile with maximum borrowing flexibility",
    badgeClass:
      "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300",
  },
  {
    tier: "Good",
    range: "21% – 35%",
    min: 20.0001,
    max: 35,
    view: "Preferred target under the 28/36 rule for prime mortgages & auto loans",
    badgeClass:
      "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300",
  },
  {
    tier: "Fair",
    range: "36% – 43%",
    min: 35.0001,
    max: 43,
    view: "Qualified Mortgage cap; approval possible with solid credit & reserves",
    badgeClass:
      "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300",
  },
  {
    tier: "High",
    range: "44% – 50%",
    min: 43.0001,
    max: 50,
    view: "Limited options; may require FHA/manual underwriting or co-signer",
    badgeClass:
      "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300",
  },
  {
    tier: "Very High",
    range: "Above 50%",
    min: 50.0001,
    max: Infinity,
    view: "High denial risk for new credit; focus on debt paydown or income boost",
    badgeClass:
      "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300",
  },
] as const;

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function DebtToIncomeCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [monthlyIncome, setMonthlyIncome] = useState(5000);
  const [mortgage, setMortgage] = useState(1500);
  const [carLoan, setCarLoan] = useState(400);
  const [creditCards, setCreditCards] = useState(300);
  const [studentLoans, setStudentLoans] = useState(200);
  const [otherDebt, setOtherDebt] = useState(100);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.monthlyIncome !== undefined)
              setMonthlyIncome(data.monthlyIncome);
            if (data.mortgage !== undefined) setMortgage(data.mortgage);
            if (data.carLoan !== undefined) setCarLoan(data.carLoan);
            if (data.creditCards !== undefined)
              setCreditCards(data.creditCards);
            if (data.studentLoans !== undefined)
              setStudentLoans(data.studentLoans);
            if (data.otherDebt !== undefined) setOtherDebt(data.otherDebt);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL query params
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const safeIncome = Math.max(0, monthlyIncome);
    const safeMortgage = Math.max(0, mortgage);
    const safeCar = Math.max(0, carLoan);
    const safeCards = Math.max(0, creditCards);
    const safeStudent = Math.max(0, studentLoans);
    const safeOther = Math.max(0, otherDebt);

    const totalDebt =
      safeMortgage + safeCar + safeCards + safeStudent + safeOther;
    const nonHousingDebt = totalDebt - safeMortgage;
    const dti = safeIncome > 0 ? (totalDebt / safeIncome) * 100 : 0;
    const frontEndDti = safeIncome > 0 ? (safeMortgage / safeIncome) * 100 : 0;
    const remainingIncome = Math.max(0, safeIncome - totalDebt);

    const target36Allowance = safeIncome * 0.36;
    const headroom36 = target36Allowance - totalDebt;
    const debtToCutFor36 = Math.max(0, totalDebt - target36Allowance);

    let status = "Excellent";
    let statusPillClass =
      "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300";
    let recommendation =
      "Your DTI is excellent. Lenders view this debt load very favorably for prime mortgages, auto loans, and personal credit.";

    if (dti <= 20) {
      status = "Excellent";
      statusPillClass =
        "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300";
      recommendation =
        "Your DTI is excellent. Lenders view this debt load very favorably for prime mortgages, auto loans, and personal credit.";
    } else if (dti <= 35) {
      status = "Good";
      statusPillClass =
        "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300";
      recommendation =
        "Your DTI is in a healthy range under the standard 36% rule, keeping you well-positioned for competitive loan approvals.";
    } else if (dti <= 43) {
      status = "Fair";
      statusPillClass =
        "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300";
      recommendation =
        "Your DTI is fair. You remain within the 43% Qualified Mortgage ceiling, though adding new debt could limit top-tier APR offers.";
    } else if (dti <= 50) {
      status = "High";
      statusPillClass =
        "bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300";
      recommendation =
        "Your DTI is above the 43% mortgage guideline. Conventional approvals may require strong credit scores, cash reserves, or debt paydown.";
    } else {
      status = "Very High";
      statusPillClass =
        "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300";
      recommendation =
        "Your DTI exceeds 50%. Prioritize paying down high-monthly-payment debts or increasing gross income before applying for new financing.";
    }

    return {
      safeIncome,
      safeMortgage,
      safeCar,
      safeCards,
      safeStudent,
      safeOther,
      totalDebt,
      nonHousingDebt,
      dti,
      frontEndDti,
      remainingIncome,
      headroom36,
      debtToCutFor36,
      status,
      statusPillClass,
      recommendation,
    };
  }, [monthlyIncome, mortgage, carLoan, creditCards, studentLoans, otherDebt]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    DTI Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter gross monthly income and recurring debts
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Gross Monthly Income */}
            <NumInput
              id="monthlyIncome"
              label="Gross Monthly Income (Pre-Tax)"
              value={monthlyIncome}
              onChange={(v) => setMonthlyIncome(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="250"
            />

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Monthly Debt Obligations
              </span>
            </div>

            {/* 2. Mortgage / Rent */}
            <NumInput
              id="mortgage"
              label="Mortgage or Rent"
              value={mortgage}
              onChange={(v) => setMortgage(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="100"
            />

            {/* 3. Auto Loans */}
            <NumInput
              id="carLoan"
              label="Auto Loans"
              value={carLoan}
              onChange={(v) => setCarLoan(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="50"
            />

            {/* 4. Credit Card Minimums */}
            <NumInput
              id="creditCards"
              label="Credit Card Minimums"
              value={creditCards}
              onChange={(v) => setCreditCards(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* 5. Student Loans */}
            <NumInput
              id="studentLoans"
              label="Student Loans"
              value={studentLoans}
              onChange={(v) => setStudentLoans(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="50"
            />

            {/* 6. Other Debt Payments */}
            <NumInput
              id="otherDebt"
              label="Other Debt Payments"
              value={otherDebt}
              onChange={(v) => setOtherDebt(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="25"
            />

            {/* DTI Status Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className="fas fa-gauge-high text-indigo-500 text-xs"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  DTI Rating:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${result.statusPillClass}`}
              >
                {result.dti.toFixed(1)}% ({result.status})
              </span>
            </div>

            {/* 28/36 Rule Info Box */}
            <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">
                  The 28/36 Lender Rule:
                </strong>{" "}
                Keep housing payments under 28% (Front-End DTI) and total
                monthly debt obligations under 36% (Back-End DTI) of gross
                income.
              </p>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero DTI Banner + Debt Breakdown Donut */}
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
                      Back-End Debt-to-Income Ratio
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {result.dti.toFixed(1)}%
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        DTI
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i className="fas fa-shield-check text-amber-300 text-[11px]" />
                    {result.status} Borrowing Profile
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Monthly Debt
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalDebt)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Front-End (Housing)
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {result.frontEndDti.toFixed(1)}%
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Remaining Income
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.remainingIncome)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                total={result.totalDebt}
                segments={[
                  {
                    label: "Mortgage / Rent",
                    val: result.safeMortgage,
                    stroke: "#6366f1",
                    barClass: "bg-indigo-500",
                  },
                  {
                    label: "Auto Loans",
                    val: result.safeCar,
                    stroke: "#10b981",
                    barClass: "bg-emerald-500",
                  },
                  {
                    label: "Credit Cards",
                    val: result.safeCards,
                    stroke: "#f59e0b",
                    barClass: "bg-amber-400",
                  },
                  {
                    label: "Student Loans",
                    val: result.safeStudent,
                    stroke: "#8b5cf6",
                    barClass: "bg-violet-500",
                  },
                  {
                    label: "Other Debt",
                    val: result.safeOther,
                    stroke: "#64748b",
                    barClass: "bg-slate-500",
                  },
                ]}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Back-End DTI"
                value={`${result.dti.toFixed(1)}%`}
                accent
              />
              <StatPill
                label="Front-End DTI"
                value={`${result.frontEndDti.toFixed(1)}%`}
              />
              <StatPill
                label="Total Monthly Debt"
                value={fmt(result.totalDebt, 0)}
              />
              <StatPill
                label="36% DTI Budget Room"
                value={
                  (result.headroom36 >= 0 ? "" : "-") +
                  fmt(Math.abs(result.headroom36), 0)
                }
              />
            </div>

            {/* Summary & Benchmark Table */}
            <div className="w-full min-w-0 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SectionCard>
                  <SectionHead
                    iconClass="fa-receipt"
                    title="Income & Debt Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Gross Monthly Income
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.safeIncome)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                        <span>Housing (Mortgage / Rent)</span>
                        <span className="font-semibold tabular-nums">
                          - {fmt(result.safeMortgage)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                        <span>Non-Housing Debts</span>
                        <span className="font-semibold tabular-nums">
                          - {fmt(result.nonHousingDebt)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-rose-600 dark:text-rose-400">
                        <span>Total Monthly Debt</span>
                        <span className="font-semibold tabular-nums">
                          {fmt(result.totalDebt)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Pre-Tax Income Remaining</span>
                      <span className="text-base tabular-nums text-emerald-600 dark:text-emerald-400">
                        {fmt(result.remainingIncome)}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Qualification Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {result.recommendation}
                      </p>
                    </div>

                    {result.dti <= 36 ? (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          You have{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(result.headroom36, 0)}/mo
                          </span>{" "}
                          of monthly debt capacity remaining before reaching the
                          prime <strong>36% DTI</strong> threshold.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                          <strong>Target Action:</strong> Lowering monthly debt
                          payments by{" "}
                          <strong className="tabular-nums">
                            {fmt(result.debtToCutFor36, 0)}/mo
                          </strong>{" "}
                          would bring your DTI down to the lender-preferred{" "}
                          <strong>36%</strong> benchmark.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              {/* DTI Qualification Benchmark Table */}
              <SectionCard>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
                      <i className="fas fa-table-list" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Lender DTI Threshold Guide
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        How mortgage and consumer lenders evaluate your ratio
                      </p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto min-w-0 w-full [-webkit-overflow-scrolling:touch]">
                  <table className="w-full border-collapse min-w-[540px] text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800">
                        {[
                          "Tier",
                          "DTI Range",
                          "Lender Assessment",
                          "Status",
                        ].map((h) => (
                          <th
                            key={h}
                            className="bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 text-left font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {DTI_BENCHMARKS.map((row) => {
                        const isMatch =
                          result.dti >= row.min && result.dti <= row.max;
                        return (
                          <tr
                            key={row.tier}
                            className={
                              isMatch
                                ? "bg-indigo-50/70 dark:bg-indigo-950/35"
                                : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30"
                            }
                          >
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${row.badgeClass}`}
                              >
                                {row.tier}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap tabular-nums">
                              {row.range}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                              {row.view}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs font-semibold">
                              {isMatch ? (
                                <span className="text-indigo-600 dark:text-indigo-400">
                                  Your Range
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-500">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Lenders exclude everyday utilities, groceries, and insurance from
                DTI except homeowners insurance/HOA included in housing
                payments. Requirements vary across Conventional, FHA, and VA
                loans.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="debt-to-income-calculator"
          calculatorName="Debt-to-Income Calculator"
          inputData={{
            monthlyIncome,
            mortgage,
            carLoan,
            creditCards,
            studentLoans,
            otherDebt,
          }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
