"use client";

import { lazy, Suspense } from "react";

// Lazy load heavy chart components
const ChartSectionLazy = lazy(() =>
  import("@/components/ChartSection").then((mod) => ({ default: mod.ChartSection }))
);

const TrendChartLazy = lazy(() =>
  import("@/components/TrendChart").then((mod) => ({ default: mod.TrendChart }))
);

const AreaChartLazy = lazy(() =>
  import("@/components/AreaChart").then((mod) => ({ default: mod.AreaChart }))
);

export function LazyChartSection() {
  return (
    <Suspense
      fallback={
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-pulse">
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      }
    >
      <ChartSectionLazy />
    </Suspense>
  );
}

export function LazyTrendChart({ period, months }: { period: "monthly" | "weekly" | "yearly"; months?: number }) {
  return (
    <Suspense
      fallback={
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-pulse">
          <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      }
    >
      <TrendChartLazy period={period} months={months} />
    </Suspense>
  );
}

export function LazyAreaChart({ period, months }: { period: "monthly" | "weekly"; months?: number }) {
  return (
    <Suspense
      fallback={
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-pulse">
          <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      }
    >
      <AreaChartLazy period={period} months={months} />
    </Suspense>
  );
}

