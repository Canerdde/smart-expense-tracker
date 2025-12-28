"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrencyShort } from "@/utils/currency";

interface TrendChartProps {
  period: "monthly" | "weekly" | "yearly";
  months?: number;
}

export function TrendChart({ period, months = 12 }: TrendChartProps) {
  const trendData = useExpenseStore((state) => state.getTrendData(period, months));
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-semibold text-gray-800 dark:text-gray-100 mb-2">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {entry.name}:
                  </span>
                </div>
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {formatCurrencyShort(entry.value, defaultCurrency)}
                </span>
              </div>
            ))}
            {payload.length === 2 && (
              <div className="pt-2 mt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Net:
                  </span>
                  <span
                    className={`font-bold ${
                      payload[0].value - payload[1].value >= 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatCurrencyShort(
                      Math.abs(payload[0].value - payload[1].value),
                      defaultCurrency
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Calculate growth percentages
  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const incomeGrowth =
    trendData.length > 1
      ? calculateGrowth(trendData[trendData.length - 1].income, trendData[trendData.length - 2].income)
      : 0;
  const expenseGrowth =
    trendData.length > 1
      ? calculateGrowth(trendData[trendData.length - 1].expense, trendData[trendData.length - 2].expense)
      : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Trend Analizi
        </h3>
        <div className="flex items-center gap-4 text-sm">
          {incomeGrowth !== 0 && (
            <div className="flex items-center gap-1">
              <span className="text-gray-600 dark:text-gray-400">Gelir:</span>
              <span
                className={`font-semibold ${
                  incomeGrowth >= 0
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {incomeGrowth >= 0 ? "+" : ""}
                {incomeGrowth.toFixed(1)}%
              </span>
            </div>
          )}
          {expenseGrowth !== 0 && (
            <div className="flex items-center gap-1">
              <span className="text-gray-600 dark:text-gray-400">Gider:</span>
              <span
                className={`font-semibold ${
                  expenseGrowth >= 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-600 dark:text-green-400"
                }`}
              >
                {expenseGrowth >= 0 ? "+" : ""}
                {expenseGrowth.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {trendData.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
            <XAxis
              dataKey="period"
              tick={{ fill: "currentColor", fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
              <YAxis
                tick={{ fill: "currentColor", fontSize: 12 }}
                tickFormatter={(value) => formatCurrencyShort(value, defaultCurrency)}
                width={70}
              />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => (
                <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>
              )}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: "#10b981", r: 4 }}
              activeDot={{ r: 6 }}
              name="Gelir"
            />
            <Line
              type="monotone"
              dataKey="expense"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ fill: "#ef4444", r: 4 }}
              activeDot={{ r: 6 }}
              name="Gider"
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "#3b82f6", r: 4 }}
              activeDot={{ r: 6 }}
              name="Bakiye"
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[400px] flex items-center justify-center text-gray-500 dark:text-gray-400">
          Veri bulunmuyor
        </div>
      )}
    </div>
  );
}

