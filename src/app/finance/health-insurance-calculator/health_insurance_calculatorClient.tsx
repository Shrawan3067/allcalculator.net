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
  annualPremium: number;
  deductiblePaid: number;
  coinsurancePaid: number;
}

function PremiumDonut({
  annualPremium,
  deductiblePaid,
  coinsurancePaid,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = annualPremium + deductiblePaid + coinsurancePaid;
  if (total <= 0) return null;

  const p1 = (annualPremium / total) * 100;
  const p2 = (deductiblePaid / total) * 100;
  const p3 = (coinsurancePaid / total) * 100;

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
            Total Annual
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
            label: "Annual Plan Premiums",
            val: annualPremium,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Deductible Paid",
            val: deductiblePaid,
            pct: p2,
          },
          {
            color: "bg-amber-400",
            label: "Coinsurance Paid",
            val: coinsurancePaid,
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

// ─── Out-of-Pocket Helper ─────────────────────────────────────────────────────

function computeMedicalSplit(
  medicalBills: number,
  deductible: number,
  oopMax: number,
  coinsurancePct: number,
) {
  const safeMedical = Math.max(0, medicalBills);
  const safeDed = Math.max(0, deductible);
  const safeOop = Math.max(0, oopMax);
  const effectiveDedCap = Math.min(safeDed, safeOop);

  const deductiblePaid = Math.min(safeMedical, effectiveDedCap);
  const rawCoinsurance =
    Math.max(0, safeMedical - safeDed) * (coinsurancePct / 100);
  const remainingOopRoom = Math.max(0, safeOop - deductiblePaid);
  const coinsurancePaid = Math.min(rawCoinsurance, remainingOopRoom);
  const totalOutOfPocket = deductiblePaid + coinsurancePaid;
  const insurerPays = Math.max(0, safeMedical - totalOutOfPocket);
  const hitOopMax = safeOop > 0 && totalOutOfPocket >= safeOop - 0.01;

  return {
    deductiblePaid,
    coinsurancePaid,
    totalOutOfPocket,
    insurerPays,
    hitOopMax,
  };
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function HealthInsuranceCalculator() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [monthlyPremium, setMonthlyPremium] = useState(400);
  const [annualDeductible, setAnnualDeductible] = useState(1500);
  const [outOfPocketMax, setOutOfPocketMax] = useState(6000);
  const [expectedMedicalCosts, setExpectedMedicalCosts] = useState(5000);
  const [coinsuranceRate, setCoinsuranceRate] = useState(20);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.monthlyPremium === "number")
          setMonthlyPremium(data.monthlyPremium);
        if (typeof data.annualDeductible === "number")
          setAnnualDeductible(data.annualDeductible);
        if (typeof data.outOfPocketMax === "number")
          setOutOfPocketMax(data.outOfPocketMax);
        if (typeof data.expectedMedicalCosts === "number")
          setExpectedMedicalCosts(data.expectedMedicalCosts);
        if (typeof data.coinsuranceRate === "number")
          setCoinsuranceRate(data.coinsuranceRate);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const calculations = useMemo(() => {
    const safePremium = Math.max(0, monthlyPremium);
    const safeDeductible = Math.max(0, annualDeductible);
    const safeOopMax = Math.max(0, outOfPocketMax);
    const safeMedical = Math.max(0, expectedMedicalCosts);
    const safeCoinsurance = Math.max(0, Math.min(100, coinsuranceRate));

    const annualPremium = safePremium * 12;
    const split = computeMedicalSplit(
      safeMedical,
      safeDeductible,
      safeOopMax,
      safeCoinsurance,
    );
    const totalCost = annualPremium + split.totalOutOfPocket;
    const worstCaseMaxCost = annualPremium + safeOopMax;
    const insurerSharePct =
      safeMedical > 0 ? (split.insurerPays / safeMedical) * 100 : 0;

    const scenarioAmounts = [
      { label: "Light Care Year", billed: 1000, isCurrent: false },
      { label: "Moderate Care", billed: 3000, isCurrent: false },
      { label: "Your Estimate", billed: safeMedical, isCurrent: true },
      { label: "Major Procedure", billed: 15000, isCurrent: false },
      { label: "Catastrophic Year", billed: 50000, isCurrent: false },
    ];

    const scenarios = scenarioAmounts.map((s) => {
      const m = computeMedicalSplit(
        s.billed,
        safeDeductible,
        safeOopMax,
        safeCoinsurance,
      );
      return {
        ...s,
        outOfPocket: m.totalOutOfPocket,
        insurerPays: m.insurerPays,
        totalAnnual: annualPremium + m.totalOutOfPocket,
        hitOopMax: m.hitOopMax,
      };
    });

    return {
      annualPremium,
      totalCost,
      worstCaseMaxCost,
      insurerSharePct,
      deductiblePaid: split.deductiblePaid,
      coinsurancePaid: split.coinsurancePaid,
      totalOutOfPocket: split.totalOutOfPocket,
      insurerPays: split.insurerPays,
      hitOopMax: split.hitOopMax,
      scenarios,
    };
  }, [
    monthlyPremium,
    annualDeductible,
    outOfPocketMax,
    expectedMedicalCosts,
    coinsuranceRate,
  ]);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Plan Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-ambulance" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Health Plan Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter premium, deductible, OOP max, and medical bills
                  </p>
                </div>
              </div>
            </div>

            <NumInput
              id="monthlyPremium"
              label="Monthly Plan Premium"
              value={monthlyPremium}
              onChange={(v) => setMonthlyPremium(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="10"
            />

            <NumInput
              id="annualDeductible"
              label="Annual Deductible"
              value={annualDeductible}
              onChange={(v) => setAnnualDeductible(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="100"
            />

            <NumInput
              id="outOfPocketMax"
              label="Out-of-Pocket Maximum"
              value={outOfPocketMax}
              onChange={(v) => setOutOfPocketMax(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            <NumInput
              id="expectedMedicalCosts"
              label="Expected Annual Medical Bills"
              value={expectedMedicalCosts}
              onChange={(v) => setExpectedMedicalCosts(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="500"
            />

            <NumInput
              id="coinsuranceRate"
              label="Coinsurance After Deductible"
              value={coinsuranceRate}
              onChange={(v) => setCoinsuranceRate(Math.max(0, Math.min(100, v)))}
              suffix="%"
              min="0"
              max="100"
              step="5"
            />

            {/* Annual Premium / OOP Cap Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    calculations.hitOopMax
                      ? "fa-shield-check text-amber-500"
                      : "fa-file-invoice-dollar text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Annual Base Premium:
                </span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 tabular-nums">
                {fmt(calculations.annualPremium, 0)}/yr
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Total Annual Cost + Breakdown Donut */}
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
                      Estimated Total Annual Cost
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(calculations.totalCost)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /yr
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        calculations.hitOopMax
                          ? "fa-shield-halved text-amber-300"
                          : "fa-shield-check text-emerald-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {calculations.hitOopMax
                      ? "Out-of-Pocket Max Cap Reached"
                      : `Insurer Covers ${fmt(calculations.insurerPays, 0)}`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Annual Premiums
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(calculations.annualPremium)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Your Out-of-Pocket
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(calculations.totalOutOfPocket)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Effective Monthly
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(calculations.totalCost / 12)}/mo
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                annualPremium={calculations.annualPremium}
                deductiblePaid={calculations.deductiblePaid}
                coinsurancePaid={calculations.coinsurancePaid}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Effective Monthly"
                value={fmt(calculations.totalCost / 12, 0)}
                sub="Premium + medical"
                accent
              />
              <StatPill
                label="Your Out-of-Pocket"
                value={fmt(calculations.totalOutOfPocket, 0)}
                sub={`Of ${fmt(expectedMedicalCosts, 0)} billed`}
              />
              <StatPill
                label="Plan Covers"
                value={fmt(calculations.insurerPays, 0)}
                sub={`${calculations.insurerSharePct.toFixed(0)}% of care bills`}
              />
              <StatPill
                label="Worst-Case Ceiling"
                value={fmt(calculations.worstCaseMaxCost, 0)}
                sub={`Premium + ${fmt(outOfPocketMax, 0)} max`}
              />
            </div>

            {/* Healthcare Breakdown & Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Annual Cost Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Annual Plan Premiums
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(calculations.annualPremium)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Deductible Paid
                      </span>
                      <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        + {fmt(calculations.deductiblePaid)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Coinsurance Paid ({coinsuranceRate}%)
                      </span>
                      <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                        + {fmt(calculations.coinsurancePaid)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-indigo-600 dark:text-indigo-400">
                      <span>Covered by Insurance</span>
                      <span className="font-semibold tabular-nums">
                        {fmt(calculations.insurerPays)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Annual Spend</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(calculations.totalCost)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Coverage Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      With{" "}
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {fmt(expectedMedicalCosts)}
                      </span>{" "}
                      in expected medical care, you pay{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(calculations.totalOutOfPocket)}
                      </span>{" "}
                      out of pocket while your insurer covers{" "}
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {fmt(calculations.insurerPays)}
                      </span>
                      .
                    </p>
                  </div>

                  {calculations.hitOopMax ? (
                    <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                      <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
                        <strong>OOP Max Protection Triggered:</strong> Your
                        expenses reach the{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(outOfPocketMax)}
                        </span>{" "}
                        annual ceiling. In-network covered care beyond this cap
                        is covered at 100%, limiting your total annual risk to{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(calculations.worstCaseMaxCost)}
                        </span>
                        .
                      </p>
                    </div>
                  ) : expectedMedicalCosts <= annualDeductible ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Within Deductible Tier:</strong> Estimated bills
                        stay under your{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(annualDeductible)}
                        </span>{" "}
                        deductible. Note that ACA preventive checkups are
                        typically covered at $0 even before meeting your
                        deductible.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Cost-Sharing Room Remaining:</strong> You have{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(outOfPocketMax - calculations.totalOutOfPocket)}
                        </span>{" "}
                        in remaining out-of-pocket exposure before reaching your{" "}
                        {fmt(outOfPocketMax)} annual cap.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Medical Care Scenarios Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Annual Medical Spend Scenarios"
                badge={`${coinsuranceRate}% coinsurance`}
                color="indigo"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[540px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "Scenario", align: "text-left" },
                        { label: "Medical Billed", align: "text-right" },
                        { label: "Your OOP", align: "text-right" },
                        { label: "Plan Pays", align: "text-right" },
                        { label: "Total Annual Cost", align: "text-right" },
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
                    {calculations.scenarios.map((row) => (
                      <tr
                        key={row.label}
                        className={`transition-colors ${
                          row.isCurrent
                            ? "bg-indigo-50/75 dark:bg-indigo-950/35"
                            : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20"
                        }`}
                      >
                        <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-semibold whitespace-nowrap text-xs">
                          {row.label}
                          {row.hitOopMax && (
                            <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                              OOP Cap
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.billed, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.outOfPocket, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.insurerPays, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-bold whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.totalAnnual, 0)}
                        </td>
                      </tr>
                    ))}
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
                Calculations estimate in-network covered costs and do not
                account for flat copays, out-of-network balance billing, or
                employer HSA/HRA contributions. Check your Summary of Benefits
                and Coverage (SBC) for exact terms.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="health-insurance-calculator"
        calculatorName="Health Insurance Calculator"
        inputData={{
          monthlyPremium,
          annualDeductible,
          outOfPocketMax,
          expectedMedicalCosts,
          coinsuranceRate,
        }}
        resultData={calculations || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
