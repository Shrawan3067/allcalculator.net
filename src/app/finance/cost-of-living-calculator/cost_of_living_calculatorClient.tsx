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
  currentSalary: number;
  equivalentSalary: number;
}

function PremiumDonut({ currentSalary, equivalentSalary }: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const diff = equivalentSalary - currentSalary;
  const maxVal = Math.max(currentSalary, equivalentSalary);
  if (maxVal <= 0) return null;

  const baseAmt = Math.min(currentSalary, equivalentSalary);
  const deltaAmt = Math.abs(diff);
  const total = baseAmt + deltaAmt;
  if (total <= 0) return null;

  const p1 = (baseAmt / total) * 100;
  const p2 = (deltaAmt / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = p1 > 0 && p2 > 0 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap);

  const isHigher = diff >= 0;
  const secondColor = isHigher ? "#f59e0b" : "#10b981";
  const secondBarClass = isHigher ? "bg-amber-400" : "bg-emerald-500";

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
              stroke={secondColor}
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, d2 - gap)} ${circ - Math.max(0, d2 - gap)}`}
              strokeDashoffset={off2}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Target Salary
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(equivalentSalary)}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: isHigher ? "Current Salary Base" : "Target Salary Needed",
            val: baseAmt,
            pct: p1,
          },
          {
            color: secondBarClass,
            label: isHigher
              ? "Additional Cost Adjustment"
              : "Cost-of-Living Savings",
            val: deltaAmt,
            pct: p2,
          },
        ]
          .filter((x) => x.val > 0)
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

// ─── City Data ────────────────────────────────────────────────────────────────

const CITIES = [
  { name: "National Average", index: 100.0 },
  { name: "New York, NY (Manhattan)", index: 222.0 },
  { name: "San Francisco, CA", index: 169.3 },
  { name: "Honolulu, HI", index: 179.2 },
  { name: "Boston, MA", index: 148.4 },
  { name: "Washington, DC", index: 148.1 },
  { name: "Los Angeles, CA", index: 148.0 },
  { name: "Seattle, WA", index: 144.3 },
  { name: "San Diego, CA", index: 136.2 },
  { name: "Miami, FL", index: 118.9 },
  { name: "Chicago, IL", index: 117.3 },
  { name: "Portland, OR", index: 114.2 },
  { name: "Denver, CO", index: 110.8 },
  { name: "Philadelphia, PA", index: 104.5 },
  { name: "Phoenix, AZ", index: 104.3 },
  { name: "Dallas, TX", index: 102.6 },
  { name: "Las Vegas, NV", index: 102.1 },
  { name: "Atlanta, GA", index: 101.6 },
  { name: "Austin, TX", index: 100.3 },
  { name: "Orlando, FL", index: 99.4 },
  { name: "Charlotte, NC", index: 97.6 },
  { name: "Houston, TX", index: 95.8 },
  { name: "Tampa, FL", index: 95.6 },
  { name: "Kansas City, MO", index: 93.3 },
  { name: "San Antonio, TX", index: 91.5 },
  { name: "Columbus, OH", index: 91.3 },
  { name: "Indianapolis, IN", index: 89.2 },
  { name: "Cincinnati, OH", index: 87.5 },
  { name: "St. Louis, MO", index: 87.1 },
  { name: "Memphis, TN", index: 85.0 },
  { name: "Oklahoma City, OK", index: 84.1 },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function CostOfLivingCalculator() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [currentSalary, setCurrentSalary] = useState(75000);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [targetCityIndex, setTargetCityIndex] = useState(1);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.currentSalary === "number")
          setCurrentSalary(data.currentSalary);
        if (
          typeof data.currentCityIndex === "number" &&
          data.currentCityIndex >= 0 &&
          data.currentCityIndex < CITIES.length
        )
          setCurrentCityIndex(data.currentCityIndex);
        if (
          typeof data.targetCityIndex === "number" &&
          data.targetCityIndex >= 0 &&
          data.targetCityIndex < CITIES.length
        )
          setTargetCityIndex(data.targetCityIndex);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const calculations = useMemo(() => {
    const safeSalary = Math.max(0, currentSalary);
    const currentCity = CITIES[currentCityIndex] ?? CITIES[0];
    const targetCity = CITIES[targetCityIndex] ?? CITIES[1];

    const costOfLivingRatio = targetCity.index / currentCity.index;
    const equivalentSalary = safeSalary * costOfLivingRatio;
    const salaryDifference = equivalentSalary - safeSalary;
    const percentageDifference =
      ((targetCity.index - currentCity.index) / currentCity.index) * 100;
    const purchasingPowerIfUnchanged = safeSalary / costOfLivingRatio;

    const cityComparisons = CITIES.map((city, index) => {
      const ratio = city.index / currentCity.index;
      const pctDiff = ((city.index - currentCity.index) / currentCity.index) * 100;
      return {
        index,
        name: city.name,
        colIndex: city.index,
        ratio,
        pctDiff,
        equivSalary: safeSalary * ratio,
      };
    });

    return {
      currentCity: currentCity.name,
      targetCity: targetCity.name,
      currentCityIndex: currentCity.index,
      targetCityIndex: targetCity.index,
      costOfLivingRatio,
      equivalentSalary,
      salaryDifference,
      percentageDifference,
      purchasingPowerIfUnchanged,
      cityComparisons,
    };
  }, [currentSalary, currentCityIndex, targetCityIndex]);

  const swapCities = () => {
    setCurrentCityIndex(targetCityIndex);
    setTargetCityIndex(currentCityIndex);
  };

  const formatSigned = (val: number, decimals = 2) =>
    val < 0 ? `-${fmt(Math.abs(val), decimals)}` : `+${fmt(val, decimals)}`;

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Relocation Parameters ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-city" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Relocation Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compare salary &amp; living costs between cities
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Current Salary */}
            <NumInput
              id="currentSalary"
              label="Current Annual Salary"
              value={currentSalary}
              onChange={(v) => setCurrentSalary(Math.max(0, v))}
              prefix={symbol}
              min="0"
              step="1000"
            />

            {/* 2. Current City */}
            <div>
              <Label htmlFor="currentCity">Current City</Label>
              <select
                id="currentCity"
                value={currentCityIndex}
                onChange={(e) => setCurrentCityIndex(Number(e.target.value))}
                className="w-full h-10.5 px-3.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 cursor-pointer"
              >
                {CITIES.map((city, index) => (
                  <option key={city.name} value={index}>
                    {city.name} (Index {city.index})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={swapCities}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors cursor-pointer"
              >
                <i
                  className="fas fa-arrow-right-arrow-left text-[11px]"
                  aria-hidden="true"
                />
                Swap Cities
              </button>
            </div>

            {/* 3. Target City */}
            <div>
              <Label htmlFor="targetCity">Target City</Label>
              <select
                id="targetCity"
                value={targetCityIndex}
                onChange={(e) => setTargetCityIndex(Number(e.target.value))}
                className="w-full h-10.5 px-3.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 cursor-pointer"
              >
                {CITIES.map((city, index) => (
                  <option key={city.name} value={index}>
                    {city.name} (Index {city.index})
                  </option>
                ))}
              </select>
            </div>

            {/* Cost Ratio Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    calculations.percentageDifference > 0
                      ? "fa-arrow-trend-up text-rose-500"
                      : calculations.percentageDifference < 0
                        ? "fa-arrow-trend-down text-emerald-500"
                        : "fa-equals text-indigo-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Cost Index Ratio:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  calculations.percentageDifference > 0
                    ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                    : calculations.percentageDifference < 0
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                      : "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300"
                }`}
              >
                {calculations.costOfLivingRatio.toFixed(2)}x (
                {calculations.percentageDifference >= 0 ? "+" : ""}
                {calculations.percentageDifference.toFixed(1)}%)
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Equivalent Salary + Comparison Donut */}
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
                      Equivalent Salary in {calculations.targetCity}
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {fmt(calculations.equivalentSalary)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /yr
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        calculations.percentageDifference > 0
                          ? "fa-arrow-up text-amber-300"
                          : "fa-arrow-down text-emerald-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {calculations.percentageDifference > 0
                      ? `+${calculations.percentageDifference.toFixed(1)}% Higher Cost`
                      : calculations.percentageDifference < 0
                        ? `${Math.abs(calculations.percentageDifference).toFixed(1)}% Lower Cost`
                        : "Equal Cost Index"}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Current Salary
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(Math.max(0, currentSalary))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Annual Difference
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {formatSigned(calculations.salaryDifference)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Monthly Equivalent
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(calculations.equivalentSalary / 12)}/mo
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                currentSalary={Math.max(0, currentSalary)}
                equivalentSalary={calculations.equivalentSalary}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Target Salary"
                value={fmt(calculations.equivalentSalary, 0)}
                sub={`${calculations.costOfLivingRatio.toFixed(2)}x multiplier`}
                accent
              />
              <StatPill
                label="Annual Change"
                value={formatSigned(calculations.salaryDifference, 0)}
                sub={`${calculations.percentageDifference >= 0 ? "+" : ""}${calculations.percentageDifference.toFixed(1)}% cost diff`}
              />
              <StatPill
                label="Monthly Change"
                value={formatSigned(calculations.salaryDifference / 12, 0)}
                sub="Monthly budget delta"
              />
              <StatPill
                label="Unchanged Buying Power"
                value={fmt(calculations.purchasingPowerIfUnchanged, 0)}
                sub={`If staying at ${fmt(currentSalary, 0)}`}
              />
            </div>

            {/* Summary & Relocation Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="City Index Summary"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        {calculations.currentCity} Index
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {calculations.currentCityIndex.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        {calculations.targetCity} Index
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {calculations.targetCityIndex.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Cost of Living Multiplier
                      </span>
                      <span className="font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                        {calculations.costOfLivingRatio.toFixed(3)}x
                      </span>
                    </div>
                    <div
                      className={`flex justify-between py-2.5 text-sm ${
                        calculations.salaryDifference > 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      <span>Annual Salary Adjustment</span>
                      <span className="font-semibold tabular-nums">
                        {formatSigned(calculations.salaryDifference)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Equivalent Target Salary</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(calculations.equivalentSalary)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Relocation Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Earning{" "}
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {fmt(Math.max(0, currentSalary))}
                      </span>{" "}
                      in {calculations.currentCity} matches{" "}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {fmt(calculations.equivalentSalary)}
                      </span>{" "}
                      in {calculations.targetCity}. Keeping an unchanged salary
                      feels like{" "}
                      <span className="font-semibold tabular-nums">
                        {fmt(calculations.purchasingPowerIfUnchanged)}
                      </span>{" "}
                      in today&apos;s purchasing power.
                    </p>
                  </div>

                  {calculations.percentageDifference > 0 && (
                    <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                      <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                        <strong>Higher Living Costs:</strong>{" "}
                        {calculations.targetCity} is{" "}
                        <span className="font-bold tabular-nums">
                          {calculations.percentageDifference.toFixed(1)}%
                        </span>{" "}
                        more expensive overall — consider negotiating{" "}
                        <span className="font-bold tabular-nums">
                          +{fmt(calculations.salaryDifference)}
                        </span>{" "}
                        more in compensation before relocating.
                      </p>
                    </div>
                  )}

                  {calculations.percentageDifference < 0 && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Lower Living Costs:</strong>{" "}
                        {calculations.targetCity} is{" "}
                        <span className="font-bold tabular-nums">
                          {Math.abs(calculations.percentageDifference).toFixed(
                            1,
                          )}
                          %
                        </span>{" "}
                        less expensive — you can maintain the same standard of
                        living on{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(Math.abs(calculations.salaryDifference))}
                        </span>{" "}
                        less per year.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* City Index Comparison Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Metro Cost of Living Benchmarks"
                badge={`${CITIES.length} markets`}
                color="indigo"
              />
              <div className="overflow-x-auto max-h-[420px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[560px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "Market", align: "text-left" },
                        { label: "Index (US=100)", align: "text-right" },
                        { label: "vs. Current City", align: "text-right" },
                        { label: "Equivalent Salary", align: "text-right" },
                      ].map((h) => (
                        <th
                          key={h.label}
                          className={`sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-4 py-3 ${h.align} font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700`}
                        >
                          {h.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {calculations.cityComparisons.map((row) => {
                      const isCurrent = row.index === currentCityIndex;
                      const isTarget = row.index === targetCityIndex;
                      return (
                        <tr
                          key={row.name}
                          className={`transition-colors ${
                            isTarget
                              ? "bg-indigo-50/75 dark:bg-indigo-950/35"
                              : isCurrent
                                ? "bg-emerald-50/60 dark:bg-emerald-950/25"
                                : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20"
                          }`}
                        >
                          <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-medium whitespace-nowrap text-xs">
                            {row.name}
                            {isCurrent && (
                              <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                Current
                              </span>
                            )}
                            {isTarget && (
                              <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                                Target
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                            {row.colIndex.toFixed(1)}
                          </td>
                          <td
                            className={`px-4 py-2.5 text-right font-semibold whitespace-nowrap tabular-nums text-xs ${
                              row.pctDiff > 0
                                ? "text-rose-600 dark:text-rose-400"
                                : row.pctDiff < 0
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {row.pctDiff > 0 ? "+" : ""}
                            {row.pctDiff.toFixed(1)}%
                          </td>
                          <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.equivSalary, 0)}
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
                Cost-of-living indices represent composite metro benchmarks
                (US average = 100) and exclude state/local income tax differences
                or specific neighborhood housing costs.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="cost-of-living-calculator"
        calculatorName="Cost Of Living Calculator"
        inputData={{ currentSalary, currentCityIndex, targetCityIndex }}
        resultData={calculations || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
