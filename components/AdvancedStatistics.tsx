"use client";

import { TrendingUp, TrendingDown, BarChart3, PieChart } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from "recharts";

export function AdvancedStatistics() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const stats = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const amounts = expenses.map((t) => t.amount).sort((a, b) => a - b);

    // Percentiles
    const getPercentile = (arr: number[], percentile: number) => {
      const index = Math.ceil((percentile / 100) * arr.length) - 1;
      return arr[index] || 0;
    };

    // Category correlation
    const categoryTotals = new Map<string, number>();
    expenses.forEach((t) => {
      const current = categoryTotals.get(t.category) || 0;
      categoryTotals.set(t.category, current + t.amount);
    });

    // Spending velocity (daily average)
    const days = new Set(expenses.map((t) => new Date(t.date).toDateString())).size;
    const dailyAverage = days > 0 ? expenses.reduce((sum, t) => sum + t.amount, 0) / days : 0;

    // Correlation analysis (simplified)
    const categoryFrequency = new Map<string, number>();
    expenses.forEach((t) => {
      const current = categoryFrequency.get(t.category) || 0;
      categoryFrequency.set(t.category, current + 1);
    });

    return {
      percentiles: {
        p25: getPercentile(amounts, 25),
        p50: getPercentile(amounts, 50),
        p75: getPercentile(amounts, 75),
        p90: getPercentile(amounts, 90),
        p95: getPercentile(amounts, 95),
      },
      categoryTotals: Array.from(categoryTotals.entries())
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount),
      dailyAverage,
      categoryFrequency: Array.from(categoryFrequency.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
    };
  }, [transactions]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Gelişmiş İstatistikler
        </h3>
      </div>

      <div className="space-y-6">
        {/* Percentiles */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Harcama Yüzdelik Dilimleri
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(stats.percentiles).map(([key, value]) => (
              <div
                key={key}
                className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center"
              >
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {key.toUpperCase()}
                </p>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
                  {formatCurrency(value, defaultCurrency)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Average */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Ortalama Günlük Harcama
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">
                {formatCurrency(stats.dailyAverage, defaultCurrency)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Category Distribution */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Kategori Dağılımı
          </h4>
          <ResponsiveContainer width="100%" height={250}>
            <RechartsPieChart>
              <Pie
                data={stats.categoryTotals.slice(0, 6)}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ category, percent }) =>
                  `${category} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="amount"
              >
                {stats.categoryTotals.slice(0, 6).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => formatCurrency(value, defaultCurrency)}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Categories */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            En Çok Harcama Yapılan Kategoriler
          </h4>
          <div className="space-y-2">
            {stats.categoryTotals.slice(0, 5).map((item, index) => {
              const total = stats.categoryTotals.reduce((sum, c) => sum + c.amount, 0);
              const percentage = (item.amount / total) * 100;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {item.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {formatCurrency(item.amount, defaultCurrency)}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                        (%{percentage.toFixed(1)})
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

