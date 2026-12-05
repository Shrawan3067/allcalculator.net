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
          } ${suffix ? (suffix.length > 2 ? "pr-14" : "pr-10") : "pr-3.5"}`}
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
  liability: number;
  collision: number;
  comprehensive: number;
  uninsured: number;
}

function PremiumDonut({
  liability,
  collision,
  comprehensive,
  uninsured,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = liability + collision + comprehensive + uninsured;
  if (total <= 0) return null;

  const p1 = (liability / total) * 100;
  const p2 = (collision / total) * 100;
  const p3 = (comprehensive / total) * 100;
  const p4 = (uninsured / total) * 100;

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
            Annual Rate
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
            label: "Liability Coverage",
            val: liability,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Collision Coverage",
            val: collision,
            pct: p2,
          },
          {
            color: "bg-amber-400",
            label: "Comprehensive Coverage",
            val: comprehensive,
            pct: p3,
          },
          {
            color: "bg-violet-500",
            label: "Uninsured Motorist",
            val: uninsured,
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

const COVERAGE_TIERS = [
  {
    key: "minimum",
    name: "State Minimum",
    detail: "Liability only (no collision/comp)",
  },
  {
    key: "standard",
    name: "Standard Full",
    detail: "50/100/50 + Collision & Comp",
  },
  {
    key: "premium",
    name: "Premium Full",
    detail: "100/300/100 + Collision & Comp",
  },
] as const;

export default function AutoInsuranceCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt } = useCurrency();

  const [driverAge, setDriverAge] = useState(30);
  const [drivingExperience, setDrivingExperience] = useState(10);
  const [creditScore, setCreditScore] = useState("good");
  const [vehicleYear, setVehicleYear] = useState(new Date().getFullYear());
  const [vehicleType, setVehicleType] = useState("sedan");
  const [annualMileage, setAnnualMileage] = useState(12000);
  const [coverageLevel, setCoverageLevel] = useState("standard");
  const [deductible, setDeductible] = useState(500);
  const [accidents, setAccidents] = useState(0);
  const [violations, setViolations] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.driverAge === "number") setDriverAge(data.driverAge);
        if (typeof data.drivingExperience === "number")
          setDrivingExperience(data.drivingExperience);
        if (typeof data.creditScore === "string")
          setCreditScore(data.creditScore);
        if (typeof data.vehicleYear === "number")
          setVehicleYear(data.vehicleYear);
        if (typeof data.vehicleType === "string")
          setVehicleType(data.vehicleType);
        if (typeof data.annualMileage === "number")
          setAnnualMileage(data.annualMileage);
        if (typeof data.coverageLevel === "string")
          setCoverageLevel(data.coverageLevel);
        if (typeof data.deductible === "number") setDeductible(data.deductible);
        if (typeof data.accidents === "number") setAccidents(data.accidents);
        if (typeof data.violations === "number") setViolations(data.violations);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const baseRate = 1200;

    const ageFactor =
      driverAge < 21
        ? 2.2
        : driverAge < 25
          ? 1.6
          : driverAge < 35
            ? 1.2
            : driverAge < 65
              ? 1.0
              : 1.15;

    const experienceFactor =
      drivingExperience < 3 ? 1.4 : drivingExperience < 5 ? 1.2 : 1.0;

    const creditFactors: Record<string, number> = {
      excellent: 0.8,
      good: 1.0,
      fair: 1.3,
      poor: 1.7,
    };
    const creditFactor = creditFactors[creditScore] || 1.0;

    const vehicleFactors: Record<string, number> = {
      sedan: 1.0,
      suv: 1.1,
      truck: 1.15,
      sports: 1.6,
      luxury: 1.5,
      hybrid: 1.1,
      electric: 1.25,
    };
    const vehicleFactor = vehicleFactors[vehicleType] || 1.0;

    const mileageFactor =
      annualMileage > 20000
        ? 1.25
        : annualMileage > 15000
          ? 1.1
          : annualMileage > 7500
            ? 1.0
            : 0.9;

    const coverageFactors: Record<string, number> = {
      minimum: 0.55,
      standard: 1.0,
      premium: 1.4,
    };
    const coverageFactor = coverageFactors[coverageLevel] || 1.0;

    const deductibleFactor =
      coverageLevel === "minimum"
        ? 1.0
        : deductible >= 1000
          ? 0.9
          : deductible >= 500
            ? 1.0
            : 1.1;

    const safeAccidents = Math.max(0, accidents);
    const safeViolations = Math.max(0, violations);
    const incidentFactor = 1 + safeAccidents * 0.4 + safeViolations * 0.25;

    const commonCore =
      baseRate *
      ageFactor *
      experienceFactor *
      creditFactor *
      vehicleFactor *
      mileageFactor *
      incidentFactor;

    let discountPct = 0;
    if (drivingExperience > 5 && safeAccidents === 0 && safeViolations === 0)
      discountPct += 0.1;
    if (driverAge > 50 && driverAge < 70) discountPct += 0.05;

    const rawAnnual = commonCore * coverageFactor * deductibleFactor;
    const annualPremium = rawAnnual * (1 - discountPct);
    const monthlyPremium = annualPremium / 12;

    let liability = 0;
    let collision = 0;
    let comprehensive = 0;
    let uninsured = 0;

    if (coverageLevel === "minimum") {
      liability = annualPremium * 0.9;
      uninsured = annualPremium * 0.1;
    } else {
      liability = annualPremium * 0.45;
      collision = annualPremium * 0.35;
      comprehensive = annualPremium * 0.12;
      uninsured = annualPremium * 0.08;
    }

    // Savings if switching deductible to $1,000 when currently lower
    const annualWith1000Ded =
      coverageLevel === "minimum"
        ? annualPremium
        : commonCore * coverageFactor * 0.9 * (1 - discountPct);
    const deductibleUpgradeSavings = Math.max(
      0,
      annualPremium - annualWith1000Ded,
    );

    const tierComparison = COVERAGE_TIERS.map((tier) => {
      const cf = coverageFactors[tier.key];
      const df = tier.key === "minimum" ? 1.0 : deductibleFactor;
      const tierAnnual = commonCore * cf * df * (1 - discountPct);
      return {
        ...tier,
        annual: tierAnnual,
        sixMonth: tierAnnual / 2,
        monthly: tierAnnual / 12,
      };
    });

    return {
      monthly: monthlyPremium,
      annual: annualPremium,
      breakdown: { liability, collision, comprehensive, uninsured },
      discounts: rawAnnual * discountPct,
      discountPct: discountPct * 100,
      incidentFactor,
      deductibleUpgradeSavings,
      tierComparison,
    };
  }, [
    driverAge,
    drivingExperience,
    creditScore,
    vehicleType,
    annualMileage,
    coverageLevel,
    deductible,
    accidents,
    violations,
  ]);

  const selectClass =
    "w-full h-10.5 px-3.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 cursor-pointer";

  const coverageTitle =
    coverageLevel === "minimum"
      ? "State Minimum"
      : coverageLevel === "premium"
        ? "Premium Full"
        : "Standard Full";

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Driver, Vehicle & Coverage Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-shield-alt" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Policy &amp; Driver Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter driver profile, vehicle, and coverage
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Driver Age & Experience */}
            <div className="grid grid-cols-2 gap-3">
              <NumInput
                id="driverAge"
                label="Driver Age"
                value={driverAge}
                onChange={(v) =>
                  setDriverAge(Math.max(16, Math.min(100, Math.round(v))))
                }
                min="16"
                max="100"
                step="1"
                suffix="yrs"
              />
              <NumInput
                id="drivingExperience"
                label="Experience"
                value={drivingExperience}
                onChange={(v) =>
                  setDrivingExperience(Math.max(0, Math.min(84, Math.round(v))))
                }
                min="0"
                max="84"
                step="1"
                suffix="yrs"
              />
            </div>

            {/* 2. Credit Score Tier */}
            <div>
              <Label htmlFor="creditScore">Credit Tier</Label>
              <select
                id="creditScore"
                value={creditScore}
                onChange={(e) => setCreditScore(e.target.value)}
                className={selectClass}
              >
                <option value="excellent">Excellent (740–850)</option>
                <option value="good">Good (670–739)</option>
                <option value="fair">Fair (580–669)</option>
                <option value="poor">Poor (300–579)</option>
              </select>
            </div>

            {/* 3. Vehicle Type & Year */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="vehicleType">Vehicle Type</Label>
                <select
                  id="vehicleType"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className={selectClass}
                >
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                  <option value="truck">Pickup Truck</option>
                  <option value="sports">Sports Car</option>
                  <option value="luxury">Luxury Vehicle</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric (EV)</option>
                </select>
              </div>
              <NumInput
                id="vehicleYear"
                label="Vehicle Year"
                value={vehicleYear}
                onChange={(v) =>
                  setVehicleYear(Math.max(1980, Math.min(2030, Math.round(v))))
                }
                min="1980"
                max="2030"
                step="1"
              />
            </div>

            {/* 4. Annual Mileage */}
            <NumInput
              id="annualMileage"
              label="Annual Mileage"
              value={annualMileage}
              onChange={(v) => setAnnualMileage(Math.max(0, v))}
              min="0"
              step="1000"
              suffix="mi"
            />

            {/* 5. Coverage Level */}
            <div>
              <Label htmlFor="coverageLevel">Coverage Level</Label>
              <select
                id="coverageLevel"
                value={coverageLevel}
                onChange={(e) => setCoverageLevel(e.target.value)}
                className={selectClass}
              >
                <option value="minimum">State Minimum (Liability Only)</option>
                <option value="standard">
                  Standard (50/100/50 + Full Coverage)
                </option>
                <option value="premium">
                  Premium (100/300/100 + Full Coverage)
                </option>
              </select>
            </div>

            {/* 6. Deductible */}
            {coverageLevel !== "minimum" && (
              <div>
                <Label htmlFor="deductible">Collision &amp; Comp Deductible</Label>
                <select
                  id="deductible"
                  value={deductible}
                  onChange={(e) => setDeductible(Number(e.target.value))}
                  className={selectClass}
                >
                  <option value={250}>{fmt(250, 0)} Deductible</option>
                  <option value={500}>{fmt(500, 0)} Deductible</option>
                  <option value={1000}>{fmt(1000, 0)} Deductible</option>
                  <option value={2000}>{fmt(2000, 0)} Deductible</option>
                </select>
              </div>
            )}

            {/* 7. Driving Record */}
            <div className="grid grid-cols-2 gap-3">
              <NumInput
                id="accidents"
                label="Accidents (3 yrs)"
                value={accidents}
                onChange={(v) =>
                  setAccidents(Math.max(0, Math.min(10, Math.round(v))))
                }
                min="0"
                max="10"
                step="1"
              />
              <NumInput
                id="violations"
                label="Violations (3 yrs)"
                value={violations}
                onChange={(v) =>
                  setViolations(Math.max(0, Math.min(10, Math.round(v))))
                }
                min="0"
                max="10"
                step="1"
              />
            </div>

            {/* Risk & Discount Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.discounts > 0
                      ? "fa-badge-percent text-emerald-500"
                      : result.incidentFactor > 1
                        ? "fa-triangle-exclamation text-rose-500"
                        : "fa-shield-halved text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {result.discounts > 0
                    ? "Safe Driver Discount:"
                    : result.incidentFactor > 1
                      ? "Record Surcharge:"
                      : "Rating Profile:"}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.discounts > 0
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : result.incidentFactor > 1
                      ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                      : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {result.discounts > 0
                  ? `-${fmt(result.discounts, 0)}/yr (${result.discountPct.toFixed(0)}%)`
                  : result.incidentFactor > 1
                    ? `+${((result.incidentFactor - 1) * 100).toFixed(0)}% Rate`
                    : "Standard Tier"}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Monthly Premium + Coverage Donut */}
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
                      Estimated Monthly Premium
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(result.monthly)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /mo
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        result.discounts > 0
                          ? "fa-bolt text-amber-300"
                          : "fa-shield-check text-emerald-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {result.discounts > 0
                      ? `-${fmt(result.discounts, 0)}/yr Discount Applied`
                      : `${coverageTitle} Policy`}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Annual Total
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.annual)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      6-Month Policy
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.annual / 2)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Daily Cost
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.annual / 365)}/day
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                liability={result.breakdown.liability}
                collision={result.breakdown.collision}
                comprehensive={result.breakdown.comprehensive}
                uninsured={result.breakdown.uninsured}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Annual Premium"
                value={fmt(result.annual, 0)}
                sub={`${coverageTitle} tier`}
                accent
              />
              <StatPill
                label="6-Month Term"
                value={fmt(result.annual / 2, 0)}
                sub="Semi-annual estimate"
              />
              <StatPill
                label="Safe Driver Savings"
                value={fmt(result.discounts, 0)}
                sub={
                  result.discountPct > 0
                    ? `${result.discountPct.toFixed(0)}% discount active`
                    : "Keep clean record"
                }
              />
              <StatPill
                label="Per 1,000 Miles"
                value={
                  annualMileage > 0
                    ? fmt((result.annual / annualMileage) * 1000, 0)
                    : "—"
                }
                sub={`At ${annualMileage.toLocaleString()} mi/yr`}
              />
            </div>

            {/* Coverage Breakdown & Rate Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Annual Coverage Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Liability Coverage (BI/PD)
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(result.breakdown.liability)}
                      </span>
                    </div>
                    {result.breakdown.collision > 0 && (
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Collision Coverage
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.breakdown.collision)}
                        </span>
                      </div>
                    )}
                    {result.breakdown.comprehensive > 0 && (
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Comprehensive Coverage
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.breakdown.comprehensive)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Uninsured Motorist
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(result.breakdown.uninsured)}
                      </span>
                    </div>
                    {result.discounts > 0 && (
                      <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                        <span>Safe Driver Discount</span>
                        <span className="font-semibold tabular-nums">
                          - {fmt(result.discounts)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Annual Premium</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.annual)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Premium & Savings Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      For a{" "}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {driverAge}-year-old
                      </span>{" "}
                      driver in a{" "}
                      <span className="font-semibold text-slate-900 dark:text-white capitalize">
                        {vehicleYear} {vehicleType}
                      </span>{" "}
                      with{" "}
                      <span className="font-semibold text-slate-900 dark:text-white capitalize">
                        {creditScore}
                      </span>{" "}
                      credit, {coverageTitle.toLowerCase()} coverage averages{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(result.monthly)}/mo
                      </span>
                      .
                    </p>
                  </div>

                  {result.deductibleUpgradeSavings > 1 && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Deductible Savings Tip:</strong> Raising your
                        deductible from {fmt(deductible, 0)} to {fmt(1000, 0)}{" "}
                        could lower your annual bill by roughly{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(result.deductibleUpgradeSavings)}/yr
                        </span>
                        .
                      </p>
                    </div>
                  )}

                  {result.incidentFactor > 1 && (
                    <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                      <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                        <strong>Incident Surcharge Active:</strong> Recent
                        accidents or violations add an estimated{" "}
                        <span className="font-bold">
                          +{((result.incidentFactor - 1) * 100).toFixed(0)}%
                        </span>{" "}
                        to your rate. Maintaining a clean record for 3–5 years
                        typically restores safe-driver pricing.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Coverage Tier Comparison Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Coverage Tier Comparison"
                badge="Same driver & vehicle"
                color="indigo"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[540px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "Coverage Tier", align: "text-left" },
                        { label: "Protection Scope", align: "text-left" },
                        { label: "Monthly", align: "text-right" },
                        { label: "6-Month", align: "text-right" },
                        { label: "Annual", align: "text-right" },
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
                    {result.tierComparison.map((tier) => {
                      const isSelected = tier.key === coverageLevel;
                      return (
                        <tr
                          key={tier.key}
                          className={`transition-colors ${
                            isSelected
                              ? "bg-indigo-50/75 dark:bg-indigo-950/35"
                              : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20"
                          }`}
                        >
                          <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-semibold whitespace-nowrap text-xs">
                            {tier.name}
                            {isSelected && (
                              <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                                Selected
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                            {tier.detail}
                          </td>
                          <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(tier.monthly)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                            {fmt(tier.sixMonth, 0)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-800 dark:text-slate-100 font-bold whitespace-nowrap tabular-nums text-xs">
                            {fmt(tier.annual, 0)}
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
                For educational estimates only, based on national US actuarial
                averages. Actual quotes vary by insurer, zip code, vehicle trim,
                and state regulations (CA, HI, MA, and MI restrict credit-based
                insurance scoring).
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="auto-insurance-calculator"
        calculatorName="Auto Insurance Calculator"
        inputData={{
          driverAge,
          drivingExperience,
          creditScore,
          vehicleYear,
          vehicleType,
          annualMileage,
          coverageLevel,
          deductible,
          accidents,
          violations,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
