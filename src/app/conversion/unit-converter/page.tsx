import type { Metadata } from "next";
import Link from "next/link";
import { getRelatedCalculators } from "@/data/calculators";
import UnitConverterPage from "./unit_converterClient";
import UnitConverterArticle from "./unit_converter_article";

export const metadata: Metadata = {
  alternates: {
    canonical: "/conversion/unit-converter",
  },
  title: "Unit Converter – Length, Weight, Temperature & More",
  description:
    "Free online unit converter for length, weight, temperature, volume, area, speed, and more. Convert units instantly with accurate and easy-to-use calculations.",
};

const RELATED = getRelatedCalculators("unit-converter").slice(0, 8);

export default function Page() {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 pb-16">
      <header className="mb-6 sm:mb-8 max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50/90 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 mb-3">
          <i className="fas fa-sliders text-[10px]" aria-hidden="true" />
          <span>6 Measurement Categories • Instant Precision</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 flex items-center justify-center flex-shrink-0">
            <i className="fas fa-exchange-alt text-base sm:text-lg" aria-hidden="true" />
          </span>
          <span>
            Unit <span className="text-indigo-600 dark:text-indigo-400">Converter</span>
          </span>
        </h1>

        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Convert measurements instantly across length, weight, temperature, area, volume, and speed. View live results and compare every equivalent unit side by side.
        </p>
      </header>

      <main className="space-y-12 sm:space-y-16">
        <section aria-label="Unit Converter Calculator">
          <UnitConverterPage />
        </section>

        <UnitConverterArticle />

        <section aria-label="Related Calculators" className="pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Related Calculators
            </h2>
            <Link
              href="/conversion"
              className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5"
            >
              <span>All conversion tools</span>
              <i className="fas fa-arrow-right text-[11px]" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {RELATED.map((calc) => (
              <li key={calc.href}>
                <Link
                  href={calc.href}
                  className="group flex items-center justify-between px-4 py-3.5 bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 text-slate-800 dark:text-slate-100 text-sm font-semibold shadow-xs hover:border-indigo-400/80 dark:hover:border-indigo-500/70 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-md transition-all duration-150"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <i className={`fas ${calc.icon} text-xs`} aria-hidden="true" />
                    </span>
                    <span className="truncate">{calc.name}</span>
                  </span>

                  <i
                    className="fas fa-chevron-right text-[11px] text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0"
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
