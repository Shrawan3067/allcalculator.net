"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useSyncExternalStore,
} from "react";
import CalculatorActions from "@/components/CalculatorActions";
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

/* ——— Helper Formatters ——— */
function fmtCurrency(val: number, decimals = 2): string {
  if (isNaN(val) || !isFinite(val)) return "$0.00";
  return (
    "$" +
    val.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

function fmtShort(val: number): string {
  if (isNaN(val) || !isFinite(val)) return "$0";
  if (val >= 1000000) return "$" + (val / 1000000).toFixed(2) + "M";
  if (val >= 1000) return "$" + (val / 1000).toFixed(1) + "k";
  return fmtCurrency(val, 0);
}

/* ——— Circular Bar Chart (Donut) ——— */
interface CircularBarChartProps {
  principal: number;
  interest: number;
}

function CircularBarChart({ principal, interest }: CircularBarChartProps) {
  const total = principal + interest;
  if (total <= 0) return null;
  const p1 = (principal / total) * 100;
  const p2 = (interest / total) * 100;

  const r = 54;
  const circ = 2 * Math.PI * r;
  const gap = 1.5;
  const d1 = (p1 / 100) * circ;
  const d2 = (p2 / 100) * circ;

  const off1 = 0;
  const off2 = -(d1 + gap * 1.5);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-4 sm:p-5 bg-slate-900/60 rounded-2xl border border-slate-800/80 mt-6">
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
            className="text-slate-800"
          />
          {p1 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#10b981"
              strokeWidth="14"
              strokeDasharray={`${d1 - gap} ${circ - d1 + gap}`}
              strokeDashoffset={off1}
            />
          )}
          {p2 > 0 && (
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#6366f1"
              strokeWidth="14"
              strokeDasharray={`${d2 - gap} ${circ - d2 + gap}`}
              strokeDashoffset={off2}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Total Cost
          </span>
          <span className="text-base font-bold text-white tabular-nums">
            {fmtShort(total)}
          </span>
        </div>
      </div>
      <div className="space-y-3 flex-1 min-w-0 w-full">
        {[
          {
            color: "bg-emerald-500",
            label: "Loan Principal",
            val: principal,
            pct: p1,
          },
          {
            color: "bg-indigo-400",
            label: "Total Interest",
            val: interest,
            pct: p2,
          },
        ]
          .filter((x) => x.pct > 0)
          .map(({ color, label, val, pct }) => (
            <div key={label}>
              <div className="flex justify-between text-xs mb-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`}
                  />
                  <span className="text-slate-300 font-medium">
                    {label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white tabular-nums">
                    {fmtCurrency(val, 0)}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    ({pct.toFixed(0)}%)
                  </span>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800">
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

  // Core Inputs
  const [loanAmount, setLoanAmount] = useState<number>(25000);
  const [interestRate, setInterestRate] = useState<number>(7.5);
  const [termYears, setTermYears] = useState<number>(5);
  const [termMonthsInput, setTermMonthsInput] = useState<number>(60);
  const [termUnit, setTermUnit] = useState<"years" | "months">("years");
  const [paymentFrequency, setPaymentFrequency] = useState<"monthly" | "biweekly">("monthly");

  // Optional Extra Payments
  const [showExtraPayments, setShowExtraPayments] = useState<boolean>(false);
  const [extraMonthly, setExtraMonthly] = useState<number>(0);
  const [extraAnnual, setExtraAnnual] = useState<number>(0);
  const [lumpSum, setLumpSum] = useState<number>(0);
  const [lumpSumMonth, setLumpSumMonth] = useState<number>(12);

  // Amortization Schedule State
  const [scheduleView, setScheduleView] = useState<"annual" | "monthly">("annual");
  const [schedulePage, setSchedulePage] = useState<number>(0);

  // Quick preset options
  const AMOUNT_PRESETS = [10000, 25000, 50000, 75000, 100000];
  const RATE_PRESETS = [5.0, 6.5, 7.5, 9.0, 12.0];
  const YEAR_PRESETS = [2, 3, 4, 5, 6, 7];

  // Update total months when years or months change
  const totalMonths = useMemo(() => {
    return termUnit === "years" ? termYears * 12 : termMonthsInput;
  }, [termUnit, termYears, termMonthsInput]);

  // Base Calculation without extra payments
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

  // Active Calculation with extra payments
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

  // Bi-weekly payment calculations (26 payments per year)
  const biweeklyPayment = useMemo(() => {
    return baseCalc.basePayment / 2;
  }, [baseCalc.basePayment]);

  // Savings Summary from Extra Payments
  const extraSavings = useMemo(() => {
    const interestSaved = Math.max(0, baseCalc.totalInterest - activeCalc.totalInterest);
    const monthsSaved = Math.max(0, baseCalc.actualMonths - activeCalc.actualMonths);
    return {
      interestSaved,
      monthsSaved,
      hasExtra: extraMonthly > 0 || extraAnnual > 0 || lumpSum > 0,
    };
  }, [baseCalc, activeCalc, extraMonthly, extraAnnual, lumpSum]);

  // Annual Schedule Aggregation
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
        Math.max(0, ((loanAmount - lastRow.remainingBalance) / loanAmount) * 100),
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

  // Chart Data: Balance & Cumulative Interest Over Time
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

  // Chart Data: Annual Principal vs Interest
  const annualBarData = useMemo(() => {
    return annualSchedule.map((a) => ({
      year: `Yr ${a.yearNum}`,
      Principal: Math.round(a.principalPaid),
      Interest: Math.round(a.interestPaid),
    }));
  }, [annualSchedule]);

  // Export Amortization Table to CSV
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

  // Payoff date string
  const payoffDateStr = useMemo(() => {
    if (!activeCalc.schedule.length) return "N/A";
    return activeCalc.schedule[activeCalc.schedule.length - 1].dateStr;
  }, [activeCalc.schedule]);

  // Term comparison data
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

  // Extra payment simulator scenarios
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

  // Smooth scroll handler
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Clear extra payments
  const resetExtraPayments = () => {
    setExtraMonthly(0);
    setExtraAnnual(0);
    setLumpSum(0);
    setLumpSumMonth(12);
  };

  return (
    <div className="w-full space-y-12">
      {/* =========================================================================
          TOP HERO GRID: PARAMETERS & IMMEDIATE RESULTS
         ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* ——— LEFT COLUMN: INPUT CONTROLS ——— */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs">
                <i className="fas fa-sliders" aria-hidden="true" />
              </span>
              Loan Parameters
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
              Live Calculate
            </span>
          </div>

          {/* 1. Loan Amount */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="loan-amount-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Loan Amount
              </label>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {fmtCurrency(loanAmount, 0)}
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-base">
                $
              </span>
              <input
                id="loan-amount-input"
                type="number"
                min={500}
                max={5000000}
                step={500}
                value={loanAmount || ""}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setLoanAmount(isNaN(val) ? 0 : val);
                }}
                className="w-full pl-8 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-900 dark:text-white font-semibold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            {/* Slider */}
            <input
              type="range"
              min={1000}
              max={150000}
              step={500}
              value={Math.min(loanAmount, 150000)}
              onChange={(e) => setLoanAmount(parseFloat(e.target.value))}
              aria-label="Loan Amount Slider"
              className="w-full accent-emerald-600 cursor-pointer"
            />

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {AMOUNT_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setLoanAmount(amt)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    loanAmount === amt
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  ${amt >= 1000 ? `${amt / 1000}k` : amt}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Interest Rate */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="interest-rate-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Annual Interest Rate (APR)
              </label>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {interestRate.toFixed(2)}%
              </span>
            </div>

            <div className="relative">
              <input
                id="interest-rate-input"
                type="number"
                min={0}
                max={40}
                step={0.1}
                value={interestRate || ""}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setInterestRate(isNaN(val) ? 0 : val);
                }}
                className="w-full pl-4 pr-9 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-900 dark:text-white font-semibold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-base">
                %
              </span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={1}
              max={25}
              step={0.1}
              value={Math.min(interestRate, 25)}
              onChange={(e) => setInterestRate(parseFloat(e.target.value))}
              aria-label="Interest Rate Slider"
              className="w-full accent-emerald-600 cursor-pointer"
            />

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {RATE_PRESETS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setInterestRate(rate)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    interestRate === rate
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {rate.toFixed(1)}%
                </button>
              ))}
            </div>
          </div>

          {/* 3. Loan Term */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="loan-term-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Loan Term
              </label>
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTermUnit("years")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    termUnit === "years"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  onClick={() => setTermUnit("months")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    termUnit === "months"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Months
                </button>
              </div>
            </div>

            {termUnit === "years" ? (
              <div className="space-y-2">
                <div className="relative">
                  <input
                    id="loan-term-input"
                    type="number"
                    min={1}
                    max={40}
                    step={1}
                    value={termYears || ""}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setTermYears(isNaN(val) ? 1 : val);
                    }}
                    className="w-full pl-4 pr-24 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-900 dark:text-white font-semibold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-semibold text-xs">
                    Years ({termYears * 12} mo)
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
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {YEAR_PRESETS.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTermYears(yr)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition-all ${
                        termYears === yr
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {yr} Yrs
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <input
                    id="loan-term-input"
                    type="number"
                    min={3}
                    max={480}
                    step={1}
                    value={termMonthsInput || ""}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setTermMonthsInput(isNaN(val) ? 1 : val);
                    }}
                    className="w-full pl-4 pr-24 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-900 dark:text-white font-semibold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-semibold text-xs">
                    Months ({(termMonthsInput / 12).toFixed(1)} yr)
                  </span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={120}
                  step={6}
                  value={Math.min(termMonthsInput, 120)}
                  onChange={(e) => setTermMonthsInput(parseInt(e.target.value, 10))}
                  aria-label="Loan Term Months Slider"
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* 4. Payment Frequency */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
              Payment Frequency
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentFrequency("monthly")}
                className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  paymentFrequency === "monthly"
                    ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20 shadow-xs"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                }`}
              >
                <i className="fas fa-calendar-days text-[11px]" aria-hidden="true" />
                <span>Monthly (12/yr)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentFrequency("biweekly")}
                className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  paymentFrequency === "biweekly"
                    ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20 shadow-xs"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                }`}
              >
                <i className="fas fa-calendar-week text-[11px]" aria-hidden="true" />
                <span>Bi-Weekly (26/yr)</span>
              </button>
            </div>
          </div>

          {/* 5. Extra Payments Accordion */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowExtraPayments(!showExtraPayments)}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2"
            >
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px]">
                  <i className="fas fa-plus" aria-hidden="true" />
                </span>
                <span>Extra Payments & Early Payoff</span>
                {extraSavings.hasExtra && (
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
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
              <div className="pt-4 space-y-4 bg-slate-50/90 dark:bg-slate-800/40 p-4 rounded-2xl mt-2 border border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    Accelerate Paydown
                  </span>
                  {extraSavings.hasExtra && (
                    <button
                      type="button"
                      onClick={resetExtraPayments}
                      className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                    >
                      Clear Extra
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="extra-monthly-input"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1"
                  >
                    Extra Monthly Payment ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                      $
                    </span>
                    <input
                      id="extra-monthly-input"
                      type="number"
                      min={0}
                      step={25}
                      value={extraMonthly || ""}
                      onChange={(e) =>
                        setExtraMonthly(Math.max(0, parseFloat(e.target.value) || 0))
                      }
                      placeholder="e.g. 100"
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="extra-annual-input"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1"
                    >
                      Annual Extra ($)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        $
                      </span>
                      <input
                        id="extra-annual-input"
                        type="number"
                        min={0}
                        step={100}
                        value={extraAnnual || ""}
                        onChange={(e) =>
                          setExtraAnnual(Math.max(0, parseFloat(e.target.value) || 0))
                        }
                        placeholder="e.g. 500"
                        className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lump-sum-input"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1"
                    >
                      One-time Lump Sum ($)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        $
                      </span>
                      <input
                        id="lump-sum-input"
                        type="number"
                        min={0}
                        step={500}
                        value={lumpSum || ""}
                        onChange={(e) =>
                          setLumpSum(Math.max(0, parseFloat(e.target.value) || 0))
                        }
                        placeholder="e.g. 2000"
                        className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {lumpSum > 0 && (
                  <div>
                    <label
                      htmlFor="lump-sum-month-input"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1"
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
                        setLumpSumMonth(Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ——— RIGHT COLUMN: HERO RESULTS & QUICK METRICS ——— */}
        <div ref={resultRef} className="lg:col-span-7 space-y-6">
          {/* Main Hero Result Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 lg:p-9 shadow-2xl border border-slate-800">
            {/* Ambient texture / glow */}
            <div
              className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  {paymentFrequency === "monthly"
                    ? "Estimated Monthly Payment"
                    : "Bi-Weekly Payment (Every 2 Wks)"}
                </span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1 rounded-full self-start sm:self-auto">
                  Fixed Rate · {totalMonths} Months
                </span>
              </div>

              {/* Large Payment Value */}
              <div className="flex items-baseline gap-2.5 mb-7">
                <span className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white">
                  {paymentFrequency === "monthly"
                    ? fmtCurrency(activeCalc.basePayment + extraMonthly)
                    : fmtCurrency(biweeklyPayment)}
                </span>
                <span className="text-sm sm:text-base font-semibold text-slate-400">
                  /{paymentFrequency === "monthly" ? "month" : "2 wks"}
                </span>
              </div>

              {/* 4-Stat Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-t border-slate-800/80">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Principal
                  </div>
                  <div className="text-base sm:text-xl font-bold text-white mt-1">
                    {fmtCurrency(loanAmount, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Total Interest
                  </div>
                  <div className="text-base sm:text-xl font-bold text-emerald-400 mt-1">
                    {fmtCurrency(activeCalc.totalInterest, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Total Loan Cost
                  </div>
                  <div className="text-base sm:text-xl font-bold text-white mt-1">
                    {fmtCurrency(activeCalc.totalPaid, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Payoff Date
                  </div>
                  <div className="text-base sm:text-xl font-bold text-white mt-1">
                    {payoffDateStr}
                  </div>
                </div>
              </div>

              {/* Extra Payment Callout Banner */}
              {extraSavings.hasExtra && extraSavings.interestSaved > 0 && (
                <div className="mt-4 p-4 bg-emerald-950/80 border border-emerald-700/80 rounded-2xl flex items-start gap-3.5 text-xs text-emerald-200">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-bolt" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-extrabold text-white text-sm block mb-0.5">
                      Accelerated Payoff Activated!
                    </span>
                    You save{" "}
                    <strong className="text-emerald-300 font-bold">
                      {fmtCurrency(extraSavings.interestSaved)}
                    </strong>{" "}
                    in interest charges and become debt-free{" "}
                    <strong className="text-emerald-300 font-bold">
                      {Math.floor(extraSavings.monthsSaved / 12) > 0
                        ? `${Math.floor(extraSavings.monthsSaved / 12)} years ${extraSavings.monthsSaved % 12} months`
                        : `${extraSavings.monthsSaved} months`}
                    </strong>{" "}
                    earlier than scheduled!
                  </div>
                </div>
              )}

              {/* Circular Bar Chart for Principal & Interest (same as Auto Loan Calculator) */}
              <CircularBarChart
                principal={loanAmount}
                interest={activeCalc.totalInterest}
              />
            </div>
          </div>

          {/* Actions & Section Quick Anchor Navigation */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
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

            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs hover:border-emerald-500 transition-all"
            >
              <i className="fas fa-file-arrow-down text-emerald-600 dark:text-emerald-400 text-sm" aria-hidden="true" />
              <span>Download Schedule CSV</span>
            </button>
          </div>

          {/* Quick Jump Bar to all sections */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 px-1">
              Jump to Detailed Section
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSection("loan-breakdown")}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-xs"
              >
                <i className="fas fa-chart-area mr-1.5 text-emerald-600 dark:text-emerald-400" />
                Breakdown & Charts
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("loan-schedule")}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-xs"
              >
                <i className="fas fa-table-list mr-1.5 text-emerald-600 dark:text-emerald-400" />
                Amortization Schedule
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("loan-comparison")}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-xs"
              >
                <i className="fas fa-scale-balanced mr-1.5 text-emerald-600 dark:text-emerald-400" />
                Term Comparison
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("loan-simulator")}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-xs"
              >
                <i className="fas fa-bolt mr-1.5 text-emerald-600 dark:text-emerald-400" />
                Early Payoff Simulator
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: BREAKDOWN & INTERACTIVE CHARTS
         ========================================================================= */}
      <section
        id="loan-breakdown"
        aria-label="Breakdown and Charts"
        className="scroll-mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <i className="fas fa-chart-pie" aria-hidden="true" />
              <span>Section 1</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Loan Breakdown & Visualizations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Track remaining balance liquidation and interest cost evolution across the full loan lifespan.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            Interactive Charts
          </span>
        </div>

        {/* 2-Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Remaining Balance vs Cumulative Interest */}
          <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Loan Balance & Cumulative Interest Over Time
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Green area represents balance declining to $0
                </p>
              </div>
            </div>

            <div className="h-[270px] w-full">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={balanceChartData}
                    margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="interestGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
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
                      formatter={(val: number | string | readonly (number | string)[] | undefined) => [
                        fmtCurrency(Number(Array.isArray(val) ? val[0] : (val ?? 0)), 0),
                      ]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderRadius: "12px",
                        border: "none",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      name="Remaining Balance"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#balanceGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="interest"
                      name="Cumulative Interest"
                      stroke="#6366f1"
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

          {/* Chart 2: Annual Principal vs Interest Bar Chart */}
          <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Annual Principal vs. Interest Split
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Notice how principal portion increases as interest decreases
                </p>
              </div>
            </div>

            <div className="h-[270px] w-full">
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
                      formatter={(val: number | string | readonly (number | string)[] | undefined) => [
                        fmtCurrency(Number(Array.isArray(val) ? val[0] : (val ?? 0)), 0),
                      ]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderRadius: "12px",
                        border: "none",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                    <Bar
                      dataKey="Principal"
                      stackId="a"
                      fill="#10b981"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="Interest"
                      stackId="a"
                      fill="#6366f1"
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

        {/* 3 Key Takeaways Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              Interest Cost Percentage
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {((activeCalc.totalInterest / activeCalc.totalPaid) * 100).toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Of every dollar you pay back,{" "}
              <strong>
                ${((activeCalc.totalInterest / activeCalc.totalPaid) * 1).toFixed(2)}
              </strong>{" "}
              goes straight to interest.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              Total Scheduled Payments
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {activeCalc.actualMonths}{" "}
              <span className="text-sm font-semibold text-slate-400">payments</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Total repayment lifespan spans {(activeCalc.actualMonths / 12).toFixed(1)} years.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              Total Interest vs. Principal
            </span>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {fmtCurrency(activeCalc.totalInterest, 0)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Relative to your {fmtCurrency(loanAmount, 0)} original borrowing.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: AMORTIZATION SCHEDULE
         ========================================================================= */}
      <section
        id="loan-schedule"
        aria-label="Amortization Schedule"
        className="scroll-mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <i className="fas fa-table-cells" aria-hidden="true" />
              <span>Section 2</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Full Amortization Schedule
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Itemized ledger of each scheduled installment, showing exact principal, interest, and residual balance.
            </p>
          </div>

          {/* View Mode Toggle & CSV Button */}
          <div className="flex items-center flex-wrap gap-2.5">
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setScheduleView("annual")}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  scheduleView === "annual"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-extrabold"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Annual Summary
              </button>
              <button
                type="button"
                onClick={() => setScheduleView("monthly")}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  scheduleView === "monthly"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-extrabold"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Monthly Payments
              </button>
            </div>

            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors shadow-xs"
            >
              <i className="fas fa-download text-[11px]" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Amortization Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-3 px-3.5 sm:px-4">
                  {scheduleView === "annual" ? "Year" : "Payment #"}
                </th>
                {scheduleView === "monthly" && (
                  <th className="py-3 px-3.5 sm:px-4">Date</th>
                )}
                <th className="py-3 px-3.5 sm:px-4">Total Payment</th>
                <th className="py-3 px-3.5 sm:px-4">Principal Paid</th>
                <th className="py-3 px-3.5 sm:px-4">Interest Paid</th>
                {scheduleView === "monthly" && (
                  <th className="py-3 px-3.5 sm:px-4">Extra</th>
                )}
                <th className="py-3 px-3.5 sm:px-4">Remaining Balance</th>
                {scheduleView === "annual" && (
                  <th className="py-3 px-3.5 sm:px-4">Loan Progress</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
              {scheduleView === "annual"
                ? annualSchedule.map((row) => (
                    <tr
                      key={row.yearNum}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-3.5 sm:px-4 font-bold text-slate-900 dark:text-white">
                        Year {row.yearNum}
                      </td>
                      <td className="py-3 px-3.5 sm:px-4 font-semibold">
                        {fmtCurrency(row.totalPaid)}
                      </td>
                      <td className="py-3 px-3.5 sm:px-4 text-emerald-600 dark:text-emerald-400 font-bold">
                        {fmtCurrency(row.principalPaid)}
                      </td>
                      <td className="py-3 px-3.5 sm:px-4 text-indigo-600 dark:text-indigo-400 font-semibold">
                        {fmtCurrency(row.interestPaid)}
                      </td>
                      <td className="py-3 px-3.5 sm:px-4 font-semibold">
                        {fmtCurrency(row.endBalance)}
                      </td>
                      <td className="py-3 px-3.5 sm:px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 sm:w-24 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${row.percentPaid}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-slate-500">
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
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-2.5 px-3.5 sm:px-4 font-bold text-slate-900 dark:text-white">
                          #{row.paymentNumber}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4 text-slate-500 dark:text-slate-400">
                          {row.dateStr}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4 font-semibold">
                          {fmtCurrency(row.payment)}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4 text-emerald-600 dark:text-emerald-400 font-bold">
                          {fmtCurrency(row.principal)}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4 text-indigo-600 dark:text-indigo-400 font-semibold">
                          {fmtCurrency(row.interest)}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4">
                          {row.extraPayment > 0 ? (
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                              +{fmtCurrency(row.extraPayment, 0)}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 sm:px-4 font-semibold">
                          {fmtCurrency(row.remainingBalance)}
                        </td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>

        {/* Monthly Pagination Controls */}
        {scheduleView === "monthly" && activeCalc.schedule.length > 24 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs">
            <span className="text-slate-500 font-medium">
              Showing payments <strong>{schedulePage * 24 + 1}</strong> to{" "}
              <strong>
                {Math.min((schedulePage + 1) * 24, activeCalc.schedule.length)}
              </strong>{" "}
              of <strong>{activeCalc.schedule.length}</strong> total payments
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={schedulePage === 0}
                onClick={() => setSchedulePage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-30 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                ← Prev Page
              </button>
              <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                Page {schedulePage + 1} of {Math.ceil(activeCalc.schedule.length / 24)}
              </span>
              <button
                type="button"
                disabled={(schedulePage + 1) * 24 >= activeCalc.schedule.length}
                onClick={() => setSchedulePage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-30 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Next Page →
              </button>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 3: TERM LENGTH COMPARISON
         ========================================================================= */}
      <section
        id="loan-comparison"
        aria-label="Term Comparison"
        className="scroll-mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <i className="fas fa-scale-balanced" aria-hidden="true" />
              <span>Section 3</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Loan Term Length Comparison
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Evaluating loan terms from 2 to 7 years for {fmtCurrency(loanAmount, 0)} at {interestRate}% APR.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            Trade-off Analysis
          </span>
        </div>

        {/* Responsive Grid of Term Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comparisonData.map((c) => {
            return (
              <div
                key={c.months}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  c.isCurrent
                    ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/25 ring-2 ring-emerald-500/30 shadow-sm"
                    : "border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {c.years} Years ({c.months} mo)
                    </span>
                    {c.isCurrent ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-600 text-white font-bold flex items-center gap-1">
                        <i className="fas fa-check text-[9px]" aria-hidden="true" />
                        Current Selection
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400">
                        Alternative
                      </span>
                    )}
                  </div>

                  {/* Monthly Payment */}
                  <div className="mb-4">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      Monthly Payment
                    </div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                      {fmtCurrency(c.monthlyPayment)}
                      <span className="text-xs font-semibold text-slate-400">/mo</span>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-3 py-3 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                        Total Interest
                      </span>
                      <strong className="text-indigo-600 dark:text-indigo-400 font-bold">
                        {fmtCurrency(c.totalInterest, 0)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                        Total Cost
                      </span>
                      <strong className="text-slate-800 dark:text-slate-200 font-bold">
                        {fmtCurrency(c.totalCost, 0)}
                      </strong>
                    </div>
                  </div>

                  {/* Impact vs Current */}
                  {!c.isCurrent && (
                    <div className="mt-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 text-[11px]">
                      {c.interestDiff < 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                          <i className="fas fa-arrow-down" aria-hidden="true" />
                          Saves {fmtCurrency(Math.abs(c.interestDiff), 0)} in interest, but increases payment by {fmtCurrency(c.paymentDiff, 0)}/mo.
                        </span>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
                          <i className="fas fa-arrow-up" aria-hidden="true" />
                          Lowers payment by {fmtCurrency(Math.abs(c.paymentDiff), 0)}/mo, but adds {fmtCurrency(c.interestDiff, 0)} in interest.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  {c.isCurrent ? (
                    <div className="text-center text-xs font-bold text-emerald-700 dark:text-emerald-300 py-1">
                      Currently Active in Calculator
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setTermUnit("months");
                        setTermMonthsInput(c.months);
                        scrollToSection("loan-amount-input");
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      Apply {c.years}-Year Term
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: EXTRA PAYMENTS & EARLY PAYOFF SIMULATOR
         ========================================================================= */}
      <section
        id="loan-simulator"
        aria-label="Extra Savings Simulator"
        className="scroll-mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <i className="fas fa-bolt" aria-hidden="true" />
              <span>Section 4</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Accelerated Extra Payment Simulator
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Compare how modest monthly principal boosts shave thousands off your loan and advance your debt freedom date.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            100% Principal Impact
          </span>
        </div>

        {/* 5 Scenario Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {simulatorResults.map((s) => (
            <div
              key={s.extraMonthly}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col justify-between hover:border-emerald-400 dark:hover:border-emerald-600 transition-all shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-1 rounded-full">
                    +${s.extraMonthly}/mo
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {s.payoffYears} yrs
                  </span>
                </div>

                <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-1">
                  Saves {fmtCurrency(s.interestSaved, 0)}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  New payment:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {fmtCurrency(s.newPayment)}
                  </strong>
                  /mo
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-2.5 flex items-center gap-1.5">
                  <i className="fas fa-clock-rotate-left text-[11px]" aria-hidden="true" />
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
                  className="w-full py-2 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 font-bold text-xs transition-all shadow-xs"
                >
                  Apply +${s.extraMonthly}/mo
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Educational Callout box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 mt-0.5">
              <i className="fas fa-lightbulb text-sm" aria-hidden="true" />
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-sm block">
                How Extra Payments Reduce Loan Cost
              </span>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl">
                Every extra dollar you pay toward a standard installment loan is deducted directly from the loan principal, preventing future interest from compounding on that portion.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("loan-schedule")}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex-shrink-0"
          >
            Review Amortization Table →
          </button>
        </div>
      </section>
    </div>
  );
}
