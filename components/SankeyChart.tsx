"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";

export function SankeyChart() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  // Calculate income by category
  const incomeByCategory = new Map<string, number>();
  transactions
    .filter((t) => t.type === "income")
    .forEach((t) => {
      const current = incomeByCategory.get(t.category) || 0;
      incomeByCategory.set(t.category, current + t.amount);
    });

  // Calculate expenses by category
  const expensesByCategory = new Map<string, number>();
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const current = expensesByCategory.get(t.category) || 0;
      expensesByCategory.set(t.category, current + t.amount);
    });

  const totalIncome = Array.from(incomeByCategory.values()).reduce((a, b) => a + b, 0);
  const totalExpense = Array.from(expensesByCategory.values()).reduce((a, b) => a + b, 0);

  if (totalIncome === 0 && totalExpense === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Gelir-Gider Akışı
        </h3>
        <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
          Veri bulunmuyor
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Gelir-Gider Akışı
      </h3>

      <div className="space-y-6">
        {/* Income Section */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Gelir Kaynakları
          </h4>
          <div className="space-y-2">
            {Array.from(incomeByCategory.entries())
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => {
                const percentage = (amount / totalIncome) * 100;
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">{category}</span>
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(amount, defaultCurrency)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-green-500 h-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-800 dark:text-gray-100">Toplam Gelir</span>
              <span className="font-bold text-green-600 dark:text-green-400 text-lg">
                {formatCurrency(totalIncome, defaultCurrency)}
              </span>
            </div>
          </div>
        </div>

        {/* Flow Indicator */}
        <div className="flex items-center justify-center py-4">
          <div className="flex items-center gap-2">
            <div className="w-12 h-1 bg-green-500 rounded" />
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div className="w-12 h-1 bg-red-500 rounded" />
          </div>
        </div>

        {/* Expense Section */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Gider Kategorileri
          </h4>
          <div className="space-y-2">
            {Array.from(expensesByCategory.entries())
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => {
                const percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">{category}</span>
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        {formatCurrency(amount, defaultCurrency)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-red-500 h-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-800 dark:text-gray-100">Toplam Gider</span>
              <span className="font-bold text-red-600 dark:text-red-400 text-lg">
                {formatCurrency(totalExpense, defaultCurrency)}
              </span>
            </div>
          </div>
        </div>

        {/* Balance */}
        <div className="pt-4 border-t-2 border-gray-300 dark:border-gray-600">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-800 dark:text-gray-100 text-lg">Net Bakiye</span>
            <span
              className={`font-bold text-lg ${
                totalIncome - totalExpense >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {formatCurrency(totalIncome - totalExpense, defaultCurrency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

