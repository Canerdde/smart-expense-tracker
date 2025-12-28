"use client";

import { useState } from "react";
import { Filter, Save, X, Clock } from "lucide-react";
import { format } from "date-fns";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";
import { useToast } from "@/hooks/useToast";

interface AdvancedFiltersProps {
  onFilterChange: (filters: {
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  }) => void;
}

export function AdvancedFilters({ onFilterChange }: AdvancedFiltersProps) {
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const savedFilters = useExpenseStore((state) => state.savedFilters);
  const addSavedFilter = useExpenseStore((state) => state.addSavedFilter);
  const deleteSavedFilter = useExpenseStore((state) => state.deleteSavedFilter);
  const getAllCategories = useExpenseStore((state) => state.getAllCategories);
  const { showToast } = useToast();

  const handleQuickFilter = (period: "today" | "week" | "month" | "year") => {
    const today = new Date();
    let startDate = "";
    let endDate = format(new Date(), "yyyy-MM-dd");

    switch (period) {
      case "today":
        startDate = format(today, "yyyy-MM-dd");
        break;
      case "week":
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        startDate = format(weekStart, "yyyy-MM-dd");
        break;
      case "month":
        startDate = format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd");
        break;
      case "year":
        startDate = format(new Date(today.getFullYear(), 0, 1), "yyyy-MM-dd");
        break;
    }

    onFilterChange({ startDate, endDate });
  };

  const handleSaveFilter = () => {
    const name = prompt("Filtre adı:");
    if (!name) return;

    addSavedFilter({
      name,
      filters: {
        minAmount: minAmount ? parseFloat(minAmount) : undefined,
        maxAmount: maxAmount ? parseFloat(maxAmount) : undefined,
      },
    });
    showToast("Filtre kaydedildi", "success");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Gelişmiş Filtreler
          </h3>
        </div>
      </div>

      {/* Hızlı Filtreler */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
          Hızlı Filtreler
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleQuickFilter("today")}
            className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium transition-all"
          >
            <Clock className="w-4 h-4 inline mr-1" />
            Bugün
          </button>
          <button
            onClick={() => handleQuickFilter("week")}
            className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium transition-all"
          >
            Bu Hafta
          </button>
          <button
            onClick={() => handleQuickFilter("month")}
            className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium transition-all"
          >
            Bu Ay
          </button>
          <button
            onClick={() => handleQuickFilter("year")}
            className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium transition-all"
          >
            Bu Yıl
          </button>
        </div>
      </div>

      {/* Tutar Aralığı */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Minimum Tutar
          </label>
          <input
            type="number"
            step="0.01"
            value={minAmount}
            onChange={(e) => {
              setMinAmount(e.target.value);
              onFilterChange({
                minAmount: e.target.value ? parseFloat(e.target.value) : undefined,
                maxAmount: maxAmount ? parseFloat(maxAmount) : undefined,
              });
            }}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Maksimum Tutar
          </label>
          <input
            type="number"
            step="0.01"
            value={maxAmount}
            onChange={(e) => {
              setMaxAmount(e.target.value);
              onFilterChange({
                minAmount: minAmount ? parseFloat(minAmount) : undefined,
                maxAmount: e.target.value ? parseFloat(e.target.value) : undefined,
              });
            }}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Kayıtlı Filtreler */}
      {savedFilters.length > 0 && (
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Kayıtlı Filtreler
          </label>
          <div className="flex flex-wrap gap-2">
            {savedFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter.filters)}
                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
              >
                {filter.name}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSavedFilter(filter.id);
                    showToast("Filtre silindi", "success");
                  }}
                  className="hover:text-red-600 dark:hover:text-red-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

