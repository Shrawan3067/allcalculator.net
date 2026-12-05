'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import CalculatorActions from '@/components/CalculatorActions';

type Category = 'length' | 'mass' | 'temperature' | 'area' | 'volume' | 'speed';

interface UnitDef {
  name: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const UNITS: Record<Category, { label: string; icon: string; units: UnitDef[] }> = {
  length: {
    label: 'Length',
    icon: 'fa-ruler-combined',
    units: [
      { name: 'Meter (m)', toBase: (v) => v, fromBase: (v) => v },
      { name: 'Kilometer (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { name: 'Centimeter (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { name: 'Millimeter (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { name: 'Mile (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { name: 'Yard (yd)', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { name: 'Foot (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { name: 'Inch (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  mass: {
    label: 'Mass / Weight',
    icon: 'fa-weight-hanging',
    units: [
      { name: 'Kilogram (kg)', toBase: (v) => v, fromBase: (v) => v },
      { name: 'Gram (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { name: 'Milligram (mg)', toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
      { name: 'Pound (lb)', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
      { name: 'Ounce (oz)', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
      { name: 'Metric Ton (t)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    ],
  },
  temperature: {
    label: 'Temperature',
    icon: 'fa-temperature-half',
    units: [
      { name: 'Celsius (°C)', toBase: (v) => v + 273.15, fromBase: (v) => v - 273.15 },
      { name: 'Fahrenheit (°F)', toBase: (v) => ((v + 459.67) * 5) / 9, fromBase: (v) => (v * 9) / 5 - 459.67 },
      { name: 'Kelvin (K)', toBase: (v) => v, fromBase: (v) => v },
    ],
  },
  area: {
    label: 'Area',
    icon: 'fa-vector-square',
    units: [
      { name: 'Square Meter (m²)', toBase: (v) => v, fromBase: (v) => v },
      { name: 'Square Kilometer (km²)', toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
      { name: 'Square Foot (ft²)', toBase: (v) => v * 0.0929, fromBase: (v) => v / 0.0929 },
      { name: 'Acre', toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
      { name: 'Hectare (ha)', toBase: (v) => v * 1e4, fromBase: (v) => v / 1e4 },
    ],
  },
  volume: {
    label: 'Volume',
    icon: 'fa-flask',
    units: [
      { name: 'Liter (L)', toBase: (v) => v, fromBase: (v) => v },
      { name: 'Milliliter (mL)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { name: 'Cubic Meter (m³)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { name: 'Gallon (US)', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
      { name: 'Fluid Ounce (fl oz)', toBase: (v) => v * 0.0295735, fromBase: (v) => v / 0.0295735 },
      { name: 'Cup (US)', toBase: (v) => v * 0.236588, fromBase: (v) => v / 0.236588 },
    ],
  },
  speed: {
    label: 'Speed',
    icon: 'fa-gauge-high',
    units: [
      { name: 'Meters/Second (m/s)', toBase: (v) => v, fromBase: (v) => v },
      { name: 'Kilometers/Hour (km/h)', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { name: 'Miles/Hour (mph)', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { name: 'Knot', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
};

const QUICK_VALUES = ['1', '10', '100', '1000'] as const;

function extractUnitSymbol(name: string): string {
  const match = /\(([^)]+)\)$/.exec(name);
  return match ? match[1] : name;
}

function formatNumber(raw: number): string {
  if (!Number.isFinite(raw)) return '—';
  const n = Object.is(raw, -0) || Math.abs(raw) < 1e-12 ? 0 : raw;
  if (n === 0) return '0';

  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-6) {
    return Number(n.toPrecision(7))
      .toExponential()
      .replace(/\.?0+(e[+-]?\d+)$/i, '$1');
  }

  const normalized = Number(n.toPrecision(8));
  const [intPart, decPart] = String(normalized).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function SectionCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] ${className}`}
    >
      {children}
    </div>
  );
}

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>('length');
  const [fromUnit, setFromUnit] = useState(0);
  const [toUnit, setToUnit] = useState(1);
  const [value, setValue] = useState('1');
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const activeCategory = UNITS[category];
  const units = activeCategory.units;
  const fromU = units[fromUnit] ?? units[0];
  const toU = units[toUnit] ?? units[1] ?? units[0];

  const trimmed = value.trim();
  const numVal = trimmed === '' ? NaN : Number(trimmed);
  const hasValidValue = Number.isFinite(numVal);

  const result = hasValidValue ? toU.fromBase(fromU.toBase(numVal)) : null;
  const formattedResult = result !== null ? formatNumber(result) : null;
  const fromSym = extractUnitSymbol(fromU.name);
  const toSym = extractUnitSymbol(toU.name);

  const unitOneForward = toU.fromBase(fromU.toBase(1));
  const unitOneReverse = fromU.fromBase(toU.toBase(1));
  const relationOp = category === 'temperature' ? '→' : '=';

  const handleCategoryChange = (nextCategory: Category) => {
    setCategory(nextCategory);
    setFromUnit(0);
    setToUnit(1);
    setCopied(false);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setCopied(false);
  };

  const handleReset = () => {
    setFromUnit(0);
    setToUnit(1);
    setValue('1');
    setCopied(false);
  };

  const handleCopy = async () => {
    if (formattedResult === null || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(`${formattedResult} ${toSym}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write unavailable in non-secure contexts
    }
  };

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      {/* Category Selector */}
      <nav aria-label="Unit measurement categories" className="flex flex-wrap gap-2">
        {(Object.entries(UNITS) as [Category, { label: string; icon: string; units: UnitDef[] }][]).map(
          ([key, cat]) => {
            const isActive = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCategoryChange(key)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'bg-white/95 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                <i className={`fas ${cat.icon} text-xs opacity-90`} aria-hidden="true" />
                <span>{cat.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-md font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {cat.units.length}
                </span>
              </button>
            );
          }
        )}
      </nav>

      {/* Main Converter & Live Comparison Grid */}
      <div ref={resultRef} className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left: Primary Converter */}
        <SectionCard className="lg:col-span-7 p-5 sm:p-6 lg:p-7 space-y-5">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <i className={`fas ${activeCategory.icon} text-xs`} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {activeCategory.label} Converter
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time bidirectional conversion
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100/80 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
            >
              <i className="fas fa-rotate-left text-[11px]" aria-hidden="true" />
              Reset
            </button>
          </div>

          {/* Value Input + Quick Presets */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="unit-value-input"
                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Value to Convert
              </label>

              <div className="flex items-center gap-1.5">
                {QUICK_VALUES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setValue(preset)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer ${
                      value === preset
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-300'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <input
                id="unit-value-input"
                type="number"
                step="any"
                inputMode="decimal"
                placeholder="Enter a value..."
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full pl-4 pr-20 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 text-lg sm:text-xl font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                {fromSym}
              </span>
            </div>
          </div>

          {/* From / Swap / To Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
            <div>
              <label
                htmlFor="unit-from-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                From
              </label>
              <div className="relative">
                <select
                  id="unit-from-select"
                  value={fromUnit}
                  onChange={(e) => {
                    setFromUnit(Number(e.target.value));
                    setCopied(false);
                  }}
                  className="w-full pl-3.5 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-800 dark:text-slate-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 appearance-none cursor-pointer transition-all"
                >
                  {units.map((u, i) => (
                    <option key={u.name} value={i}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <i
                  className="fas fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap From and To units"
              title="Swap units"
              className="w-full sm:w-11 h-10 sm:h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:border-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:border-indigo-600 dark:hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <i className="fas fa-right-left text-xs rotate-90 sm:rotate-0" aria-hidden="true" />
              <span className="sm:hidden text-xs font-semibold">Swap Units</span>
            </button>

            <div>
              <label
                htmlFor="unit-to-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                To
              </label>
              <div className="relative">
                <select
                  id="unit-to-select"
                  value={toUnit}
                  onChange={(e) => {
                    setToUnit(Number(e.target.value));
                    setCopied(false);
                  }}
                  className="w-full pl-3.5 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-800 dark:text-slate-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 appearance-none cursor-pointer transition-all"
                >
                  {units.map((u, i) => (
                    <option key={u.name} value={i}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <i
                  className="fas fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Hero Conversion Result Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-blue-600 dark:from-indigo-950 dark:via-slate-900 dark:to-indigo-900/70 p-5 sm:p-6 text-white shadow-lg shadow-indigo-950/15 dark:border dark:border-indigo-500/20">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs sm:text-sm font-medium text-indigo-100/90 tabular-nums">
                {hasValidValue ? `${formatNumber(numVal)} ${fromU.name} =` : 'Enter a valid number'}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                disabled={formattedResult === null}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} text-[11px]`} aria-hidden="true" />
                {copied ? 'Copied!' : 'Copy Result'}
              </button>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <div className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight tabular-nums break-all leading-tight">
                {formattedResult ?? '—'}
              </div>
              <div className="text-sm sm:text-base font-semibold text-indigo-100/95">{toU.name}</div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-indigo-100/85 tabular-nums">
              <span>
                1 {fromSym} {relationOp} {formatNumber(unitOneForward)} {toSym}
              </span>
              <span>
                1 {toSym} {relationOp} {formatNumber(unitOneReverse)} {fromSym}
              </span>
            </div>
          </div>
        </SectionCard>

        {/* Right: Quick All-Units Comparison */}
        <SectionCard className="lg:col-span-5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-slate-100 dark:border-slate-800/80">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                All {activeCategory.label} Equivalents
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any unit to set it as target
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
              {units.length} units
            </span>
          </div>

          <div className="space-y-2">
            {units.map((u, idx) => {
              const converted = hasValidValue ? u.fromBase(fromU.toBase(numVal)) : null;
              const isFrom = idx === fromUnit;
              const isTo = idx === toUnit;

              return (
                <button
                  key={u.name}
                  type="button"
                  onClick={() => {
                    setToUnit(idx);
                    setCopied(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isTo
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/45 border-indigo-400/70 dark:border-indigo-500/60 shadow-xs'
                      : isFrom
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/70 dark:border-emerald-700/50'
                        : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                      {u.name}
                    </span>
                    {isFrom && (
                      <span className="flex-shrink-0 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase">
                        From
                      </span>
                    )}
                    {isTo && (
                      <span className="flex-shrink-0 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase">
                        To
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs sm:text-sm font-bold tabular-nums text-right break-all ${
                      isTo
                        ? 'text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {converted !== null ? formatNumber(converted) : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Save / Export / Share Actions + Back Link */}
      <CalculatorActions
        calculatorId="unit-converter"
        calculatorName="Unit Converter"
        inputData={{
          category: activeCategory.label,
          value: hasValidValue ? numVal : value,
          fromUnit: fromU.name,
          toUnit: toU.name,
        }}
        resultData={{
          result: formattedResult ?? '—',
          unit: toU.name,
          equation: hasValidValue
            ? `${formatNumber(numVal)} ${fromSym} = ${formattedResult} ${toSym}`
            : '',
        }}
        resultRef={resultRef}
      />

      <div className="pt-1 flex justify-center">
        <Link
          href="/conversion"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all"
        >
          <i className="fas fa-arrow-left text-xs" aria-hidden="true" />
          All Conversion Calculators
        </Link>
      </div>
    </div>
  );
}
