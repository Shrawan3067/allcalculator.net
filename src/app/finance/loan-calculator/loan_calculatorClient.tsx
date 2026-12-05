"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useSyncExternalStore,
} from "react";
import CalculatorActions from "@/components/CalculatorActions";
import { useCurrency } from "@/hooks/useCurrency";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COMPARISON_TERMS = [24, 36, 48, 60, 72, 84];
const SIMULATOR_SCENARIOS = [25, 50, 100, 200, 500];

// ─── Shared UI Components (Matching Auto Loan Calculator) ─────────────────────

function SectionCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

type SectionHeadColor = "indigo" | "amber" | "emerald" | "violet";

function SectionHead({
  iconClass,
  title,
  badge,
  color = "indigo",
}: {
  iconClass: string;
  title: string;
  badge?: string;
  color?: SectionHeadColor;
}) {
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
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </div>
  );
}

function StatPill({
  label,
  value,
  sub,
  accent = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl px-4 py-3.5 border transition-colors ${
        accent
          ? "bg-indigo-50/80 dark:bg-indigo-950/45 border-indigo-200/70 dark:border-indigo-800/60"
          : "bg-white/95 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800/90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.04)]"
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
        <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
}

/* ——— Circular Bar Chart (Donut with Leader-Line Arrows) ——— */
function PremiumLoanDonut({
  principal,
  interest,
}: {
  principal: number;
  interest: number;
}) {
  const { fmt, fmtShort } = useCurrency();
  const rawSegments = [
    {
      hex: "#6366f1",
      color: "bg-indigo-500",
      label: "Loan Principal",
      val: principal,
    },
    {
      hex: "#10b981",
      color: "bg-emerald-500",
      label: "Total Interest",
      val: interest,
    },
  ].filter((s) => s.val > 0);

  const total = rawSegments.reduce((sum, s) => sum + s.val, 0);
  if (total <= 0) return null;

  const vw = 280;
  const vh = 192;
  const cx = vw / 2;
  const cy = vh / 2;
  const r = 52;
  const strokeW = 14;
  const circ = 2 * Math.PI * r;
  const gap = rawSegments.length > 1 ? 1.8 : 0;

  let accFrac = 0;
  const segments = rawSegments.map((seg) => {
    const pct = (seg.val / total) * 100;
    const frac = seg.val / total;
    const startFrac = accFrac;
    const endFrac = accFrac + frac;
    accFrac = endFrac;
    const midFrac = (startFrac + endFrac) / 2;
    const theta = midFrac * 2 * Math.PI - Math.PI / 2;

    const dashLen = Math.max(1.5, frac * circ - gap);
    const dashOffset = -(startFrac * circ + gap / 2);

    const ax = cx + (r + strokeW / 2 + 3) * Math.cos(theta);
    const ay = cy + (r + strokeW / 2 + 3) * Math.sin(theta);
    const rx = cx + (r + strokeW / 2 + 16) * Math.cos(theta);
    const ry = cy + (r + strokeW / 2 + 16) * Math.sin(theta);
    const isRight = Math.cos(theta) >= -0.05;

    return {
      ...seg,
      pct,
      dashLen,
      dashOffset,
      ax,
      ay,
      rx,
      ry,
      isRight,
      ey: ry,
    };
  });

  const relaxSide = (items: typeof segments) => {
    const minGap = 24;
    const minY = 20;
    const maxY = vh - 20;
    const sorted = [...items].sort((a, b) => a.ry - b.ry);
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].ey = Math.max(minY, Math.min(maxY, sorted[i].ry));
      if (i > 0) {
        sorted[i].ey = Math.max(sorted[i].ey, sorted[i - 1].ey + minGap);
      }
    }
    if (sorted.length > 0 && sorted[sorted.length - 1].ey > maxY) {
      sorted[sorted.length - 1].ey = maxY;
      for (let i = sorted.length - 2; i >= 0; i--) {
        sorted[i].ey = Math.min(sorted[i].ey, sorted[i + 1].ey - minGap);
      }
    }
  };

  relaxSide(segments.filter((s) => s.isRight));
  relaxSide(segments.filter((s) => !s.isRight));

  return (
    <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-6 p-4 sm:p-5">
      <div className="relative flex-shrink-0 w-full max-w-[280px]">
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Total loan cost breakdown donut chart"
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeW}
            className="text-slate-100 dark:text-slate-800"
          />

          <g transform={`rotate(-90 ${cx} ${cy})`}>
            {segments.map((seg) => (
              <circle
                key={seg.label}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={seg.hex}
                strokeWidth={strokeW}
                strokeDasharray={`${seg.dashLen.toFixed(2)} ${(circ - seg.dashLen).toFixed(2)}`}
                strokeDashoffset={seg.dashOffset.toFixed(2)}
                className="transition-all duration-300"
              />
            ))}
          </g>

          <text
            x={cx}
            y={cy - 6}
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-400 text-[9px] font-semibold uppercase tracking-wider"
          >
            Total Cost
          </text>
          <text
            x={cx}
            y={cy + 12}
            textAnchor="middle"
            className="fill-slate-800 dark:fill-slate-100 text-[15px] font-bold"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {fmtShort(total)}
          </text>

          {segments.map((seg) => {
            const ex = seg.isRight
              ? Math.max(seg.rx, cx + r + 20)
              : Math.min(seg.rx, cx - r - 20);
            const lx = seg.isRight ? vw - 46 : 46;
            const tx = seg.isRight ? lx + 5 : lx - 5;

            const dx = seg.ax - ex;
            const dy = seg.ay - seg.ey;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;
            const arrowLen = 5.5;
            const arrowHalfW = 2.6;
            const bx = seg.ax - ux * arrowLen;
            const by = seg.ay - uy * arrowLen;

            const arrowPath = `M ${seg.ax.toFixed(1)} ${seg.ay.toFixed(1)} L ${(bx - uy * arrowHalfW).toFixed(1)} ${(by + ux * arrowHalfW).toFixed(1)} L ${(bx + uy * arrowHalfW).toFixed(1)} ${(by - ux * arrowHalfW).toFixed(1)} Z`;

            return (
              <g key={`callout-${seg.label}`}>
                <path
                  d={`M ${lx.toFixed(1)} ${seg.ey.toFixed(1)} L ${ex.toFixed(1)} ${seg.ey.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`}
                  fill="none"
                  stroke={seg.hex}
                  strokeWidth="1.35"
                  strokeOpacity="0.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d={arrowPath} fill={seg.hex} />
                <text
                  x={tx.toFixed(1)}
                  y={(seg.ey + 3.5).toFixed(1)}
                  textAnchor={seg.isRight ? "start" : "end"}
                  fill={seg.hex}
                  className="text-[11px] font-bold"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {seg.pct.toFixed(1)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3 flex-1 min-w-0 w-full">
        {segments.map(({ color, label, val, pct }) => (
          <div key={label}>
            <div className="flex justify-between items-center gap-2 text-xs mb-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`}
                />
                <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                  {label}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium tabular-nums">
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
                style={{ width: `${Number(pct.toFixed(2))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ——— Amortization Math ——— */
interface ScheduleRow {
  paymentNumber: number;
  dateStr: string;
  payment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

function calculateLoanAmortization(
  principal: number,
  annualInterestRate: number,
  totalMonths: number,
  extraMonthly = 0,
  extraAnnual = 0,
  lumpSum = 0,
  lumpSumMonth = 1,
  startMonthOffset = 0,
) {
  const r = annualInterestRate / 100 / 12;
  const basePayment =
    annualInterestRate === 0
      ? principal / Math.max(1, totalMonths)
      : (principal * r * Math.pow(1 + r, totalMonths)) /
        (Math.pow(1 + r, totalMonths) - 1);

  let balance = principal;
  let cumInterest = 0;
  let cumPrincipal = 0;
  const schedule: ScheduleRow[] = [];

  const startDate = new Date();
  if (startMonthOffset !== 0) {
    startDate.setMonth(startDate.getMonth() + startMonthOffset);
  }

  for (let m = 1; m <= totalMonths && balance > 0.005; m++) {
    const payDate = new Date(startDate);
    payDate.setMonth(startDate.getMonth() + m);

    const interest = balance * r;
    let extra = extraMonthly;
    if (m % 12 === 0) extra += extraAnnual;
    if (m === lumpSumMonth) extra += lumpSum;

    let principalPaid = basePayment - interest + extra;
    if (principalPaid > balance) {
      principalPaid = balance;
      extra = Math.max(0, principalPaid - (basePayment - interest));
    }

    balance = Math.max(0, balance - principalPaid);
    cumInterest += interest;
    cumPrincipal += principalPaid;

    schedule.push({
      paymentNumber: m,
      dateStr: payDate.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      payment: principalPaid + interest,
      principal: principalPaid,
      interest: interest,
      extraPayment: extra,
      remainingBalance: balance,
      cumulativeInterest: cumInterest,
      cumulativePrincipal: cumPrincipal,
    });

    if (balance <= 0.005) break;
  }

  return {
    basePayment,
    schedule,
    totalInterest: cumInterest,
    totalPaid: cumPrincipal + cumInterest,
    actualMonths: schedule.length,
  };
}

export default function LoanCalculatorPage() {
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const resultRef = useRef<HTMLDivElement>(null);
  const { fmt, fmtShort, symbol } = useCurrency();

  // Core Inputs
  const [loanAmount, setLoanAmount] = useState<number>(25000);
  const [interestRate, setInterestRate] = useState<number>(7.5);
  const [termYears, setTermYears] = useState<number>(5);
  const [termMonthsInput, setTermMonthsInput] = useState<number>(60);
  const [termUnit, setTermUnit] = useState<"years" | "months">("years");
  const [paymentFrequency, setPaymentFrequency] = useState<
    "monthly" | "biweekly"
  >("monthly");

  // Optional Extra Payments
  const [showExtraPayments, setShowExtraPayments] = useState<boolean>(false);
  const [extraMonthly, setExtraMonthly] = useState<number>(0);
  const [extraAnnual, setExtraAnnual] = useState<number>(0);
  const [lumpSum, setLumpSum] = useState<number>(0);
  const [lumpSumMonth, setLumpSumMonth] = useState<number>(12);

  // Amortization Schedule State
  const [scheduleView, setScheduleView] = useState<"annual" | "monthly">(
    "annual",
  );
  const [schedulePage, setSchedulePage] = useState<number>(0);

  // Hydrate saved inputs from URL ?data=...
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dataParam = params.get("data");
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          setTimeout(() => {
            if (data.loanAmount !== undefined) setLoanAmount(data.loanAmount);
            if (data.interestRate !== undefined)
              setInterestRate(data.interestRate);
            if (data.termYears !== undefined) setTermYears(data.termYears);
            if (data.termUnit !== undefined) setTermUnit(data.termUnit);
            if (data.paymentFrequency !== undefined)
              setPaymentFrequency(data.paymentFrequency);
            if (data.extraMonthly !== undefined)
              setExtraMonthly(data.extraMonthly);
          }, 0);
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Ignore invalid URL params
        }
      }
    }
  }, []);

  // Quick preset options
  const AMOUNT_PRESETS = [10000, 25000, 50000, 75000, 100000];
  const RATE_PRESETS = [5.0, 6.5, 7.5, 9.0, 12.0];
  const YEAR_PRESETS = [2, 3, 4, 5, 6, 7];

  const totalMonths = useMemo(() => {
    return termUnit === "years" ? termYears * 12 : termMonthsInput;
  }, [termUnit, termYears, termMonthsInput]);

  const baseCalc = useMemo(() => {
    return calculateLoanAmortization(
      loanAmount,
      interestRate,
      totalMonths,
      0,
      0,
      0,
      0,
    );
  }, [loanAmount, interestRate, totalMonths]);

  const activeCalc = useMemo(() => {
    return calculateLoanAmortization(
      loanAmount,
      interestRate,
      totalMonths,
      extraMonthly,
      extraAnnual,
      lumpSum,
      lumpSumMonth,
    );
  }, [
    loanAmount,
    interestRate,
    totalMonths,
    extraMonthly,
    extraAnnual,
    lumpSum,
    lumpSumMonth,
  ]);

  const biweeklyPayment = useMemo(() => {
    return baseCalc.basePayment / 2;
  }, [baseCalc.basePayment]);

  const extraSavings = useMemo(() => {
    const interestSaved = Math.max(
      0,
      baseCalc.totalInterest - activeCalc.totalInterest,
    );
    const monthsSaved = Math.max(
      0,
      baseCalc.actualMonths - activeCalc.actualMonths,
    );
    return {
      interestSaved,
      monthsSaved,
      hasExtra: extraMonthly > 0 || extraAnnual > 0 || lumpSum > 0,
    };
  }, [baseCalc, activeCalc, extraMonthly, extraAnnual, lumpSum]);

  const annualSchedule = useMemo(() => {
    const years: {
      yearNum: number;
      principalPaid: number;
      interestPaid: number;
      totalPaid: number;
      endBalance: number;
      percentPaid: number;
    }[] = [];

    const fullSchedule = activeCalc.schedule;
    const totalY = Math.ceil(fullSchedule.length / 12);

    for (let y = 1; y <= totalY; y++) {
      const slice = fullSchedule.filter(
        (r) => r.paymentNumber > (y - 1) * 12 && r.paymentNumber <= y * 12,
      );
      if (!slice.length) break;

      const pPaid = slice.reduce((sum, r) => sum + r.principal, 0);
      const iPaid = slice.reduce((sum, r) => sum + r.interest, 0);
      const lastRow = slice[slice.length - 1];
      const percentPaid = Math.min(
        100,
        Math.max(
          0,
          ((loanAmount - lastRow.remainingBalance) / Math.max(1, loanAmount)) *
            100,
        ),
      );

      years.push({
        yearNum: y,
        principalPaid: pPaid,
        interestPaid: iPaid,
        totalPaid: pPaid + iPaid,
        endBalance: lastRow.remainingBalance,
        percentPaid,
      });
    }

    return years;
  }, [activeCalc.schedule, loanAmount]);

  const balanceChartData = useMemo(() => {
    const sampleInterval = activeCalc.schedule.length > 60 ? 6 : 1;
    return activeCalc.schedule
      .filter(
        (_, idx) =>
          idx % sampleInterval === 0 || idx === activeCalc.schedule.length - 1,
      )
      .map((r) => ({
        date: r.dateStr,
        balance: Math.round(r.remainingBalance),
        interest: Math.round(r.cumulativeInterest),
        principal: Math.round(r.cumulativePrincipal),
      }));
  }, [activeCalc.schedule]);

  const annualBarData = useMemo(() => {
    return annualSchedule.map((a) => ({
      year: `Yr ${a.yearNum}`,
      Principal: Math.round(a.principalPaid),
      Interest: Math.round(a.interestPaid),
    }));
  }, [annualSchedule]);

  const exportCSV = useCallback(() => {
    const headers =
      "Payment #,Date,Payment,Principal,Interest,Extra,Remaining Balance,Total Interest\n";
    const rows = activeCalc.schedule
      .map(
        (r) =>
          `${r.paymentNumber},"${r.dateStr}",${r.payment.toFixed(2)},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.extraPayment.toFixed(2)},${r.remainingBalance.toFixed(2)},${r.cumulativeInterest.toFixed(2)}`,
      )
      .join("\n");

    const blob = new Blob([headers + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `loan-amortization-${loanAmount}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [activeCalc.schedule, loanAmount]);

  const payoffDateStr = useMemo(() => {
    if (!activeCalc.schedule.length) return "N/A";
    return activeCalc.schedule[activeCalc.schedule.length - 1].dateStr;
  }, [activeCalc.schedule]);

  const comparisonData = useMemo(() => {
    return COMPARISON_TERMS.map((m) => {
      const calc = calculateLoanAmortization(
        loanAmount,
        interestRate,
        m,
        0,
        0,
        0,
        0,
      );
      const isCurrent = totalMonths === m;
      const paymentDiff = calc.basePayment - baseCalc.basePayment;
      const interestDiff = calc.totalInterest - baseCalc.totalInterest;

      return {
        months: m,
        years: (m / 12).toFixed(1),
        monthlyPayment: calc.basePayment,
        totalInterest: calc.totalInterest,
        totalCost: calc.totalPaid,
        isCurrent,
        paymentDiff,
        interestDiff,
      };
    });
  }, [loanAmount, interestRate, totalMonths, baseCalc]);

  const simulatorResults = useMemo(() => {
    return SIMULATOR_SCENARIOS.map((amt) => {
      const calc = calculateLoanAmortization(
        loanAmount,
        interestRate,
        totalMonths,
        amt,
        0,
        0,
        0,
      );
      const interestSaved = baseCalc.totalInterest - calc.totalInterest;
      const monthsSaved = baseCalc.actualMonths - calc.actualMonths;
      return {
        extraMonthly: amt,
        newPayment: baseCalc.basePayment + amt,
        interestSaved: Math.max(0, interestSaved),
        monthsSaved: Math.max(0, monthsSaved),
        payoffYears: (calc.actualMonths / 12).toFixed(1),
      };
    });
  }, [loanAmount, interestRate, totalMonths, baseCalc]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const resetExtraPayments = () => {
    setExtraMonthly(0);
    setExtraAnnual(0);
    setLumpSum(0);
    setLumpSumMonth(12);
  };

  const interestSharePct =
    activeCalc.totalPaid > 0
      ? ((activeCalc.totalInterest / activeCalc.totalPaid) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="w-full space-y-8">
      <div ref={resultRef} className="w-full min-w-0">
        {/* =========================================================================
            TOP 2-COLUMN CALCULATOR LAYOUT (Matching Auto Loan Calculator)
           ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] xl:grid-cols-[380px_1fr] gap-6 items-start w-full min-w-0">
          {/* ── LEFT COLUMN: INPUT PARAMETERS ── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4 w-full min-w-0">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-sm">
                  <i className="fas fa-sliders" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Loan Parameters
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Enter loan amount, APR, and term
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Loan Amount */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="loan-amount-input"
                  className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Loan Amount
                </label>
                <span className="text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {fmt(loanAmount, 0)}
                </span>
              </div>

              <div className="relative group">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                  {symbol}
                </span>
                <input
                  id="loan-amount-input"
                  type="number"
                  inputMode="decimal"
                  min={500}
                  max={5000000}
                  step={500}
                  value={loanAmount || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setLoanAmount(isNaN(val) ? 0 : val);
                  }}
                  className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 pl-8 pr-3.5"
                />
              </div>

              <input
                type="range"
                min={1000}
                max={150000}
                step={500}
                value={Math.min(loanAmount, 150000)}
                onChange={(e) => setLoanAmount(parseFloat(e.target.value))}
                aria-label="Loan Amount Slider"
                className="w-full accent-indigo-600 cursor-pointer"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {AMOUNT_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setLoanAmount(amt)}
                    className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      loanAmount === amt
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 dark:hover:text-indigo-400"
                    }`}
                  >
                    {symbol}
                    {amt >= 1000 ? `${amt / 1000}k` : amt}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Annual Interest Rate (APR) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="interest-rate-input"
                  className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Annual Interest Rate (APR)
                </label>
                <span className="text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {interestRate.toFixed(2)}%
                </span>
              </div>

              <div className="relative group">
                <input
                  id="interest-rate-input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={40}
                  step={0.1}
                  value={interestRate || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setInterestRate(isNaN(val) ? 0 : val);
                  }}
                  className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 pl-3.5 pr-10"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-semibold text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                  %
                </span>
              </div>

              <input
                type="range"
                min={1}
                max={25}
                step={0.1}
                value={Math.min(interestRate, 25)}
                onChange={(e) => setInterestRate(parseFloat(e.target.value))}
                aria-label="Interest Rate Slider"
                className="w-full accent-indigo-600 cursor-pointer"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {RATE_PRESETS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setInterestRate(rate)}
                    className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      interestRate === rate
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 dark:hover:text-indigo-400"
                    }`}
                  >
                    {rate.toFixed(1)}%
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Loan Term */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="loan-term-input"
                  className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Loan Term
                </label>
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setTermUnit("years")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      termUnit === "years"
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Years
                  </button>
                  <button
                    type="button"
                    onClick={() => setTermUnit("months")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      termUnit === "months"
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>

              {termUnit === "years" ? (
                <div className="space-y-2">
                  <div className="relative group">
                    <input
                      id="loan-term-input"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={40}
                      step={1}
                      value={termYears || ""}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setTermYears(isNaN(val) ? 1 : val);
                      }}
                      className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-sm font-semibold text-slate-900 dark:text-white outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 pl-3.5 pr-24"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
                      {termYears * 12} mos
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={Math.min(termYears, 10)}
                    onChange={(e) => setTermYears(parseInt(e.target.value, 10))}
                    aria-label="Loan Term Slider"
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {YEAR_PRESETS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setTermYears(yr)}
                        className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          termYears === yr
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 dark:hover:text-indigo-400"
                        }`}
                      >
                        {yr} Yrs
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative group">
                    <input
                      id="loan-term-input"
                      type="number"
                      inputMode="numeric"
                      min={3}
                      max={480}
                      step={1}
                      value={termMonthsInput || ""}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setTermMonthsInput(isNaN(val) ? 1 : val);
                      }}
                      className="w-full h-10.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-sm font-semibold text-slate-900 dark:text-white outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 pl-3.5 pr-20"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
                      {(termMonthsInput / 12).toFixed(1)} yrs
                    </span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={120}
                    step={6}
                    value={Math.min(termMonthsInput, 120)}
                    onChange={(e) =>
                      setTermMonthsInput(parseInt(e.target.value, 10))
                    }
                    aria-label="Loan Term Months Slider"
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* 4. Payment Frequency */}
            <div className="space-y-2">
              <span className="block text-xs font-[500] tracking-wider text-slate-600 dark:text-slate-300">
                Payment Frequency
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentFrequency("monthly")}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentFrequency === "monthly"
                      ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-indigo-300"
                  }`}
                >
                  <i
                    className="fas fa-calendar-days text-[11px]"
                    aria-hidden="true"
                  />
                  <span>Monthly</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentFrequency("biweekly")}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentFrequency === "biweekly"
                      ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-indigo-300"
                  }`}
                >
                  <i
                    className="fas fa-calendar-week text-[11px]"
                    aria-hidden="true"
                  />
                  <span>Bi-Weekly</span>
                </button>
              </div>
            </div>

            {/* 5. Extra Payments Accordion */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowExtraPayments(!showExtraPayments)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors py-2 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-[10px]">
                    <i className="fas fa-plus" aria-hidden="true" />
                  </span>
                  <span>Extra Payments &amp; Early Payoff</span>
                  {extraSavings.hasExtra && (
                    <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                      Active
                    </span>
                  )}
                </span>
                <i
                  className={`fas fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200 ${
                    showExtraPayments ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {showExtraPayments && (
                <div className="pt-3.5 space-y-3 bg-slate-50/80 dark:bg-slate-800/40 p-3.5 rounded-xl mt-2 border border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                      Accelerate Paydown
                    </span>
                    {extraSavings.hasExtra && (
                      <button
                        type="button"
                        onClick={resetExtraPayments}
                        className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        Clear Extra
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="extra-monthly-input"
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1"
                    >
                      Extra Monthly Payment
                    </label>
                    <div className="relative group">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-400">
                        {symbol}
                      </span>
                      <input
                        id="extra-monthly-input"
                        type="number"
                        min={0}
                        step={25}
                        value={extraMonthly || ""}
                        onChange={(e) =>
                          setExtraMonthly(
                            Math.max(0, parseFloat(e.target.value) || 0),
                          )
                        }
                        placeholder="e.g. 100"
                        className="w-full h-9.5 pl-7 pr-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="extra-annual-input"
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1"
                      >
                        Annual Extra
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-400">
                          {symbol}
                        </span>
                        <input
                          id="extra-annual-input"
                          type="number"
                          min={0}
                          step={100}
                          value={extraAnnual || ""}
                          onChange={(e) =>
                            setExtraAnnual(
                              Math.max(0, parseFloat(e.target.value) || 0),
                            )
                          }
                          placeholder="500"
                          className="w-full h-9.5 pl-7 pr-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lump-sum-input"
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1"
                      >
                        Lump Sum
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-400">
                          {symbol}
                        </span>
                        <input
                          id="lump-sum-input"
                          type="number"
                          min={0}
                          step={500}
                          value={lumpSum || ""}
                          onChange={(e) =>
                            setLumpSum(
                              Math.max(0, parseFloat(e.target.value) || 0),
                            )
                          }
                          placeholder="2000"
                          className="w-full h-9.5 pl-7 pr-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {lumpSum > 0 && (
                    <div>
                      <label
                        htmlFor="lump-sum-month-input"
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1"
                      >
                        Apply Lump Sum at Month #
                      </label>
                      <input
                        id="lump-sum-month-input"
                        type="number"
                        min={1}
                        max={totalMonths}
                        value={lumpSumMonth}
                        onChange={(e) =>
                          setLumpSumMonth(
                            Math.max(1, parseInt(e.target.value, 10) || 1),
                          )
                        }
                        className="w-full h-9.5 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT COLUMN: HERO RESULTS, DONUT, STATS & SUMMARY ── */}
          <div className="space-y-5 w-full min-w-0">
            {/* Hero Monthly Payment + Cost Donut */}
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
                      {paymentFrequency === "monthly"
                        ? "Estimated Monthly Payment"
                        : "Bi-Weekly Payment (Every 2 Wks)"}
                    </div>
                    <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tabular-nums tracking-tight leading-none break-words">
                      {paymentFrequency === "monthly"
                        ? fmt(activeCalc.basePayment + extraMonthly)
                        : fmt(biweeklyPayment)}
                      <span className="text-xs sm:text-sm font-medium text-indigo-200/90 ml-1.5">
                        /{paymentFrequency === "monthly" ? "mo" : "2 wks"}
                      </span>
                    </div>
                  </div>
                  {extraSavings.hasExtra && extraSavings.interestSaved > 0 && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white self-start sm:self-end">
                      <i className="fas fa-bolt text-amber-300 text-[11px]" />
                      Saves {fmt(extraSavings.interestSaved, 0)} interest
                    </div>
                  )}
                </div>

                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-white/15">
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Loan Principal
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {fmt(loanAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Effective Term
                    </div>
                    <div className="text-sm sm:text-base font-bold tabular-nums">
                      {activeCalc.actualMonths} mos
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-indigo-100/75 uppercase tracking-wider font-semibold mb-0.5">
                      Payoff Date
                    </div>
                    <div className="text-sm sm:text-base font-bold">
                      {payoffDateStr}
                    </div>
                  </div>
                </div>
              </div>

              <PremiumLoanDonut
                principal={loanAmount}
                interest={activeCalc.totalInterest}
              />
            </SectionCard>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                label="Total Interest"
                value={fmt(activeCalc.totalInterest, 0)}
                accent
              />
              <StatPill label="Interest Share" value={`${interestSharePct}%`} />
              <StatPill
                label="Total Payments"
                value={`${activeCalc.actualMonths} mos`}
              />
              <StatPill
                label="Total Loan Cost"
                value={fmt(activeCalc.totalPaid, 0)}
              />
            </div>

            {/* Summary Breakdown & Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SectionCard>
                <SectionHead
                  iconClass="fa-receipt"
                  title="Payment Breakdown"
                  color="indigo"
                />
                <div className="p-5">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <div className="flex justify-between py-2.5 first:pt-0 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Loan Principal
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {fmt(loanAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2.5 text-sm text-amber-600 dark:text-amber-400">
                      <span>Total Interest</span>
                      <span className="font-semibold tabular-nums">
                        + {fmt(activeCalc.totalInterest)}
                      </span>
                    </div>
                    {extraSavings.hasExtra && extraSavings.interestSaved > 0 && (
                      <div className="flex justify-between py-2.5 text-sm text-emerald-600 dark:text-emerald-400">
                        <span>Interest Saved</span>
                        <span className="font-semibold tabular-nums">
                          - {fmt(extraSavings.interestSaved)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between py-2.5 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        Scheduled Installments
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {activeCalc.actualMonths} months
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                    <span>Total Repaid</span>
                    <span className="text-base tabular-nums text-indigo-600 dark:text-indigo-400">
                      {fmt(activeCalc.totalPaid)}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <SectionHead
                  iconClass="fa-lightbulb"
                  title="Interest Insights"
                  color="amber"
                />
                <div className="p-5 space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Over this{" "}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {totalMonths}-month
                      </span>{" "}
                      term at{" "}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {interestRate.toFixed(2)}% APR
                      </span>
                      , total interest equals{" "}
                      <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                        {fmt(activeCalc.totalInterest)}
                      </span>{" "}
                      ({interestSharePct}% of total cost).
                    </p>
                  </div>

                  {extraSavings.hasExtra && extraSavings.interestSaved > 0 && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                      <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        Your extra payments save{" "}
                        <span className="font-bold tabular-nums">
                          {fmt(extraSavings.interestSaved)}
                        </span>{" "}
                        and pay off the loan{" "}
                        <span className="font-bold">
                          {extraSavings.monthsSaved} months
                        </span>{" "}
                        earlier.
                      </p>
                    </div>
                  )}

                  {paymentFrequency === "biweekly" && (
                    <div className="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/50">
                      <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
                        Bi-weekly mode splits the standard payment into 26 half
                        payments/year ({fmt(biweeklyPayment)} every 2 weeks),
                        resulting in one full extra monthly payment annually.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Quick Jump & Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    id: "loan-breakdown",
                    icon: "fa-chart-area",
                    label: "Charts",
                  },
                  {
                    id: "loan-schedule",
                    icon: "fa-table-list",
                    label: "Schedule",
                  },
                  {
                    id: "loan-comparison",
                    icon: "fa-scale-balanced",
                    label: "Compare Terms",
                  },
                  {
                    id: "loan-simulator",
                    icon: "fa-bolt",
                    label: "Payoff Simulator",
                  },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => scrollToSection(btn.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-xs cursor-pointer"
                  >
                    <i
                      className={`fas ${btn.icon} text-indigo-500 text-[11px]`}
                      aria-hidden="true"
                    />
                    {btn.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={exportCSV}
                className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-300 transition-all shadow-xs cursor-pointer"
              >
                <i
                  className="fas fa-file-arrow-down text-xs"
                  aria-hidden="true"
                />
                <span>Export CSV</span>
              </button>
            </div>

            {/* Disclaimer Note */}
            <footer className="px-5 py-3.5 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                  Note:
                </strong>{" "}
                Calculations are estimates for fixed-rate amortized loans. Your
                actual APR, origination fees, and payment terms depend on your
                credit profile and lender agreement.
              </p>
            </footer>
          </div>
        </div>
      </div>

      {/* Save / Download PDF Actions */}
      <CalculatorActions
        calculatorId="loan-calculator"
        calculatorName="Loan Calculator"
        inputData={{
          loanAmount,
          interestRate,
          termYears,
          termUnit,
          paymentFrequency,
          extraMonthly,
        }}
        resultData={{
          monthlyPayment: activeCalc.basePayment,
          totalInterest: activeCalc.totalInterest,
          totalPaid: activeCalc.totalPaid,
          payoffDate: payoffDateStr,
        }}
        resultRef={resultRef}
      />

      {/* =========================================================================
          SECTION 1: BREAKDOWN & INTERACTIVE CHARTS
         ========================================================================= */}
      <section id="loan-breakdown" aria-label="Breakdown and Charts" className="scroll-mt-24">
        <SectionCard>
          <SectionHead
            iconClass="fa-chart-area"
            title="Loan Breakdown & Visualizations"
            badge="Interactive Charts"
            color="indigo"
          />

          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Chart 1 */}
              <div className="bg-slate-50/70 dark:bg-slate-950/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Loan Balance &amp; Cumulative Interest
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Indigo curve tracks principal payoff to {symbol}0
                  </p>
                </div>

                <div className="h-[260px] w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={balanceChartData}
                        margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="balanceGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#6366f1"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="#6366f1"
                              stopOpacity={0.0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="interestGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#10b981"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#10b981"
                              stopOpacity={0.0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 11 }}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => fmtShort(v)}
                          tick={{ fontSize: 11 }}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(
                            val:
                              | number
                              | string
                              | readonly (number | string)[]
                              | undefined,
                          ) => [
                            fmt(
                              Number(Array.isArray(val) ? val[0] : (val ?? 0)),
                              0,
                            ),
                          ]}
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            borderRadius: "12px",
                            border: "1px solid #1e293b",
                            color: "#fff",
                            fontSize: "12px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="balance"
                          name="Remaining Balance"
                          stroke="#6366f1"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#balanceGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="interest"
                          name="Cumulative Interest"
                          stroke="#10b981"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#interestGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      Loading balance chart...
                    </div>
                  )}
                </div>
              </div>

              {/* Chart 2 */}
              <div className="bg-slate-50/70 dark:bg-slate-950/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Annual Principal vs. Interest Split
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Principal share rises each year as interest declines
                  </p>
                </div>

                <div className="h-[260px] w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={annualBarData}
                        margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis
                          dataKey="year"
                          tick={{ fontSize: 11 }}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => fmtShort(v)}
                          tick={{ fontSize: 11 }}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(
                            val:
                              | number
                              | string
                              | readonly (number | string)[]
                              | undefined,
                          ) => [
                            fmt(
                              Number(Array.isArray(val) ? val[0] : (val ?? 0)),
                              0,
                            ),
                          ]}
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            borderRadius: "12px",
                            border: "1px solid #1e293b",
                            color: "#fff",
                            fontSize: "12px",
                          }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }}
                        />
                        <Bar
                          dataKey="Principal"
                          stackId="a"
                          fill="#6366f1"
                          radius={[0, 0, 0, 0]}
                        />
                        <Bar
                          dataKey="Interest"
                          stackId="a"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      Loading annual breakdown...
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <StatPill
                label="Interest Cost Share"
                value={`${interestSharePct}%`}
                sub={`${symbol}${activeCalc.totalPaid > 0 ? (activeCalc.totalInterest / activeCalc.totalPaid).toFixed(2) : "0.00"} per ${symbol}1 repaid`}
                accent
              />
              <StatPill
                label="Scheduled Payments"
                value={`${activeCalc.actualMonths} payments`}
                sub={`Spans ${(activeCalc.actualMonths / 12).toFixed(1)} years`}
              />
              <StatPill
                label="Total Interest"
                value={fmt(activeCalc.totalInterest, 0)}
                sub={`On ${fmt(loanAmount, 0)} principal`}
              />
            </div>
          </div>
        </SectionCard>
      </section>

      {/* =========================================================================
          SECTION 2: AMORTIZATION SCHEDULE (Matching Auto Loan Table)
         ========================================================================= */}
      <section id="loan-schedule" aria-label="Amortization Schedule" className="scroll-mt-24">
        <SectionCard>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
                <i className="fas fa-table-list" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Loan Amortization Schedule
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {scheduleView === "annual"
                    ? `${annualSchedule.length} years`
                    : `${activeCalc.schedule.length} monthly payments`}
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2.5">
              <div className="inline-flex p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setScheduleView("annual")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    scheduleView === "annual"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Annual
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleView("monthly")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    scheduleView === "monthly"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Monthly
                </button>
              </div>

              <button
                type="button"
                onClick={exportCSV}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
              >
                <i className="fas fa-download text-[11px]" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[540px] overflow-y-auto min-w-0 w-full max-w-full [-webkit-overflow-scrolling:touch]">
            <table className="w-full border-collapse min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-left font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                    {scheduleView === "annual" ? "Period" : "Payment #"}
                  </th>
                  {scheduleView === "monthly" && (
                    <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-left font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                      Date
                    </th>
                  )}
                  <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                    Payment
                  </th>
                  <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                    Principal
                  </th>
                  <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                    Interest
                  </th>
                  {scheduleView === "monthly" && (
                    <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                      Extra
                    </th>
                  )}
                  <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                    Ending Bal
                  </th>
                  {scheduleView === "annual" && (
                    <th className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 px-3.5 py-3 text-right font-semibold uppercase whitespace-nowrap text-[11px] tracking-wider z-10 border-b border-slate-200 dark:border-slate-700">
                      Paid Off
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {scheduleView === "annual"
                  ? annualSchedule.map((row) => (
                      <tr
                        key={row.yearNum}
                        className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                      >
                        <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                          Year {row.yearNum}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.totalPaid)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.principalPaid)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.interestPaid)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap tabular-nums text-xs">
                          {fmt(row.endBalance)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap text-xs">
                          <div className="inline-flex items-center gap-2">
                            <div className="w-16 sm:w-20 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${Number(row.percentPaid.toFixed(2))}%`,
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums w-8 text-right">
                              {row.percentPaid.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  : activeCalc.schedule
                      .slice(schedulePage * 24, (schedulePage + 1) * 24)
                      .map((row) => (
                        <tr
                          key={row.paymentNumber}
                          className="bg-white dark:bg-slate-900/60 even:bg-slate-50/40 dark:even:bg-slate-900/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 transition-colors"
                        >
                          <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap text-xs">
                            Month {row.paymentNumber}
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                            {row.dateStr}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.payment)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.principal)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.interest)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right whitespace-nowrap tabular-nums text-xs">
                            {row.extraPayment > 0 ? (
                              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                                +{fmt(row.extraPayment, 0)}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap tabular-nums text-xs">
                            {fmt(row.remainingBalance)}
                          </td>
                        </tr>
                      ))}
              </tbody>
            </table>
          </div>

          {scheduleView === "monthly" && activeCalc.schedule.length > 24 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Showing payments <strong>{schedulePage * 24 + 1}</strong> to{" "}
                <strong>
                  {Math.min(
                    (schedulePage + 1) * 24,
                    activeCalc.schedule.length,
                  )}
                </strong>{" "}
                of <strong>{activeCalc.schedule.length}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={schedulePage === 0}
                  onClick={() => setSchedulePage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-35 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  ← Prev
                </button>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  {schedulePage + 1} /{" "}
                  {Math.ceil(activeCalc.schedule.length / 24)}
                </span>
                <button
                  type="button"
                  disabled={
                    (schedulePage + 1) * 24 >= activeCalc.schedule.length
                  }
                  onClick={() => setSchedulePage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-35 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </SectionCard>
      </section>

      {/* =========================================================================
          SECTION 3: TERM LENGTH COMPARISON
         ========================================================================= */}
      <section id="loan-comparison" aria-label="Term Comparison" className="scroll-mt-24">
        <SectionCard>
          <SectionHead
            iconClass="fa-scale-balanced"
            title="Loan Term Length Comparison"
            badge={`${fmt(loanAmount, 0)} at ${interestRate}% APR`}
            color="indigo"
          />

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {comparisonData.map((c) => (
                <div
                  key={c.months}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    c.isCurrent
                      ? "border-indigo-500 bg-indigo-50/45 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20 shadow-sm"
                      : "border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {c.years} Years ({c.months} mo)
                      </span>
                      {c.isCurrent ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-indigo-600 text-white font-bold flex items-center gap-1">
                          <i
                            className="fas fa-check text-[9px]"
                            aria-hidden="true"
                          />
                          Current
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">
                          Option
                        </span>
                      )}
                    </div>

                    <div className="mb-4">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Monthly Payment
                      </div>
                      <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {fmt(c.monthlyPayment)}
                        <span className="text-xs font-semibold text-slate-400">
                          /mo
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                          Total Interest
                        </span>
                        <strong className="text-indigo-600 dark:text-indigo-400 font-bold tabular-nums">
                          {fmt(c.totalInterest, 0)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                          Total Cost
                        </span>
                        <strong className="text-slate-800 dark:text-slate-200 font-bold tabular-nums">
                          {fmt(c.totalCost, 0)}
                        </strong>
                      </div>
                    </div>

                    {!c.isCurrent && (
                      <div className="mt-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-[11px]">
                        {c.interestDiff < 0 ? (
                          <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                            <i className="fas fa-arrow-down" aria-hidden="true" />
                            Saves {fmt(Math.abs(c.interestDiff), 0)} interest (
                            +{fmt(c.paymentDiff, 0)}/mo).
                          </span>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
                            <i className="fas fa-arrow-up" aria-hidden="true" />
                            Lowers payment by {fmt(Math.abs(c.paymentDiff), 0)}
                            /mo (+{fmt(c.interestDiff, 0)} interest).
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    {c.isCurrent ? (
                      <div className="text-center text-xs font-bold text-indigo-600 dark:text-indigo-400 py-1">
                        Currently Active
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setTermUnit("months");
                          setTermMonthsInput(c.months);
                          scrollToSection("loan-amount-input");
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        Apply {c.years}-Year Term
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </section>

      {/* =========================================================================
          SECTION 4: EXTRA PAYMENTS & EARLY PAYOFF SIMULATOR
         ========================================================================= */}
      <section id="loan-simulator" aria-label="Extra Savings Simulator" className="scroll-mt-24">
        <SectionCard>
          <SectionHead
            iconClass="fa-bolt"
            title="Accelerated Extra Payment Simulator"
            badge="100% Principal Impact"
            color="amber"
          />

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {simulatorResults.map((s) => (
                <div
                  key={s.extraMonthly}
                  className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/70 dark:border-indigo-800/60 px-2.5 py-0.5 rounded-full tabular-nums">
                        +{symbol}
                        {s.extraMonthly}/mo
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                        {s.payoffYears} yrs
                      </span>
                    </div>

                    <div className="text-lg sm:text-xl font-extrabold tabular-nums text-slate-900 dark:text-white mb-1">
                      Saves {fmt(s.interestSaved, 0)}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      New payment:{" "}
                      <strong className="text-slate-900 dark:text-white tabular-nums">
                        {fmt(s.newPayment)}
                      </strong>
                      /mo
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800">
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-2.5 flex items-center gap-1.5">
                      <i
                        className="fas fa-clock-rotate-left text-[11px]"
                        aria-hidden="true"
                      />
                      <span>
                        {Math.floor(s.monthsSaved / 12) > 0
                          ? `${Math.floor(s.monthsSaved / 12)} yr ${s.monthsSaved % 12} mo`
                          : `${s.monthsSaved} mo`}{" "}
                        earlier
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowExtraPayments(true);
                        setExtraMonthly(s.extraMonthly);
                        scrollToSection("loan-amount-input");
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 font-semibold text-xs transition-all shadow-xs cursor-pointer"
                    >
                      Apply +{symbol}
                      {s.extraMonthly}/mo
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="fas fa-lightbulb text-sm" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-sm block">
                    How Extra Payments Reduce Loan Cost
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl">
                    Every extra dollar paid toward principal directly reduces
                    your remaining balance, preventing future interest from
                    compounding on that amount.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection("loan-schedule")}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex-shrink-0 cursor-pointer"
              >
                Review Amortization Table →
              </button>
            </div>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
