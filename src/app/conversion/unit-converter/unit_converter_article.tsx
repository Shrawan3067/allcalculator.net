import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export default function UnitConverterArticle() {
  return (
    <article
      className={`w-full max-w-4xl mx-auto px-5 py-7 sm:p-10 lg:p-12 rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/90 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] text-base sm:text-[17px] leading-relaxed font-sans text-slate-700 dark:text-slate-200 ${inter.variable}`}
    >
      <style>{`
        .article-root { font-family: var(--font-inter), sans-serif; }
        .article-dropcap::first-letter {
          font-family: var(--font-inter), sans-serif;
          font-size: 3.75rem;
          font-weight: 800;
          float: left;
          line-height: 0.82;
          margin-right: 0.14em;
          margin-top: 0.06em;
          color: #4f46e5;
        }
        .dark .article-dropcap::first-letter {
          color: #818cf8;
        }
        @media (max-width: 639px) {
          .article-dropcap::first-letter {
            font-size: 3rem;
            margin-right: 0.12em;
          }
        }
      `}</style>

      <div className="article-root">
        <header className="mb-8 sm:mb-10 pb-8 border-b border-slate-200/80 dark:border-slate-800 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-[11px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
            Conversion • Units &amp; Measurement
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight tracking-tight mt-4 mb-3 text-slate-900 dark:text-slate-100">
            Unit Converter: Convert Between Different Units
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium tracking-wide uppercase max-w-2xl mx-auto">
            A comprehensive guide to unit conversion for length, weight, volume, and more
          </p>
          <div className="mt-6 w-16 border-t-2 border-indigo-600 dark:border-indigo-400 mx-auto" />
        </header>

        <section className="mb-8 sm:mb-10 space-y-5 text-slate-700 dark:text-slate-200">
          <p className="article-dropcap">
            Unit conversion is fundamental to science, engineering, cooking, construction,
            and countless everyday activities. Different countries and industries use
            different measurement systems, making the ability to convert between units
            essential for accurate communication and calculation.
          </p>
          <p>
            A Unit Converter provides instant conversions between various units of
            measurement including length, weight, volume, area, speed, and more. This
            tool is invaluable for students, engineers, cooks, travelers, and anyone
            working with measurements across different systems.
          </p>
          <p>
            Understanding unit conversions helps you follow recipes from different
            countries, work with international specifications, and communicate measurements
            accurately in professional settings.
          </p>
        </section>

        <hr className="border-slate-200/80 dark:border-slate-800 my-8 sm:my-10" />

        <section className="mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 leading-snug">
            Common Unit Conversions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 border-l-4 border-l-indigo-600 dark:border-l-indigo-400">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2.5">
                Length
              </h3>
              <ul className="space-y-1.5 font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums">
                <li>1 inch = 2.54 centimeters</li>
                <li>1 foot = 0.3048 meters</li>
                <li>1 mile = 1.609 kilometers</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 border-l-4 border-l-indigo-600 dark:border-l-indigo-400">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2.5">
                Weight
              </h3>
              <ul className="space-y-1.5 font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums">
                <li>1 ounce = 28.35 grams</li>
                <li>1 pound = 0.4536 kilograms</li>
                <li>1 kilogram = 2.205 pounds</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 border-l-4 border-l-indigo-600 dark:border-l-indigo-400">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2.5">
                Volume
              </h3>
              <ul className="space-y-1.5 font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums">
                <li>1 gallon (US) = 3.785 liters</li>
                <li>1 quart = 0.946 liters</li>
                <li>1 cup = 236.6 milliliters</li>
              </ul>
            </div>
          </div>
        </section>

        <hr className="border-slate-200/80 dark:border-slate-800 my-8 sm:my-10" />

        <section className="mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 leading-snug">
            Metric vs. Imperial Systems
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                Metric System
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Based on powers of 10, making calculations simpler. Used by most countries
                worldwide. Units include meters, grams, and liters.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                Imperial System
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Based on historical measurements with complex conversion factors. Primarily
                used in the United States. Units include feet, pounds, and gallons.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                Conversion
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Converting between systems requires specific conversion factors. Our
                calculator handles these automatically for accuracy.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-slate-200/80 dark:border-slate-800 my-8 sm:my-10" />

        <section className="mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-5 leading-snug">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border-y border-slate-200/80 dark:border-slate-800">
            {[
              {
                q: "Why do different countries use different systems?",
                a: "Historical and cultural factors led to different measurement systems. The metric system was developed to create a universal standard, but some countries retained their traditional systems.",
              },
              {
                q: "Is the metric system more accurate?",
                a: "Both systems are equally accurate. The metric system is often considered easier to use due to its base-10 structure, but accuracy depends on measurement precision, not the system used.",
              },
              {
                q: "How do I convert between units not listed?",
                a: "Use the conversion factor between the units. Multiply your value by the conversion factor to get the result in the target unit.",
              },
              {
                q: "Are US and UK measurements the same?",
                a: "No, there are differences. For example, US and UK gallons are different sizes. Always verify which system you're working with for accurate conversions.",
              },
            ].map((faq, i) => (
              <div key={i} className="py-4 sm:py-5">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-900/60 p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-2 leading-snug">
            Conclusion
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
            Use the Unit Converter for quick, accurate conversions between different
            measurement systems. Understanding unit conversions is essential for
            science, engineering, cooking, and everyday life.
          </p>
        </section>
      </div>
    </article>
  );
}
