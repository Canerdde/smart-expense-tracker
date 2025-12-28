"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { formatCurrency } from "@/utils/currency";

export function HeatmapChart() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const currentDate = new Date();
  const startDate = startOfMonth(currentDate);
  const endDate = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  // Calculate daily expenses
  const dailyExpenses = new Map<string, number>();
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const date = format(new Date(t.date), "yyyy-MM-dd");
      const current = dailyExpenses.get(date) || 0;
      dailyExpenses.set(date, current + t.amount);
    });

  const maxExpense = Math.max(...Array.from(dailyExpenses.values()), 1);

  const getIntensity = (amount: number) => {
    if (amount === 0) return 0;
    const percentage = (amount / maxExpense) * 100;
    if (percentage < 25) return 1;
    if (percentage < 50) return 2;
    if (percentage < 75) return 3;
    return 4;
  };

  const getColor = (intensity: number) => {
    const colors = [
      "bg-gray-100 dark:bg-gray-800",
      "bg-green-200 dark:bg-green-900/30",
      "bg-green-400 dark:bg-green-700",
      "bg-green-600 dark:bg-green-600",
      "bg-green-800 dark:bg-green-500",
    ];
    return colors[intensity];
  };

  const weekDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Aylık Harcama Yoğunluğu
      </h3>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Week day labels */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day, index) => (
              <div
                key={index}
                className="text-xs text-gray-500 dark:text-gray-400 text-center font-medium"
              >
                {index % 2 === 0 ? day : ""}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: getDay(startDate) }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const amount = dailyExpenses.get(dateStr) || 0;
              const intensity = getIntensity(amount);
              const dayOfWeek = getDay(day);

              return (
                <div
                  key={dateStr}
                  className={`aspect-square rounded ${getColor(intensity)} border border-gray-200 dark:border-gray-700 relative group cursor-pointer transition-all hover:scale-110 hover:z-10`}
                  title={`${format(day, "dd MMMM yyyy", { locale: tr })}: ${formatCurrency(amount, defaultCurrency)}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      {format(day, "d")}
                    </span>
                  </div>
                  {amount > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 rounded-b" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span>Daha az</span>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((intensity) => (
                  <div
                    key={intensity}
                    className={`w-3 h-3 rounded ${getColor(intensity)}`}
                  />
                ))}
              </div>
              <span>Daha fazla</span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {format(startDate, "MMMM yyyy", { locale: tr })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

