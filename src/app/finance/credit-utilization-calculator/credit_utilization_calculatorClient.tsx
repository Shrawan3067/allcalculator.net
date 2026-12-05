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
  id?: string;
  label?: string;
  value: number | "";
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
  const numVal = value === "" ? 0 : value;
  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}
      <div className="relative group">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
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
          value={value === "" || isNaN(numVal) ? "" : value}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            onChange(isNaN(v) ? 0 : v);
          }}
          className={`w-full h-10 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark] outline-none transition-all duration-200 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/25 focus:border-indigo-500 dark:focus:border-indigo-400 ${
            prefix ? "pl-7" : "pl-3"
          } ${suffix ? "pr-9" : "pr-3"}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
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
  usedBalance: number;
  availableCredit: number;
  totalLimit: number;
  utilizationPct: number;
}

function PremiumDonut({
  usedBalance,
  availableCredit,
  totalLimit,
  utilizationPct,
}: PremiumDonutProps) {
  const { fmt } = useCurrency();
  if (totalLimit <= 0) return null;

  const denom = Math.max(totalLimit, usedBalance);
  const p1 = (usedBalance / denom) * 100;
  const p2 = (availableCredit / denom) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = p1 > 0 && p2 > 0 ? 1.5 : 0;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap);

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
            Utilization
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {utilizationPct.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-indigo-500",
            label: "Used Balance",
            val: usedBalance,
            pct: p1,
          },
          {
            color: "bg-emerald-500",
            label: "Available Credit",
            val: availableCredit,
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
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Domain Helpers ───────────────────────────────────────────────────────────

type UtilizationStatus = "Excellent" | "Good" | "Fair" | "Poor" | "Very Poor";

function getStatus(pct: number): UtilizationStatus {
  if (pct <= 10) return "Excellent";
  if (pct <= 30) return "Good";
  if (pct <= 50) return "Fair";
  if (pct <= 75) return "Poor";
  return "Very Poor";
}

function getStatusBadgeClass(status: UtilizationStatus): string {
  switch (status) {
    case "Excellent":
      return "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300";
    case "Good":
      return "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300";
    case "Fair":
      return "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300";
    case "Poor":
      return "bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300";
    case "Very Poor":
      return "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300";
  }
}

function getStatusTextClass(status: UtilizationStatus): string {
  switch (status) {
    case "Excellent":
      return "text-emerald-600 dark:text-emerald-400";
    case "Good":
      return "text-indigo-600 dark:text-indigo-400";
    case "Fair":
      return "text-amber-600 dark:text-amber-400";
    case "Poor":
      return "text-orange-600 dark:text-orange-400";
    case "Very Poor":
      return "text-rose-600 dark:text-rose-400";
  }
}

function getRecommendation(pct: number): string {
  if (pct <= 10)
    return "Outstanding! Your utilization is in the optimal range (under 10%), supporting peak credit scoring potential.";
  if (pct <= 30)
    return "Healthy standing! You are within the widely recommended 30% threshold. Paying down closer to 1–9% can boost your score further.";
  if (pct <= 50)
    return "Moderate utilization. Paying down balances toward 30% or lower will meaningfully reduce perceived credit risk.";
  if (pct <= 75)
    return "High utilization that is likely weighing on your credit score. Prioritize paying down the highest-utilization cards first.";
  return "Critical utilization level that heavily impacts credit scores. Focus on paying balances below 30% or requesting a limit increase.";
}

interface CardEntry {
  id: string;
  name: string;
  limit: number | "";
  balance: number | "";
}

const REFERENCE_TIERS: {
  range: string;
  status: UtilizationStatus;
  impact: string;
}[] = [
  { range: "0% – 10%", status: "Excellent", impact: "Optimal score boost" },
  { range: "11% – 30%", status: "Good", impact: "Positive / healthy standing" },
  { range: "31% – 50%", status: "Fair", impact: "Moderate score drag" },
  { range: "51% – 75%", status: "Poor", impact: "Significant score penalty" },
  { range: "76% – 100%+", status: "Very Poor", impact: "Severe negative impact" },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function CreditUtilizationCalculatorPage() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, symbol } = useCurrency();

  const [cards, setCards] = useState<CardEntry[]>([
    { id: "1", name: "Card 1", limit: 10000, balance: 3000 },
    { id: "2", name: "Card 2", limit: 5000, balance: 1500 },
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    if (!dataParam) return;

    const timer = window.setTimeout(() => {
      try {
        const data = JSON.parse(decodeURIComponent(dataParam));
        if (Array.isArray(data.cards) && data.cards.length > 0) {
          setCards(data.cards);
        }
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Ignore invalid shared URL payload
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const addCard = () => {
    setCards((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length + 1}`,
        name: `Card ${prev.length + 1}`,
        limit: 5000,
        balance: 0,
      },
    ]);
  };

  const removeCard = (id: string) => {
    setCards((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  const updateCard = <K extends keyof CardEntry>(
    id: string,
    field: K,
    value: CardEntry[K],
  ) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  };

  const result = useMemo(() => {
    const activeCards = cards.map((c, index) => {
      const safeLimit = Math.max(0, c.limit === "" ? 0 : c.limit);
      const safeBalance = Math.max(0, c.balance === "" ? 0 : c.balance);
      const available = Math.max(0, safeLimit - safeBalance);
      const pct =
        safeLimit > 0 ? (safeBalance / safeLimit) * 100 : safeBalance > 0 ? 100 : 0;
      const cardStatus = getStatus(pct);
      return {
        ...c,
        displayName: c.name.trim() || `Card ${index + 1}`,
        safeLimit,
        safeBalance,
        available,
        pct,
        status: cardStatus,
      };
    });

    const totalLimit = activeCards.reduce((sum, c) => sum + c.safeLimit, 0);
    const totalBalance = activeCards.reduce((sum, c) => sum + c.safeBalance, 0);
    const totalAvailable = Math.max(0, totalLimit - totalBalance);
    const overallPct =
      totalLimit > 0
        ? (totalBalance / totalLimit) * 100
        : totalBalance > 0
          ? 100
          : 0;
    const status = getStatus(overallPct);

    const toReachGood = Math.max(0, totalBalance - totalLimit * 0.3);
    const toReachExcellent = Math.max(0, totalBalance - totalLimit * 0.1);
    const highestCard = activeCards.reduce(
      (max, c) => (c.pct > (max?.pct ?? -1) ? c : max),
      activeCards[0] as (typeof activeCards)[number] | undefined,
    );
    const highUtilCards = activeCards.filter((c) => c.pct > 30);
    const overLimitCards = activeCards.filter(
      (c) => c.safeLimit > 0 && c.safeBalance > c.safeLimit,
    );

    return {
      totalLimit,
      totalBalance,
      totalAvailable,
      overallPct,
      status,
      recommendation: getRecommendation(overallPct),
      toReachGood,
      toReachExcellent,
      activeCards,
      highestCard,
      highUtilCards,
      overLimitCards,
    };
  }, [cards]);

  return (
    <div className="w-full">
      <div ref={resultRef} className="w-full min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT: Credit Card Accounts ── */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-5 sm:p-6 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-credit-card" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Credit Card Accounts
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter credit limits and current balances
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                {cards.length} {cards.length === 1 ? "card" : "cards"}
              </span>
            </div>

            <div className="space-y-3">
              {cards.map((card, i) => {
                const metrics = result.activeCards[i];
                const cardPct = metrics ? metrics.pct : 0;
                const cardStatus = metrics ? metrics.status : "Excellent";
                return (
                  <div
                    key={card.id}
                    className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Card ${i + 1} name`}
                        placeholder={`Card ${i + 1}`}
                        value={card.name}
                        onChange={(e) =>
                          updateCard(card.id, "name", e.target.value)
                        }
                        className="flex-1 min-w-0 h-8.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 px-2.5 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      />
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums flex-shrink-0 ${getStatusBadgeClass(
                          cardStatus,
                        )}`}
                      >
                        {cardPct.toFixed(1)}%
                      </span>
                      {cards.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCard(card.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer flex-shrink-0"
                          title="Remove card"
                          aria-label={`Remove ${card.name || `Card ${i + 1}`}`}
                        >
                          <i className="fas fa-trash-alt text-xs" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <NumInput
                        id={`limit-${card.id}`}
                        label="Credit Limit"
                        value={card.limit}
                        onChange={(v) =>
                          updateCard(card.id, "limit", Math.max(0, v))
                        }
                        prefix={symbol}
                        min="0"
                        step="500"
                        placeholder="0"
                      />
                      <NumInput
                        id={`balance-${card.id}`}
                        label="Current Balance"
                        value={card.balance}
                        onChange={(v) =>
                          updateCard(card.id, "balance", Math.max(0, v))
                        }
                        prefix={symbol}
                        min="0"
                        step="100"
                        placeholder="0"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addCard}
              className="w-full py-2.5 px-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <i className="fas fa-plus text-[11px]" aria-hidden="true" />
              Add Another Card
            </button>

            {/* Overall Status Feedback Pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <i
                  className={`fas ${
                    result.overallPct <= 30
                      ? "fa-circle-check text-emerald-500"
                      : "fa-circle-exclamation text-amber-500"
                  } text-xs`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Utilization Standing:
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(
                  result.status,
                )}`}
              >
                {result.status} ({result.overallPct.toFixed(1)}%)
              </span>
            </div>
          </div>

          {/* ── RIGHT: Results & Insights ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Utilization + Breakdown Donut */}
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
                      Overall Credit Utilization
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {result.overallPct.toFixed(1)}%
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                    <i
                      className={`fas ${
                        result.overallPct <= 30
                          ? "fa-shield-check text-emerald-300"
                          : "fa-chart-line text-amber-300"
                      } text-[11px]`}
                      aria-hidden="true"
                    />
                    {result.status} Rating
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Credit Limit
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalLimit, 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Total Balance
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalBalance, 0)}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Available Credit
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(result.totalAvailable, 0)}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumDonut
                usedBalance={result.totalBalance}
                availableCredit={result.totalAvailable}
                totalLimit={result.totalLimit}
                utilizationPct={result.overallPct}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Utilization Ratio"
                value={`${result.overallPct.toFixed(1)}%`}
                sub={`${result.status} standing`}
                accent
              />
              <StatPill
                label="Available Credit"
                value={fmt(result.totalAvailable, 0)}
                sub={`${Math.max(0, 100 - result.overallPct).toFixed(1)}% unused`}
              />
              <StatPill
                label="To Reach Good (<30%)"
                value={
                  result.toReachGood > 0
                    ? fmt(result.toReachGood, 0)
                    : "Achieved"
                }
                sub={
                  result.toReachGood > 0
                    ? "Paydown needed"
                    : "Within 30% target"
                }
              />
              <StatPill
                label="Optimal (<10%)"
                value={
                  result.toReachExcellent > 0
                    ? fmt(result.toReachExcellent, 0)
                    : "Achieved"
                }
                sub={
                  result.toReachExcellent > 0
                    ? "Paydown needed"
                    : "Optimal range"
                }
              />
            </div>

            {/* Paydown Targets & Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-bullseye"
                  title="Paydown Targets"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Total Credit Limit
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(result.totalLimit)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Current Total Balance
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(result.totalBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                      <span>Remaining Credit</span>
                      <span className="font-semibold tabular-nums">
                        {fmt(result.totalAvailable)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Paydown for &le;30%
                      </span>
                      <span className="font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                        {result.toReachGood > 0
                          ? fmt(result.toReachGood)
                          : "Achieved"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Paydown for &le;10%
                      </span>
                      <span className="font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                        {result.toReachExcellent > 0
                          ? fmt(result.toReachExcellent)
                          : "Achieved"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>30% Max Target Balance</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(result.totalLimit * 0.3)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Score Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {result.recommendation}
                    </p>
                  </div>

                  {result.highUtilCards.length > 0 ? (
                    <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                      <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
                        <strong>Per-Card Watch:</strong>{" "}
                        {result.highUtilCards.length}{" "}
                        {result.highUtilCards.length === 1 ? "card is" : "cards are"}{" "}
                        currently above 30% utilization
                        {result.highestCard
                          ? ` (${result.highestCard.displayName} is highest at ${result.highestCard.pct.toFixed(1)}%)`
                          : ""}
                        . Credit scoring models penalize high single-card ratios
                        even if total utilization is low.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>Individual Cards Clear:</strong> Every card in
                        your portfolio is at or below 30% utilization, avoiding
                        single-card ratio penalties.
                      </p>
                    </div>
                  )}

                  {result.overLimitCards.length > 0 && (
                    <div className="bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3.5 border border-rose-200/70 dark:border-rose-900/40">
                      <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                        <strong>Over-Limit Alert:</strong>{" "}
                        {result.overLimitCards
                          .map((c) => c.displayName)
                          .join(", ")}{" "}
                        exceeds its credit limit, which can trigger over-limit
                        fees and steep score drops.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Per-Card Utilization Breakdown Table */}
            <SectionCard>
              <SectionHead
                iconClass="fa-table-list"
                title="Per-Card Utilization Breakdown"
                badge={`${result.activeCards.length} ${
                  result.activeCards.length === 1 ? "account" : "accounts"
                }`}
                color="indigo"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
                <table className="w-full border-collapse min-w-[560px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      {[
                        { label: "Card", align: "text-left" },
                        { label: "Credit Limit", align: "text-right" },
                        { label: "Balance", align: "text-right" },
                        { label: "Available", align: "text-right" },
                        { label: "Utilization", align: "text-right" },
                        { label: "Status", align: "text-right" },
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
                    {result.activeCards.map((c) => (
                      <tr
                        key={c.id}
                        className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                      >
                        <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 font-semibold whitespace-nowrap text-xs">
                          {c.displayName}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums text-xs">
                          {fmt(c.safeLimit, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                          {fmt(c.safeBalance, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(c.available, 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-800 dark:text-slate-100 font-bold whitespace-nowrap tabular-nums text-xs">
                          {c.pct.toFixed(1)}%
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap text-xs">
                          <span
                            className={`inline-block font-bold px-2 py-0.5 rounded-full text-[11px] ${getStatusBadgeClass(
                              c.status,
                            )}`}
                          >
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            {/* Utilization Reference Tiers */}
            <SectionCard>
              <SectionHead
                iconClass="fa-layer-group"
                title="Utilization Tiers & Score Impact"
                color="emerald"
              />
              <div className="overflow-x-auto min-w-0 w-full max-w-full">
                <table className="w-full border-collapse min-w-[440px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 text-left font-semibold uppercase text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                        Range
                      </th>
                      <th className="bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 text-left font-semibold uppercase text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                        Standing
                      </th>
                      <th className="bg-slate-50/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 px-4 py-3 text-left font-semibold uppercase text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                        Typical Score Impact
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {REFERENCE_TIERS.map((tier) => {
                      const isCurrent = result.status === tier.status;
                      return (
                        <tr
                          key={tier.status}
                          className={`transition-colors ${
                            isCurrent
                              ? "bg-indigo-50/70 dark:bg-indigo-950/35"
                              : "bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30"
                          }`}
                        >
                          <td className="px-4 py-2.5 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                            {tier.range}
                          </td>
                          <td className="px-4 py-2.5 text-xs">
                            <span
                              className={`font-bold ${getStatusTextClass(
                                tier.status,
                              )}`}
                            >
                              {tier.status}
                            </span>
                            {isCurrent && (
                              <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                                Current
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                            {tier.impact}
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
                Credit utilization typically accounts for about 30% of your FICO
                Score. Issuers usually report statement balances once per month,
                so paying balances down before the statement closing date lowers
                your reported utilization.
              </p>
            </footer>
          </div>
        </div>
      </div>

      <CalculatorActions
        calculatorId="credit-utilization-calculator"
        calculatorName="Credit Utilization Calculator"
        inputData={{ cards }}
        resultData={result || {}}
        resultRef={resultRef}
      />
    </div>
  );
}
