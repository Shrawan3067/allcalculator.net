import type { Metadata } from "next";
import Link from "next/link";
import { getRelatedCalculators } from "@/data/calculators";
import CreditUnionLoanCalculatorClient from "./credit_union_loan_calculatorClient";
import CreditUnionLoanCalculatorArticle from "./credit_union_loan_calculator_article";

export const metadata: Metadata = {
  alternates: {
    canonical: "/finance/credit-union-loan-calculator",
  },
  title: "Credit Union Loan Calculator | Estimate Your Monthly Payments",
  description:
    "Estimate your monthly payments for loans from your local credit union. Discover how lower credit union rates can save you money compared to big banks.",
};

const RELATED = getRelatedCalculators("credit-union-loan-calculator").slice(0, 8);

export default function Page() {
  return (
    <div className="w-full mx-auto px-4 sm:px-8 pb-16">
      <main>
        {/* ——— HERO HEADER ——— */}
        <header className="relative max-w-7xl w-full min-w-0 mx-auto pt-6 pb-4 mb-8 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 sm:gap-3">
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center text-base sm:text-lg shadow-sm flex-shrink-0">
                <i className="fas fa-handshake" aria-hidden="true" />
              </span>
              <span>Credit Union Loan Calculator</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Use this Credit Union Loan Calculator to estimate loan payments, interest costs, and repayment schedules. Compare borrowing options and understand the affordability of loans offered through credit unions and other lending institutions.
            </p>
          </div>
        </header>

        <section>
          <CreditUnionLoanCalculatorClient />
        </section>

        <CreditUnionLoanCalculatorArticle />

        <section>
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-3">
            Related Calculators
          </h3>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RELATED.map((calc) => (
              <li key={calc.href}>
                <Link
                  href={calc.href}
                  className="flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 rounded-xl border-[1.5px] border-gray-200 dark:border-gray-700 text-slate-800 dark:text-slate-100 text-sm font-medium hover:border-emerald-400 dark:hover:border-emerald-600 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:shadow-md transition-all duration-150"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <i
                      className={`fas ${calc.icon} text-emerald-500 text-xs flex-shrink-0`}
                      aria-hidden="true"
                    />

                    <span className="truncate">{calc.name}</span>
                  </span>

                  <i
                    className="fas fa-arrow-right text-xs text-slate-300 dark:text-slate-800"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
