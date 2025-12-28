"use client";

import { TrendingUp, TrendingDown, Minus, Award, Calendar, DollarSign } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency, formatCurrencyShort } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";

export function StatisticsPanel() {
  const statistics = useExpenseStore((state) => state.getStatistics());
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy", { locale: tr });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Gelişmiş İstatistikler
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {/* Ortalama Harcamalar */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h4 className="font-semibold text-gray-700 dark:text-gray-300">Ortalama Günlük</h4>
          </div>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatCurrencyShort(statistics.averageDaily, defaultCurrency)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
            <h4 className="font-semibold text-gray-700 dark:text-gray-300">Ortalama Haftalık</h4>
          </div>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrencyShort(statistics.averageWeekly, defaultCurrency)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h4 className="font-semibold text-gray-700 dark:text-gray-300">Ortalama Aylık</h4>
          </div>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {formatCurrencyShort(statistics.averageMonthly, defaultCurrency)}
          </p>
        </div>
      </div>

      {/* Trend */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {statistics.trend === "increasing" ? (
              <TrendingUp className="w-6 h-6 text-red-500" />
            ) : statistics.trend === "decreasing" ? (
              <TrendingDown className="w-6 h-6 text-green-500" />
            ) : (
              <Minus className="w-6 h-6 text-gray-500" />
            )}
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-100">
                Harcama Trendi
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {statistics.trend === "increasing"
                  ? "Artış"
                  : statistics.trend === "decreasing"
                  ? "Azalış"
                  : "Stabil"}
              </p>
            </div>
          </div>
          <p
            className={`text-2xl font-bold ${
              statistics.trend === "increasing"
                ? "text-red-600 dark:text-red-400"
                : statistics.trend === "decreasing"
                ? "text-green-600 dark:text-green-400"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            {statistics.trendPercentage.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* En Çok Harcama Yapılan Günler */}
        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">
            En Çok Harcama Yapılan Günler
          </h4>
          <div className="space-y-2">
            {statistics.topSpendingDays.length > 0 ? (
              statistics.topSpendingDays.map((day, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center text-red-600 dark:text-red-400 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">
                        {formatDate(day.date)}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(day.amount, defaultCurrency)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Veri bulunmuyor
              </p>
            )}
          </div>
        </div>

        {/* En Pahalı İşlemler */}
        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">
            En Pahalı İşlemler
          </h4>
          <div className="space-y-2">
            {statistics.topTransactions.length > 0 ? (
              statistics.topTransactions.map((transaction, index) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 dark:text-gray-100 truncate">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {transaction.category}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-blue-600 dark:text-blue-400 ml-2">
                    {formatCurrency(transaction.amount, defaultCurrency)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Veri bulunmuyor
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Kategori Ortalamaları */}
      {statistics.categoryAverages.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">
            Kategori Bazlı Ortalama Harcamalar
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {statistics.categoryAverages
              .sort((a, b) => b.average - a.average)
              .slice(0, 6)
              .map((cat, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {cat.category}
                  </span>
                  <span className="font-semibold text-gray-800 dark:text-gray-100">
                    {formatCurrency(cat.average, defaultCurrency)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

