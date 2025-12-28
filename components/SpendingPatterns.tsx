"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { detectSpendingPatterns } from "@/utils/aiService";
import { Calendar, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function SpendingPatterns() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const patterns = useMemo(() => {
    return detectSpendingPatterns(transactions);
  }, [transactions]);

  if (patterns.weeklyPattern.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Harcama Kalıpları
        </h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Kalıp tespiti için yeterli veri bulunmuyor
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Harcama Kalıpları
        </h3>
      </div>

      <div className="space-y-6">
        {/* Weekly Pattern */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Haftalık Harcama Dağılımı
          </h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={patterns.weeklyPattern}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
              <XAxis
                dataKey="day"
                tick={{ fill: "currentColor", fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fill: "currentColor", fontSize: 12 }}
                tickFormatter={(value) => {
                  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
                  return value.toString();
                }}
                width={70}
              />
              <Tooltip
                formatter={(value: number) => formatCurrency(value, defaultCurrency)}
                contentStyle={{
                  backgroundColor: "var(--background)",
                  border: "1px solid var(--foreground)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="avgAmount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Spending Days */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            En Çok Harcama Yapılan Günler
          </h4>
          <div className="space-y-2">
            {patterns.weeklyPattern.slice(0, 3).map((pattern, index) => (
              <div
                key={pattern.day}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                      {index + 1}
                    </span>
                  </div>
                  <span className="font-medium text-gray-800 dark:text-gray-100">
                    {pattern.day}
                  </span>
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {formatCurrency(pattern.avgAmount, defaultCurrency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Patterns */}
        {patterns.categoryPatterns.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              En Sık Harcama Yapılan Kategoriler
            </h4>
            <div className="space-y-2">
              {patterns.categoryPatterns.slice(0, 5).map((pattern) => (
                <div
                  key={pattern.category}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {pattern.category}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      ({pattern.frequency} kez)
                    </span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-gray-100">
                    {formatCurrency(pattern.avgAmount, defaultCurrency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

