"use client";

import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function ComparisonReport() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const comparisonData = useMemo(() => {
    const months = eachMonthOfInterval({
      start: subMonths(new Date(), 11),
      end: new Date(),
    });

    return months.map((month) => {
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const monthTransactions = transactions.filter((t) => {
        const date = new Date(t.date);
        return date >= start && date <= end;
      });

      const income = monthTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);
      const expense = monthTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        month: format(month, "MMM yyyy", { locale: tr }),
        income,
        expense,
        balance: income - expense,
      };
    });
  }, [transactions]);

  const currentMonth = comparisonData[comparisonData.length - 1];
  const previousMonth = comparisonData[comparisonData.length - 2];

  const incomeChange =
    previousMonth && previousMonth.income > 0
      ? ((currentMonth.income - previousMonth.income) / previousMonth.income) * 100
      : 0;
  const expenseChange =
    previousMonth && previousMonth.expense > 0
      ? ((currentMonth.expense - previousMonth.expense) / previousMonth.expense) * 100
      : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Karşılaştırmalı Rapor
        </h3>
      </div>

      <div className="space-y-6">
        {/* Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Gelir Değişimi
              </span>
              {incomeChange >= 0 ? (
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <p
              className={`text-2xl font-bold ${
                incomeChange >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {incomeChange >= 0 ? "+" : ""}
              {incomeChange.toFixed(1)}%
            </p>
          </div>

          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Gider Değişimi
              </span>
              {expenseChange <= 0 ? (
                <TrendingDown className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <TrendingUp className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <p
              className={`text-2xl font-bold ${
                expenseChange <= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {expenseChange >= 0 ? "+" : ""}
              {expenseChange.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Comparison Chart */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            12 Aylık Karşılaştırma
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
              <XAxis
                dataKey="month"
                tick={{ fill: "currentColor", fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fill: "currentColor", fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value, defaultCurrency, true)}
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
              <Legend />
              <Bar dataKey="income" fill="#10b981" name="Gelir" />
              <Bar dataKey="expense" fill="#ef4444" name="Gider" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Breakdown */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Aylık Detaylar
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {comparisonData.slice(-6).map((data, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {data.month}
                </span>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-green-600 dark:text-green-400">
                    +{formatCurrency(data.income, defaultCurrency)}
                  </span>
                  <span className="text-sm text-red-600 dark:text-red-400">
                    -{formatCurrency(data.expense, defaultCurrency)}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      data.balance >= 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatCurrency(data.balance, defaultCurrency)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

