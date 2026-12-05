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
        className={`text-base sm:text-lg font-bold tabular-nums tracking-tight truncate ${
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
  totalCashBack,
}: {
  segments: DonutSegment[];
  totalCashBack: number;
}) {
  const { fmt, fmtShort } = useCurrency();
  const active = segments.filter((s) => s.val > 0);
  if (totalCashBack <= 0 || active.length === 0) return null;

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
    const pct = (seg.val / totalCashBack) * 100;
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
            Monthly Cash
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {fmtShort(totalCashBack)}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 flex-1 min-w-0 w-full">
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
                {fmt(val)}/mo{" "}
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  ({pct.toFixed(0)}%)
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

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function CashBackCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [groceries, setGroceries] = useState(600);
  const [gas, setGas] = useState(250);
  const [dining, setDining] = useState(400);
  const [travel, setTravel] = useState(150);
  const [onlineShopping, setOnlineShopping] = useState(300);
  const [other, setOther] = useState(500);

  const [groceriesRate, setGroceriesRate] = useState(3);
  const [gasRate, setGasRate] = useState(2);
  const [diningRate, setDiningRate] = useState(4);
  const [travelRate, setTravelRate] = useState(5);
  const [onlineRate, setOnlineRate] = useState(1.5);
  const [otherRate, setOtherRate] = useState(1);
  const [annualFee, setAnnualFee] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.groceries !== undefined) setGroceries(data.groceries);
            if (data.gas !== undefined) setGas(data.gas);
            if (data.dining !== undefined) setDining(data.dining);
            if (data.travel !== undefined) setTravel(data.travel);
            if (data.onlineShopping !== undefined)
              setOnlineShopping(data.onlineShopping);
            if (data.other !== undefined) setOther(data.other);
            if (data.groceriesRate !== undefined)
              setGroceriesRate(data.groceriesRate);
            if (data.gasRate !== undefined) setGasRate(data.gasRate);
            if (data.diningRate !== undefined) setDiningRate(data.diningRate);
            if (data.travelRate !== undefined) setTravelRate(data.travelRate);
            if (data.onlineRate !== undefined) setOnlineRate(data.onlineRate);
            if (data.otherRate !== undefined) setOtherRate(data.otherRate);
            if (data.annualFee !== undefined) setAnnualFee(data.annualFee);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL query params
        }
      }
    }
  }, []);

  const result = useMemo(() => {
    const rawItems = [
      {
        category: "Groceries",
        spending: Math.max(0, groceries),
        rate: Math.max(0, groceriesRate),
        stroke: "#6366f1",
        barClass: "bg-indigo-500",
      },
      {
        category: "Dining & Takeout",
        spending: Math.max(0, dining),
        rate: Math.max(0, diningRate),
        stroke: "#10b981",
        barClass: "bg-emerald-500",
      },
      {
        category: "Gas / EV",
        spending: Math.max(0, gas),
        rate: Math.max(0, gasRate),
        stroke: "#f59e0b",
        barClass: "bg-amber-400",
      },
      {
        category: "Travel & Transit",
        spending: Math.max(0, travel),
        rate: Math.max(0, travelRate),
        stroke: "#3b82f6",
        barClass: "bg-blue-500",
      },
      {
        category: "Online Shopping",
        spending: Math.max(0, onlineShopping),
        rate: Math.max(0, onlineRate),
        stroke: "#8b5cf6",
        barClass: "bg-violet-500",
      },
      {
        category: "Other Spending",
        spending: Math.max(0, other),
        rate: Math.max(0, otherRate),
        stroke: "#64748b",
        barClass: "bg-slate-500",
      },
    ];

    const totalSpending = rawItems.reduce((s, item) => s + item.spending, 0);
    const items = rawItems.map((item) => ({
      ...item,
      cashBack: (item.spending * item.rate) / 100,
    }));
    const totalCashBack = items.reduce((s, item) => s + item.cashBack, 0);

    const breakdown = items.map((item) => ({
      ...item,
      sharePct: totalCashBack > 0 ? (item.cashBack / totalCashBack) * 100 : 0,
    }));

    const safeFee = Math.max(0, annualFee);
    const grossAnnualCashBack = totalCashBack * 12;
    const netAnnualCashBack = grossAnnualCashBack - safeFee;
    const effectiveRate =
      totalSpending > 0 ? (totalCashBack / totalSpending) * 100 : 0;
    const netEffectiveRate =
      totalSpending > 0 ? (netAnnualCashBack / (totalSpending * 12)) * 100 : 0;

    const topCategory = breakdown.reduce(
      (best, cur) => (cur.cashBack > best.cashBack ? cur : best),
      breakdown[0],
    );
    const flatTwoPctAnnual = totalSpending * 12 * 0.02;
    const vsFlatTwoPct = netAnnualCashBack - flatTwoPctAnnual;

    return {
      totalSpending,
      totalCashBack,
      grossAnnualCashBack,
      safeFee,
      netAnnualCashBack,
      effectiveRate,
      netEffectiveRate,
      topCategory,
      flatTwoPctAnnual,
      vsFlatTwoPct,
      breakdown,
    };
  }, [
    groceries,
    gas,
    dining,
    travel,
    onlineShopping,
    other,
    groceriesRate,
    gasRate,
    diningRate,
    travelRate,
    onlineRate,
    otherRate,
    annualFee,
  ]);

  const categoryRows = [
    {
      id: "groceries",
      label: "Groceries",
      spend: groceries,
      setSpend: setGroceries,
      rate: groceriesRate,
      setRate: setGroceriesRate,
      spendStep: 50,
    },
    {
      id: "gas",
      label: "Gas / EV Charging",
      spend: gas,
      setSpend: setGas,
      rate: gasRate,
      setRate: setGasRate,
      spendStep: 25,
    },
    {
      id: "dining",
      label: "Dining & Takeout",
      spend: dining,
      setSpend: setDining,
      rate: diningRate,
      setRate: setDiningRate,
      spendStep: 25,
    },
    {
      id: "travel",
      label: "Travel & Transit",
      spend: travel,
      setSpend: setTravel,
      rate: travelRate,
      setRate: setTravelRate,
      spendStep: 50,
    },
    {
      id: "online",
      label: "Online Shopping",
      spend: onlineShopping,
      setSpend: setOnlineShopping,
      rate: onlineRate,
      setRate: setOnlineRate,
      spendStep: 25,
    },
    {
      id: "other",
      label: "Other Spending",
      spend: other,
      setSpend: setOther,
      rate: otherRate,
      setRate: setOtherRate,
      spendStep: 50,
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Single Parent Container for All Inputs ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-money-bill-wave" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Rewards Parameters
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter monthly category spend and reward rates
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_92px] gap-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Monthly Spend</span>
              <span>Rate</span>
            </div>

            <div className="space-y-3">
              {categoryRows.map((cat) => (
                <div
                  key={cat.id}
                  className="grid grid-cols-[1fr_92px] gap-2.5 items-end"
                >
                  <NumInput
                    id={`${cat.id}-spend`}
                    label={cat.label}
                    value={cat.spend}
                    onChange={(v) => cat.setSpend(Math.max(0, v))}
                    prefix={symbol}
                    min="0"
                    step={String(cat.spendStep)}
                  />
                  <div>
                    <Label htmlFor={`${cat.id}-rate`}>Rate</Label>
                    <div className="relative group">
                      <input
                        id={`${cat.id}-rate`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={100}
                        step={0.5}
                        value={isNaN(cat.rate) ? "" : cat.rate}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          cat.setRate(isNaN(v) ? 0 : Math.max(0, v));
                        }}
                        className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm font-semibold text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 pl-3 pr-7 tabular-nums"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-xs font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                        %
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <NumInput
                id="annualFee"
                label="Annual Card Fee (Optional)"
                value={annualFee}
                onChange={(v) => setAnnualFee(Math.max(0, v))}
                prefix={symbol}
                min="0"
                step="25"
              />
            </div>

            {/* Effective Rate Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className="fas fa-percent text-emerald-500 text-xs"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Blended Earn Rate:
                </span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 tabular-nums">
                {result.netEffectiveRate.toFixed(2)}% Net
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Annual Cash Back + Category Donut */}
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
                      Net Annual Cash Back Earned
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {result.netAnnualCashBack < 0 ? "-" : ""}
                      {fmt(Math.abs(result.netAnnualCashBack))}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /yr
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i className="fas fa-bolt text-amber-300 text-[11px]" />
                    {result.effectiveRate.toFixed(2)}% reward rate
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Monthly Reward
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalCashBack)}/mo
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Monthly Spend
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalSpending, 0)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Annual Spend
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalSpending * 12, 0)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                segments={result.breakdown.map((b) => ({
                  label: b.category,
                  val: b.cashBack,
                  stroke: b.stroke,
                  barClass: b.barClass,
                }))}
                totalCashBack={result.totalCashBack}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Net Annual Rewards"
                value={
                  (result.netAnnualCashBack < 0 ? "-" : "") +
                  fmt(Math.abs(result.netAnnualCashBack), 0)
                }
                accent
              />
              <StatPill
                label="Monthly Rewards"
                value={fmt(result.totalCashBack)}
              />
              <StatPill
                label="Effective Rate"
                value={`${result.effectiveRate.toFixed(2)}%`}
              />
              <StatPill
                label="Top Category"
                value={
                  result.topCategory?.cashBack > 0
                    ? result.topCategory.category
                    : "—"
                }
              />
            </div>

            {/* Summary & Category Table */}
            <div className="w-full min-w-0 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SectionCard>
                  <SectionHead
                    iconClass="fa-receipt"
                    title="Rewards Breakdown"
                    color="indigo"
                  />
                  <div className="p-5">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Annual Card Spend
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.totalSpending * 12, 0)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                        <span>Gross Annual Cash Back</span>
                        <span className="font-semibold tabular-nums">
                          + {fmt(result.grossAnnualCashBack)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm text-rose-600 dark:text-rose-400">
                        <span>Annual Card Fee</span>
                        <span className="font-semibold tabular-nums">
                          - {fmt(result.safeFee)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Flat 2% Card Benchmark
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {fmt(result.flatTwoPctAnnual)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                      <span>Net Annual Cash Back</span>
                      <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                        {result.netAnnualCashBack < 0 ? "-" : ""}
                        {fmt(Math.abs(result.netAnnualCashBack))}
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard>
                  <SectionHead
                    iconClass="fa-lightbulb"
                    title="Optimization Insights"
                    color="amber"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Spending{" "}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fmt(result.totalSpending, 0)}/mo
                        </span>{" "}
                        earns{" "}
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                          {fmt(result.totalCashBack)}/mo
                        </span>{" "}
                        gross ({result.effectiveRate.toFixed(2)}% blended), led
                        by{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {result.topCategory.category}
                        </span>
                        .
                      </p>
                    </div>

                    {result.vsFlatTwoPct >= 0 ? (
                      <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                        <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                          Your category rates beat a flat 2% cash back card by{" "}
                          <span className="font-bold tabular-nums">
                            {fmt(result.vsFlatTwoPct)}/yr
                          </span>{" "}
                          after fees.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-amber-50/90 dark:bg-amber-950/30 rounded-xl p-3.5 border border-amber-200/70 dark:border-amber-900/40">
                        <p className="text-xs text-amber-800 dark:text-amber-300 font-medium leading-relaxed">
                          <strong>Card Benchmark:</strong> A flat 2% no-fee cash
                          back card would earn{" "}
                          <strong className="tabular-nums">
                            {fmt(Math.abs(result.vsFlatTwoPct))} more per year
                          </strong>{" "}
                          on this spending mix.
                        </p>
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>

              {/* Category Earnings Table */}
              <SectionCard>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
                      <i className="fas fa-table-list" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Category Rewards Breakdown
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Monthly and annual cash back earned by category
                      </p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto min-w-0 w-full [-webkit-overflow-scrolling:touch]">
                  <table className="w-full border-collapse min-w-[580px] text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800">
                        {[
                          { label: "Category", align: "text-left" },
                          { label: "Monthly Spend", align: "text-right" },
                          { label: "Rate", align: "text-right" },
                          { label: "Monthly Earned", align: "text-right" },
                          { label: "Annual Earned", align: "text-right" },
                          { label: "Reward Share", align: "text-right" },
                        ].map((h) => (
                          <th
                            key={h.label}
                            className={`bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-3.5 py-3 ${h.align} font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700`}
                          >
                            {h.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {result.breakdown.map((row) => (
                        <tr
                          key={row.category}
                          className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                        >
                          <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${row.barClass}`}
                              />
                              {row.category}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.spending)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {row.rate.toFixed(1)}%
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.cashBack)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-800 dark:text-slate-100 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.cashBack * 12)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums text-xs">
                            {row.sharePct.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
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
                Calculations assume balances are paid in full monthly without
                revolving interest charges. Many cards cap elevated bonus rates
                by quarterly or annual spend limits.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <CalculatorActions
          calculatorId="cash-back-calculator"
          calculatorName="Cash Back Calculator"
          inputData={{
            groceries,
            gas,
            dining,
            travel,
            onlineShopping,
            other,
            groceriesRate,
            gasRate,
            diningRate,
            travelRate,
            onlineRate,
            otherRate,
            annualFee,
          }}
          resultData={result || {}}
          resultRef={resultRef}
        />
      </div>
    </div>
  );
}
