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
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
}

function PremiumDonut({
  totalAssets,
  totalLiabilities,
  netWorth,
}: PremiumDonutProps) {
  const { fmt, fmtShort } = useCurrency();
  const total = totalAssets + totalLiabilities;
  if (total <= 0) return null;

  const p1 = (totalAssets / total) * 100;
  const p2 = (totalLiabilities / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = p1 > 0 && p2 > 0 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap);

  const formattedCenter =
    netWorth < 0 ? `-${fmtShort(Math.abs(netWorth))}` : fmtShort(netWorth);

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
            Net Worth
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formattedCenter}
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: "Total Assets",
            val: totalAssets,
            pct: p1,
          },
          {
            color: "bg-amber-400",
            label: "Total Liabilities",
            val: totalLiabilities,
            pct: p2,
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

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function NetWorthCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [cash, setCash] = useState(15000);
  const [investments, setInvestments] = useState(50000);
  const [realEstate, setRealEstate] = useState(300000);
  const [vehicles, setVehicles] = useState(25000);
  const [otherAssets, setOtherAssets] = useState(10000);
  const [mortgage, setMortgage] = useState(200000);
  const [loans, setLoans] = useState(15000);
  const [creditCards, setCreditCards] = useState(5000);
  const [otherLiabilities, setOtherLiabilities] = useState(3000);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (typeof data.cash === "number") setCash(data.cash);
        if (typeof data.investments === "number")
          setInvestments(data.investments);
        if (typeof data.realEstate === "number") setRealEstate(data.realEstate);
        if (typeof data.vehicles === "number") setVehicles(data.vehicles);
        if (typeof data.otherAssets === "number")
          setOtherAssets(data.otherAssets);
        if (typeof data.mortgage === "number") setMortgage(data.mortgage);
        if (typeof data.loans === "number") setLoans(data.loans);
        if (typeof data.creditCards === "number")
          setCreditCards(data.creditCards);
        if (typeof data.otherLiabilities === "number")
          setOtherLiabilities(data.otherLiabilities);
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore malformed shared query payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const safeCash = Math.max(0, cash);
    const safeInvestments = Math.max(0, investments);
    const safeRealEstate = Math.max(0, realEstate);
    const safeVehicles = Math.max(0, vehicles);
    const safeOtherAssets = Math.max(0, otherAssets);

    const safeMortgage = Math.max(0, mortgage);
    const safeLoans = Math.max(0, loans);
    const safeCreditCards = Math.max(0, creditCards);
    const safeOtherLiab = Math.max(0, otherLiabilities);

    const assets = [
      { label: "Cash & Bank Accounts", val: safeCash },
      { label: "Investments & Retirement", val: safeInvestments },
      { label: "Real Estate", val: safeRealEstate },
      { label: "Vehicles", val: safeVehicles },
      { label: "Other Assets", val: safeOtherAssets },
    ];

    const liabilities = [
      { label: "Mortgage Balance", val: safeMortgage },
      { label: "Student & Auto Loans", val: safeLoans },
      { label: "Credit Card Balances", val: safeCreditCards },
      { label: "Other Liabilities", val: safeOtherLiab },
    ];

    const totalAssets = assets.reduce((sum, a) => sum + a.val, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.val, 0);
    const netWorth = totalAssets - totalLiabilities;
    const liquidAssets = safeCash + safeInvestments;
    const debtToAssetRatio =
      totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;
    const assetEquityPct =
      totalAssets > 0 ? Math.max(0, (netWorth / totalAssets) * 100) : 0;
    const homeEquity = safeRealEstate - safeMortgage;
    const largestAsset = [...assets].sort((a, b) => b.val - a.val)[0];

    return {
      assets,
      liabilities,
      totalAssets,
      totalLiabilities,
      netWorth,
      liquidAssets,
      debtToAssetRatio,
      assetEquityPct,
      homeEquity,
      largestAsset,
      safeCreditCards,
    };
  }, [
    cash,
    investments,
    realEstate,
    vehicles,
    otherAssets,
    mortgage,
    loans,
    creditCards,
    otherLiabilities,
  ]);

  const formatSigned = (val: number, decimals = 2) =>
    val < 0 ? `-${fmt(Math.abs(val), decimals)}` : fmt(val, decimals);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Assets & Liabilities Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-scale-balanced" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Balance Sheet Inputs
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter your assets and liabilities
                  </p>
                </div>
              </div>
            </div>

            {/* Assets Group */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Assets (What You Own)
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {fmt(result.totalAssets, 0)}
                </span>
              </div>
              <NumInput
                id="cash"
                label="Cash & Bank Accounts"
                value={cash}
                onChange={(v) => setCash(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="500"
              />
              <NumInput
                id="investments"
                label="Investments & Retirement"
                value={investments}
                onChange={(v) => setInvestments(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="1000"
              />
              <NumInput
                id="realEstate"
                label="Real Estate Value"
                value={realEstate}
                onChange={(v) => setRealEstate(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="5000"
              />
              <div className="grid grid-cols-2 gap-3">
                <NumInput
                  id="vehicles"
                  label="Vehicles"
                  value={vehicles}
                  onChange={(v) => setVehicles(Math.max(0, v))}
                  prefix={symbol}
                  min="0"
                  step="500"
                />
                <NumInput
                  id="otherAssets"
                  label="Other Assets"
                  value={otherAssets}
                  onChange={(v) => setOtherAssets(Math.max(0, v))}
                  prefix={symbol}
                  min="0"
                  step="500"
                />
              </div>
            </div>

            {/* Liabilities Group */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Liabilities (What You Owe)
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {fmt(result.totalLiabilities, 0)}
                </span>
              </div>
              <NumInput
                id="mortgage"
                label="Mortgage Balance"
                value={mortgage}
                onChange={(v) => setMortgage(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="1000"
              />
              <NumInput
                id="loans"
                label="Student & Auto Loans"
                value={loans}
                onChange={(v) => setLoans(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="500"
              />
              <div className="grid grid-cols-2 gap-3">
                <NumInput
                  id="creditCards"
                  label="Credit Cards"
                  value={creditCards}
                  onChange={(v) => setCreditCards(Math.max(0, v))}
                  prefix={symbol}
                  min="0"
                  step="250"
                />
                <NumInput
                  id="otherLiabilities"
                  label="Other Debt"
                  value={otherLiabilities}
                  onChange={(v) => setOtherLiabilities(Math.max(0, v))}
                  prefix={symbol}
                  min="0"
                  step="250"
                />
              </div>
            </div>

            {/* Net Equity Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.netWorth >= 0
                      ? "fa-arrow-trend-up text-emerald-500"
                      : "fa-arrow-trend-down text-rose-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Net Equity:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                  result.netWorth >= 0
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                }`}
              >
                {result.netWorth >= 0 ? "+" : ""}
                {formatSigned(result.netWorth, 0)}
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Net Worth + Donut */}
            <SectionCard className="border-indigo-500/20 dark:border-indigo-400/20">
              <div
                className={`relative overflow-hidden bg-gradient-to-br ${
                  result.netWorth >= 0
                    ? "from-indigo-600 via-indigo-600 to-blue-600 dark:from-indigo-950 dark:via-slate-900 dark:to-indigo-900/70"
                    : "from-rose-600 via-rose-600 to-amber-600 dark:from-rose-950 dark:via-slate-900 dark:to-rose-900/70"
                } p-4 sm:p-6 text-white`}
              >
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
                      Estimated Net Worth
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {formatSigned(result.netWorth)}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        result.netWorth >= 0
                          ? "fa-shield-check text-emerald-300"
                          : "fa-triangle-exclamation text-amber-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {result.debtToAssetRatio.toFixed(1)}% Debt-to-Asset Ratio
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Assets
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalAssets)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Liabilities
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalLiabilities)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Liquid Assets
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.liquidAssets)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                totalAssets={result.totalAssets}
                totalLiabilities={result.totalLiabilities}
                netWorth={result.netWorth}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Net Worth"
                value={formatSigned(result.netWorth, 0)}
                sub={`${result.assetEquityPct.toFixed(1)}% equity ratio`}
                accent
              />
              <StatPill
                label="Total Assets"
                value={fmt(result.totalAssets, 0)}
                sub="Combined holdings"
              />
              <StatPill
                label="Total Liabilities"
                value={fmt(result.totalLiabilities, 0)}
                sub={`${result.debtToAssetRatio.toFixed(1)}% of assets`}
              />
              <StatPill
                label="Home Equity"
                value={formatSigned(result.homeEquity, 0)}
                sub="Real estate minus mortgage"
              />
            </div>

            {/* Asset & Liability Breakdown Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-arrow-trend-up"
                  title="Asset Breakdown"
                  color="emerald"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {result.assets.map((asset) => {
                      const share =
                        result.totalAssets > 0
                          ? (asset.val / result.totalAssets) * 100
                          : 0;
                      return (
                        <div
                          key={asset.label}
                          className="flex justify-between items-center py-2.5 first:pt-0 text-sm"
                        >
                          <span className="text-slate-600 dark:text-slate-400">
                            {asset.label}{" "}
                            <span className="text-xs text-slate-400 tabular-nums">
                              ({share.toFixed(0)}%)
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {fmt(asset.val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Assets</span>
                    <span className="text-base tabular-nums text-emerald-600 dark:text-emerald-400">
                      {fmt(result.totalAssets)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-file-invoice-dollar"
                  title="Liability Breakdown"
                  color="amber"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {result.liabilities.map((liab) => {
                      const share =
                        result.totalLiabilities > 0
                          ? (liab.val / result.totalLiabilities) * 100
                          : 0;
                      return (
                        <div
                          key={liab.label}
                          className="flex justify-between items-center py-2.5 first:pt-0 text-sm"
                        >
                          <span className="text-slate-600 dark:text-slate-400">
                            {liab.label}{" "}
                            <span className="text-xs text-slate-400 tabular-nums">
                              ({share.toFixed(0)}%)
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {fmt(liab.val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Liabilities</span>
                    <span className="text-base tabular-nums text-rose-600 dark:text-rose-400">
                      {fmt(result.totalLiabilities)}
                    </span>
                  </div>
                </div>
              </SectionCard>
            </div>

            {/* Balance Sheet Insights */}
            <SectionCard>
              <SectionHead
                iconClass="fa-lightbulb"
                title="Balance Sheet Insights"
                color="indigo"
              />
              <div className="p-5 space-y-3.5">
                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Your largest asset category is{" "}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.largestAsset.label}
                    </span>{" "}
                    at{" "}
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {fmt(result.largestAsset.val)}
                    </span>
                    {result.totalAssets > 0 &&
                      ` (${((result.largestAsset.val / result.totalAssets) * 100).toFixed(1)}% of gross assets)`}
                    . Liquid cash and investments total{" "}
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                      {fmt(result.liquidAssets)}
                    </span>
                    .
                  </p>
                </div>

                {result.safeCreditCards > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                    <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
                      <strong>High-Interest Debt Opportunity:</strong> Paying off{" "}
                      <span className="font-bold tabular-nums">
                        {fmt(result.safeCreditCards)}
                      </span>{" "}
                      in revolving credit card debt increases your net worth
                      dollar-for-dollar while eliminating high compounding APR
                      charges.
                    </p>
                  </div>
                )}

                {result.netWorth < 0 && (
                  <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                    <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                      <strong>Negative Net Worth Notice:</strong> Total
                      liabilities exceed total assets by{" "}
                      <span className="font-bold tabular-nums">
                        {fmt(Math.abs(result.netWorth))}
                      </span>
                      . Prioritizing high-APR debt payoff and steady liquid
                      savings will shift your net worth positive over time.
                    </p>
                  </div>
                )}
              </div>
            </SectionCard>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Net worth represents a point-in-time snapshot of estimated
                fair-market asset values minus outstanding debt balances. Market
                fluctuations, home appraisals, and tax liabilities on retirement
                withdrawals are not factored in.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="net-worth-calculator"
        calculatorName="Net Worth Calculator"
        inputData={{
          cash,
          investments,
          realEstate,
          vehicles,
          otherAssets,
          mortgage,
          loans,
          creditCards,
          otherLiabilities,
        }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
