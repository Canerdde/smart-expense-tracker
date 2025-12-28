"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { suggestBudget } from "@/utils/aiService";
import { Lightbulb, Check, X } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { useToast } from "@/hooks/useToast";
import { useState } from "react";
import { TransactionType } from "@/types";

export function SmartBudgetSuggestions() {
  const transactions = useExpenseStore((state) => state.transactions);
  const budgets = useExpenseStore((state) => state.budgets);
  const addBudget = useExpenseStore((state) => state.addBudget);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const { showToast } = useToast();
  const [suggestions, setSuggestions] = useState<Array<{
    category: string;
    type: TransactionType;
    suggested: number;
    reasoning: string;
  }>>([]);

  const generateSuggestions = () => {
    const expenseCategories = new Set(
      transactions.filter((t) => t.type === "expense").map((t) => t.category)
    );

    const newSuggestions = Array.from(expenseCategories)
      .map((category) => {
        const suggestion = suggestBudget(category, transactions, "expense");
        const existing = budgets.find(
          (b) => b.category === category && b.type === "expense"
        );

        // Only suggest if no budget exists or suggestion is significantly different
        if (!existing || Math.abs(existing.limit - suggestion.suggested) > existing.limit * 0.2) {
          return {
            category,
            type: "expense" as TransactionType,
            ...suggestion,
          };
        }
        return null;
      })
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .slice(0, 5);

    setSuggestions(newSuggestions);
  };

  const acceptSuggestion = (suggestion: typeof suggestions[0]) => {
    addBudget({
      category: suggestion.category,
      type: suggestion.type,
      limit: suggestion.suggested,
      period: "monthly",
    });
    setSuggestions((prev) => prev.filter((s) => s.category !== suggestion.category));
    showToast(`${suggestion.category} için bütçe eklendi`, "success");
  };

  const rejectSuggestion = (category: string) => {
    setSuggestions((prev) => prev.filter((s) => s.category !== category));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Akıllı Bütçe Önerileri
          </h3>
        </div>
        <button
          onClick={generateSuggestions}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
        >
          Önerileri Oluştur
        </button>
      </div>

      {suggestions.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>Öneri oluşturmak için yukarıdaki butona tıklayın</p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.category}
              className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">
                    {suggestion.category}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {suggestion.reasoning}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatCurrency(suggestion.suggested, defaultCurrency)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => acceptSuggestion(suggestion)}
                  className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <Check className="w-4 h-4" />
                  Kabul Et
                </button>
                <button
                  onClick={() => rejectSuggestion(suggestion.category)}
                  className="px-3 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

