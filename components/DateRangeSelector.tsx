"use client";

import { useState, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from "date-fns";
import { tr } from "date-fns/locale/tr";

interface DateRangeSelectorProps {
  onDateChange: (startDate: string, endDate: string) => void;
}

export function DateRangeSelector({ onDateChange }: DateRangeSelectorProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "custom">("month");

  const handleMonthChange = (direction: "prev" | "next") => {
    const newMonth =
      direction === "prev"
        ? subMonths(currentMonth, 1)
        : addMonths(currentMonth, 1);
    setCurrentMonth(newMonth);
    const start = format(startOfMonth(newMonth), "yyyy-MM-dd");
    const end = format(endOfMonth(newMonth), "yyyy-MM-dd");
    onDateChange(start, end);
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setCurrentMonth(now);
    const start = format(startOfMonth(now), "yyyy-MM-dd");
    const end = format(endOfMonth(now), "yyyy-MM-dd");
    onDateChange(start, end);
  };

  // Update when month changes
  useEffect(() => {
    const start = format(startOfMonth(currentMonth), "yyyy-MM-dd");
    const end = format(endOfMonth(currentMonth), "yyyy-MM-dd");
    onDateChange(start, end);
  }, [currentMonth]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 mb-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Tarih Seçimi
          </h3>
        </div>
        <button
          onClick={handleCurrentMonth}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          Bu Ay
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          onClick={() => handleMonthChange("prev")}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>

        <div className="text-center min-w-[200px]">
          <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
            {format(currentMonth, "MMMM yyyy", { locale: tr })}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {format(startOfMonth(currentMonth), "dd MMM", { locale: tr })} -{" "}
            {format(endOfMonth(currentMonth), "dd MMM yyyy", { locale: tr })}
          </p>
        </div>

        <button
          onClick={() => handleMonthChange("next")}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
    </div>
  );
}

