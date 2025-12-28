"use client";

import { Calendar, Clock } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { format, isSameDay, isToday, isYesterday } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useMemo } from "react";

export function TimelineView() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const groupedTransactions = useMemo(() => {
    const grouped = new Map<string, typeof transactions>();

    transactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .forEach((transaction) => {
        const dateKey = format(new Date(transaction.date), "yyyy-MM-dd");
        if (!grouped.has(dateKey)) {
          grouped.set(dateKey, []);
        }
        grouped.get(dateKey)!.push(transaction);
      });

    return Array.from(grouped.entries()).map(([date, txs]) => ({
      date,
      transactions: txs,
    }));
  }, [transactions]);

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Bugün";
    if (isYesterday(date)) return "Dün";
    return format(date, "dd MMMM yyyy", { locale: tr });
  };

  const getDayTotal = (transactions: typeof transactions) => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Zaman Çizelgesi Görünümü
        </h3>
      </div>

      {groupedTransactions.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          İşlem bulunmuyor
        </div>
      ) : (
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />

          <div className="space-y-8">
            {groupedTransactions.map((group, groupIndex) => {
              const dayTotal = getDayTotal(group.transactions);
              return (
                <div key={group.date} className="relative">
                  {/* Date Marker */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative z-10 w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800">
                      <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                        {getDateLabel(group.date)}
                      </h4>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="text-green-600 dark:text-green-400">
                          +{formatCurrency(dayTotal.income, defaultCurrency)}
                        </span>
                        <span className="text-red-600 dark:text-red-400">
                          -{formatCurrency(dayTotal.expense, defaultCurrency)}
                        </span>
                        <span
                          className={`font-semibold ${
                            dayTotal.balance >= 0
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {formatCurrency(dayTotal.balance, defaultCurrency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Transactions */}
                  <div className="ml-20 space-y-3">
                    {group.transactions.map((transaction, index) => (
                      <div
                        key={transaction.id}
                        className={`p-4 rounded-xl border transition-all ${
                          transaction.type === "income"
                            ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                            : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  transaction.type === "income"
                                    ? "bg-green-500 text-white"
                                    : "bg-red-500 text-white"
                                }`}
                              >
                                {transaction.type === "income" ? "Gelir" : "Gider"}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(new Date(transaction.date), "HH:mm", { locale: tr })}
                              </span>
                            </div>
                            <h5 className="font-semibold text-gray-800 dark:text-gray-100">
                              {transaction.description}
                            </h5>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {transaction.category}
                            </p>
                          </div>
                          <span
                            className={`text-lg font-bold ml-4 ${
                              transaction.type === "income"
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {transaction.type === "income" ? "+" : "-"}
                            {formatCurrency(transaction.amount, defaultCurrency)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

