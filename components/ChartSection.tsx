"use client";

import { memo } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency, formatCurrencyShort } from "@/utils/currency";

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
];

export const ChartSection = memo(function ChartSection() {
  const incomeCategories = useExpenseStore((state) =>
    state.getCategorySummary("income")
  );
  const expenseCategories = useExpenseStore((state) =>
    state.getCategorySummary("expense")
  );
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = expenseCategories.reduce((sum, c) => sum + c.amount, 0);
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-semibold text-gray-800 dark:text-gray-100 mb-1">
            {data.category}
          </p>
          <p className="text-blue-600 dark:text-blue-400 font-medium">
            {formatCurrency(payload[0].value, defaultCurrency)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            %{((payload[0].value / total) * 100).toFixed(1)}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const gelir = payload.find((p: any) => p.dataKey === "Gelir")?.value || 0;
      const gider = payload.find((p: any) => p.dataKey === "Gider")?.value || 0;
      const net = gelir - gider;

      return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 min-w-[180px]">
          <p className="font-semibold text-gray-800 dark:text-gray-100 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
            {label}
          </p>
          <div className="space-y-2">
            {gelir > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Gelir:</span>
                </div>
                <span className="font-semibold text-green-600 dark:text-green-400">
                  {formatCurrency(gelir, defaultCurrency)}
                </span>
              </div>
            )}
            {gider > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Gider:</span>
                </div>
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {formatCurrency(gider, defaultCurrency)}
                </span>
              </div>
            )}
            {(gelir > 0 || gider > 0) && (
              <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Net:</span>
                <span
                  className={`font-bold ${
                    net >= 0
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {formatCurrency(Math.abs(net), defaultCurrency)} {net >= 0 ? "+" : "-"}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Expense Pie Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Gider Kategorileri
        </h3>
        {expenseCategories.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={expenseCategories}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ category, percent }) => {
                  if (percent < 0.05) return ""; // Küçük değerler için etiket gösterme
                  return `${category}\n${(percent * 100).toFixed(0)}%`;
                }}
                outerRadius={110}
                innerRadius={40}
                fill="#8884d8"
                dataKey="amount"
                paddingAngle={2}
              >
                {expenseCategories.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value, entry: any) => (
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {value}: {formatCurrency(entry.payload?.amount || 0)}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[350px] flex items-center justify-center text-gray-500 dark:text-gray-400">
            Gider verisi bulunmuyor
          </div>
        )}
      </div>

      {/* Income/Expense Bar Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Kategori Bazlı Analiz
        </h3>
        {expenseCategories.length > 0 || incomeCategories.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={(() => {
                const categoryMap = new Map<string, { Gelir: number; Gider: number }>();
                
                expenseCategories.forEach((cat) => {
                  categoryMap.set(cat.category, {
                    Gelir: 0,
                    Gider: cat.amount,
                  });
                });
                
                incomeCategories.forEach((cat) => {
                  const existing = categoryMap.get(cat.category);
                  if (existing) {
                    existing.Gelir = cat.amount;
                  } else {
                    categoryMap.set(cat.category, {
                      Gelir: cat.amount,
                      Gider: 0,
                    });
                  }
                });
                
                // Sadece değeri olan kategorileri göster ve toplam değere göre sırala
                return Array.from(categoryMap.entries())
                  .map(([name, values]) => ({
                    name,
                    ...values,
                    total: values.Gelir + values.Gider,
                  }))
                  .filter((item) => item.total > 0)
                  .sort((a, b) => b.total - a.total)
                  .map(({ total, ...rest }) => rest);
              })()}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fill: "currentColor", fontSize: 12 }}
                interval={0}
              />
              <YAxis
                tick={{ fill: "currentColor", fontSize: 12 }}
                tickFormatter={(value) => formatCurrencyShort(value, defaultCurrency)}
                width={70}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>
                )}
                wrapperStyle={{ paddingTop: "20px" }}
              />
              <Bar
                dataKey="Gider"
                fill="#ef4444"
                radius={[4, 4, 0, 0]}
                name="Gider"
              />
              <Bar
                dataKey="Gelir"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                name="Gelir"
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[400px] flex items-center justify-center text-gray-500 dark:text-gray-400">
            Veri bulunmuyor
          </div>
        )}
      </div>
    </div>
  );
});

