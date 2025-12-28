"use client";

import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrencyShort } from "@/utils/currency";

interface AreaChartProps {
  period: "monthly" | "weekly";
  months?: number;
}

export function AreaChart({ period, months = 6 }: AreaChartProps) {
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
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Zaman Serisi Analizi
      </h3>

      {trendData.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <RechartsAreaChart
            data={trendData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            <Area
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              fillOpacity={1}
              fill="url(#colorIncome)"
              name="Gelir"
            />
            <Area
              type="monotone"
              dataKey="expense"
              stroke="#ef4444"
              fillOpacity={1}
              fill="url(#colorExpense)"
              name="Gider"
            />
          </RechartsAreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[400px] flex items-center justify-center text-gray-500 dark:text-gray-400">
          Veri bulunmuyor
        </div>
      )}
    </div>
  );
}

