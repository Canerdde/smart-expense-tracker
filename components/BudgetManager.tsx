"use client";

import { useState } from "react";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";

const EXPENSE_CATEGORIES = [
  "Yemek",
  "Ulaşım",
  "Alışveriş",
  "Faturalar",
  "Eğlence",
  "Sağlık",
  "Eğitim",
  "Diğer",
];

export function BudgetManager() {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");

  const budgets = useExpenseStore((state) => state.budgets);
  const addBudget = useExpenseStore((state) => state.addBudget);
  const deleteBudget = useExpenseStore((state) => state.deleteBudget);
  const getBudgetStatus = useExpenseStore((state) => state.getBudgetStatus);

  const handleAddBudget = () => {
    if (!selectedCategory || !budgetLimit) return;

    addBudget({
      category: selectedCategory,
      limit: parseFloat(budgetLimit),
      type: "expense",
    });

    setSelectedCategory("");
    setBudgetLimit("");
    setIsAdding(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Bütçe Yönetimi
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all"
        >
          <Plus className="w-5 h-5" />
          Bütçe Ekle
        </button>
      </div>

      {/* Add Budget Form */}
      {isAdding && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Kategori
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Kategori Seçin</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Bütçe Limiti
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddBudget}
              className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all"
            >
              Ekle
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setSelectedCategory("");
                setBudgetLimit("");
              }}
              className="flex-1 py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 rounded-xl font-medium transition-all"
            >
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Budget List */}
      {budgets.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Henüz bütçe tanımlanmamış. Bütçe ekleyerek harcamalarınızı kontrol altına alın.
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map((budget) => {
            const status = getBudgetStatus(budget.category, budget.type);
            if (!status) return null;

            const isOverBudget = status.spent > status.limit;
            const percentage = Math.min(status.percentage, 100);

            return (
              <div
                key={`${budget.category}-${budget.type}`}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl animate-slide-up"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                      {budget.category}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Limit: {formatCurrency(budget.limit)}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteBudget(budget.category, budget.type)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mb-2">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">
                      Harcanan: {formatCurrency(status.spent)}
                    </span>
                    <span
                      className={`font-semibold ${
                        isOverBudget
                          ? "text-red-600 dark:text-red-400"
                          : percentage > 80
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      %{percentage.toFixed(0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isOverBudget
                          ? "bg-red-500"
                          : percentage > 80
                          ? "bg-orange-500"
                          : "bg-blue-500"
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Warning */}
                {isOverBudget && (
                  <div className="flex items-center gap-2 mt-2 text-red-600 dark:text-red-400 text-sm">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Bütçe limiti aşıldı!</span>
                  </div>
                )}

                {!isOverBudget && status.remaining > 0 && (
                  <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                    Kalan: {formatCurrency(status.remaining)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

