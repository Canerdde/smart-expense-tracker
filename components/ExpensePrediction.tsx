"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { predictNextMonthExpense } from "@/utils/aiService";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { useMemo } from "react";

export function ExpensePrediction() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);

  const prediction = useMemo(() => {
    return predictNextMonthExpense(transactions);
  }, [transactions]);

  const currentMonthExpense = useMemo(() => {
    const now = new Date();
    const currentMonth = transactions.filter(
      (t) =>
        t.type === "expense" &&
        new Date(t.date).getMonth() === now.getMonth() &&
        new Date(t.date).getFullYear() === now.getFullYear()
    );
    return currentMonth.reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const change = prediction.predicted - currentMonthExpense;
  const changePercent = currentMonthExpense > 0 
    ? ((change / currentMonthExpense) * 100).toFixed(1)
    : "0";

  if (prediction.predicted === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Harcama Tahmini
        </h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Tahmin için yeterli veri bulunmuyor
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Gelecek Ay Harcama Tahmini
      </h3>

      <div className="space-y-6">
        {/* Main Prediction */}
        <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Tahmini Harcama
            </span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                %{prediction.confidence} güven
              </span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">
            {formatCurrency(prediction.predicted, defaultCurrency)}
          </p>

          {/* Change Indicator */}
          {currentMonthExpense > 0 && (
            <div className="mt-4 pt-4 border-t border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Bu aya göre değişim
                </span>
                <div className={`flex items-center gap-2 ${change >= 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
                  {change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span className="font-semibold">
                    {change >= 0 ? "+" : ""}
                    {formatCurrency(Math.abs(change), defaultCurrency)} ({changePercent}%)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        {prediction.breakdown.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Kategori Bazlı Tahmin
            </h4>
            <div className="space-y-2">
              {prediction.breakdown.slice(0, 5).map((item) => {
                const percentage = (item.amount / prediction.predicted) * 100;
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">{item.category}</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {formatCurrency(item.amount, defaultCurrency)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-500 h-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Warning if prediction is high */}
        {change > currentMonthExpense * 0.2 && currentMonthExpense > 0 && (
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-orange-800 dark:text-orange-200">
                Artış Uyarısı
              </p>
              <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                Gelecek ay harcamalarınızın %{changePercent} artması bekleniyor. Bütçenizi gözden geçirmenizi öneririz.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

