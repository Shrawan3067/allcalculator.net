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
  incomeReplacement: number;
  debt: number;
  collegeFund: number;
  finalExpenses: number;
}

function PremiumDonut({
  incomeReplacement,
  debt,
  collegeFund,
  finalExpenses,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = incomeReplacement + debt + collegeFund + finalExpenses;
  if (total <= 0) return null;

  const p1 = (incomeReplacement / total) * 100;
  const p2 = (debt / total) * 100;
  const p3 = (collegeFund / total) * 100;
  const p4 = (finalExpenses / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const activeCount = [p1, p2, p3, p4].filter((p) => p > 0).length;
  const gap = activeCount > 1 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;
  const d3 = (p3 / 100) * circ;
  const d4 = (p4 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + (p1 > 0 ? gap * 1.25 : 0));
  const off3 = -(d1 + d2 + ((p1 > 0 ? 1 : 0) + (p2 > 0 ? 1 : 0)) * gap * 1.25);
  const off4 = -(
    d1 +
    d2 +
    d3 +
    ((p1 > 0 ? 1 : 0) + (p2 > 0 ? 1 : 0) + (p3 > 0 ? 1 : 0)) * gap * 1.25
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
          {p4 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d4 - gap)} ${circ - Math.max(0, d4 - gap)}`}
              strokeDashoffset={off4}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total Need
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
            label: "Income Replacement",
            val: incomeReplacement,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Debt Payoff",
            val: debt,
            pct: p2,
          },
          {
            color: "bg-amber-400",
            label: "Education Fund",
            val: collegeFund,
            pct: p3,
          },
          {
            color: "bg-violet-500",
            label: "Final Expenses",
            val: finalExpenses,
            pct: p4,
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

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

const COVERAGE_YEAR_PRESETS = [5, 10, 15, 20, 25, 30];

export default function LifeInsuranceCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [annualIncome, setAnnualIncome] = useState(75000);
  const [yearsOfCoverage, setYearsOfCoverage] = useState(10);
  const [outstandingDebt, setOutstandingDebt] = useState(150000);
  const [finalExpenses, setFinalExpenses] = useState(20000);
  const [collegeFund, setCollegeFund] = useState(50000);
  const [existingInsurance, setExistingInsurance] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.annualIncome === "number")
          setAnnualIncome(data.annualIncome);
        if (typeof data.yearsOfCoverage === "number")
          setYearsOfCoverage(data.yearsOfCoverage);
        if (typeof data.outstandingDebt === "number")
          setOutstandingDebt(data.outstandingDebt);
        if (typeof data.finalExpenses === "number")
          setFinalExpenses(data.finalExpenses);
        if (typeof data.collegeFund === "number")
          setCollegeFund(data.collegeFund);
        if (typeof data.existingInsurance === "number")
          setExistingInsurance(data.existingInsurance);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safeIncome = Math.max(0, annualIncome);
    const safeYears = Math.max(1, Math.min(40, Math.round(yearsOfCoverage || 1)));
    const safeDebt = Math.max(0, outstandingDebt);
    const safeFinal = Math.max(0, finalExpenses);
    const safeCollege = Math.max(0, collegeFund);
    const safeExisting = Math.max(0, existingInsurance);

    const incomeReplacement = safeIncome * safeYears;
    const totalNeed = incomeReplacement + safeDebt + safeFinal + safeCollege;
    const additionalCoverage = Math.max(0, totalNeed - safeExisting);
    const surplusCoverage = Math.max(0, safeExisting - totalNeed);

    const breakdown = [
      {
        category: "Income Replacement",
        purpose: `${safeYears} yrs × ${fmt(safeIncome, 0)}/yr`,
        amount: incomeReplacement,
        color: "#6366f1",
      },
      {
        category: "Outstanding Debt",
        purpose: "Mortgage, auto & personal loans",
        amount: safeDebt,
        color: "#10b981",
      },
      {
        category: "Education / College Fund",
        purpose: "Future tuition & family schooling",
        amount: safeCollege,
        color: "#f59e0b",
      },
      {
        category: "Final Expenses",
        purpose: "Funeral, medical & estate settlement",
        amount: safeFinal,
        color: "#8b5cf6",
      },
    ];

    const incomeMultiplier = safeIncome > 0 ? totalNeed / safeIncome : 0;

    // Rough monthly 20-yr term cost benchmark ($30–$55 per $500k for healthy 30–40yo)
    const coverageUnits = additionalCoverage / 100000;
    const estTermLow = coverageUnits * 6;
    const estTermHigh = coverageUnits * 11;

    const suggestedTermLength =
      safeYears >= 25
        ? "30-year"
        : safeYears >= 18
          ? "20-year"
          : safeYears >= 12
            ? "15-year"
            : "10-year";

    return {
      incomeReplacement,
      totalNeed,
      additionalCoverage,
      surplusCoverage,
      incomeMultiplier,
      estTermLow,
      estTermHigh,
      suggestedTermLength,
      breakdown,
    };
  }, [
    annualIncome,
    yearsOfCoverage,
    outstandingDebt,
    finalExpenses,
    collegeFund,
    existingInsurance,
    fmt,
  ]);

  const isCovered = result.additionalCoverage <= 0;

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Life Insurance Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-heartbeat" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Coverage Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Estimate family protection using DIME factors
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Annual Income */}
            <NumInput
              id="annualIncome"
              label="Annual Gross Income"
              value={annualIncome}
              onChange={(v) => setAnnualIncome(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="1000"
            />

            {/* 2. Years of Coverage */}
            <NumInput
              id="yearsOfCoverage"
              label="Years of Income Replacement"
              value={yearsOfCoverage}
              onChange={(v) =>
                setYearsOfCoverage(Math.max(1, Math.min(40, Math.round(v))))
              }
              suffix="yrs"
              min="1"
              max="40"
              step="1"
            />

            {/* Quick Year Presets */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Quick Coverage Horizon (Years)
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {COVERAGE_YEAR_PRESETS.map((y) => {
                  const active = yearsOfCoverage === y;
                  return (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setYearsOfCoverage(y)}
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

            {/* 3. Outstanding Debt */}
            <NumInput
              id="outstandingDebt"
              label="Outstanding Debt (Mortgage & Loans)"
              value={outstandingDebt}
              onChange={(v) => setOutstandingDebt(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="5000"
            />

            {/* 4. Final Expenses & College Fund */}
            <div className="grid grid-cols-2 gap-3">
              <NumInput
                id="finalExpenses"
                label="Final Expenses"
                value={finalExpenses}
                onChange={(v) => setFinalExpenses(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="1000"
              />
              <NumInput
                id="collegeFund"
                label="College Fund"
                value={collegeFund}
                onChange={(v) => setCollegeFund(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="5000"
              />
            </div>

            {/* 5. Existing Insurance */}
            <NumInput
              id="existingInsurance"
              label="Existing Life Insurance"
              value={existingInsurance}
              onChange={(v) => setExistingInsurance(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="5000"
            />

            {/* Coverage Gap Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    isCovered
                      ? "fa-circle-check text-emerald-500"
                      : "fa-shield-halved text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Coverage Gap:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  isCovered
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {isCovered
                  ? "Fully Covered"
                  : `${fmt(result.additionalCoverage, 0)} Needed`}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Recommended Coverage + DIME Donut */}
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
                      {isCovered
                        ? "Additional Coverage Needed"
                        : "Recommended Additional Policy"}
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.additionalCoverage, 0)}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        isCovered
                          ? "fa-circle-check text-emerald-300"
                          : "fa-shield-check text-emerald-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {result.incomeMultiplier.toFixed(1)}x Annual Income
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total DIME Need
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalNeed, 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Existing Coverage
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      - {fmt(Math.max(0, existingInsurance), 0)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Income Protection
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.incomeReplacement, 0)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                incomeReplacement={result.incomeReplacement}
                debt={Math.max(0, outstandingDebt)}
                collegeFund={Math.max(0, collegeFund)}
                finalExpenses={Math.max(0, finalExpenses)}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Additional Needed"
                value={fmt(result.additionalCoverage, 0)}
                sub={isCovered ? "No gap remaining" : "New term face value"}
                accent
              />
              <StatPill
                label="Total DIME Need"
                value={fmt(result.totalNeed, 0)}
                sub={`${result.incomeMultiplier.toFixed(1)}x income`}
              />
              <StatPill
                label="Income Replacement"
                value={fmt(result.incomeReplacement, 0)}
                sub={`${yearsOfCoverage} years covered`}
              />
              <StatPill
                label="Est. Term Cost"
                value={
                  result.additionalCoverage > 0
                    ? `${fmt(result.estTermLow, 0)}–${fmt(result.estTermHigh, 0)}`
                    : fmt(0, 0)
                }
                sub="Est. monthly range"
              />
            </div>

            {/* Coverage Breakdown & Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="DIME Coverage Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Income Replacement ({yearsOfCoverage} yrs)
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(result.incomeReplacement, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Outstanding Debt
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, outstandingDebt), 0)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Education / College Fund
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, collegeFund), 0)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Final Expenses
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(Math.max(0, finalExpenses), 0)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                      <span>Existing Life Insurance</span>
                      <span className="font-semibold tabular-nums">
                        - {fmt(Math.max(0, existingInsurance), 0)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Net Policy Needed</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.additionalCoverage, 0)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Protection Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Your DIME calculation puts total family protection at{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(result.totalNeed, 0)}
                      </span>{" "}
                      ({result.incomeMultiplier.toFixed(1)}x income), compared to
                      the classic 10x–12x rule-of-thumb benchmark (
                      <span className="font-semibold tabular-nums">
                        {fmt(Math.max(0, annualIncome) * 10, 0)}
                      </span>{" "}
                      –{" "}
                      <span className="font-semibold tabular-nums">
                        {fmt(Math.max(0, annualIncome) * 12, 0)}
                      </span>
                      ).
                    </p>
                  </div>

                  {isCovered ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Sufficient Protection:</strong> Your existing{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(existingInsurance, 0)}
                        </span>{" "}
                        policy already meets your estimated need
                        {result.surplusCoverage > 0
                          ? ` with a ${fmt(result.surplusCoverage, 0)} buffer.`
                          : "."}
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Policy Alignment:</strong> A{" "}
                        <span className="font-bold">
                          {result.suggestedTermLength} level term policy
                        </span>{" "}
                        for{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(result.additionalCoverage, 0)}
                        </span>{" "}
                        protects your household while debts are paid down and
                        college obligations mature.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Coverage Pillars Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Coverage Pillar Breakdown"
                badge="DIME framework"
                color="indigo"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[520px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "DIME Pillar", align: "text-left" },
                        { label: "Purpose", align: "text-left" },
                        { label: "Amount", align: "text-right" },
                        { label: "Share of Need", align: "text-right" },
                      ].map((h) => (
                        <th
                          key={h.label}
                          className={`bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 ${h.align} font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700`}
                        >
                          {h.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {result.breakdown.map((item) => {
                      const share =
                        result.totalNeed > 0
                          ? (item.amount / result.totalNeed) * 100
                          : 0;
                      return (
                        <tr
                          key={item.category}
                          className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                        >
                          <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-semibold whitespace-nowrap text-xs">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                              {item.category}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                            {item.purpose}
                          </td>
                          <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(item.amount, 0)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap tabular-nums text-xs">
                            {share.toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                For planning estimates only. Term premium ranges reflect typical
                preferred-health underwriting for ages 30–40; actual insurer
                quotes depend on age, health class, tobacco use, and term
                length.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="life-insurance-calculator"
        calculatorName="Life Insurance Calculator"
        inputData={{
          annualIncome,
          yearsOfCoverage,
          outstandingDebt,
          finalExpenses,
          collegeFund,
          existingInsurance,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
