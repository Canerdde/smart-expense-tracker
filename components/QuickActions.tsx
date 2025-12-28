"use client";

import { Plus, TrendingUp, Target, Calendar, FileText } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { format } from "date-fns";

export function QuickActions() {
  const addTransaction = useExpenseStore((state) => state.addTransaction);
  const createTransactionFromTemplate = useExpenseStore(
    (state) => state.createTransactionFromTemplate
  );
  const templates = useExpenseStore((state) => state.templates);

  const quickAdd = (type: "income" | "expense", amount: number, category: string, description: string) => {
    addTransaction({
      type,
      amount,
      category,
      description,
      date: format(new Date(), "yyyy-MM-dd"),
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-100">
        Hızlı Erişim
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => document.getElementById("expense-form")?.scrollIntoView({ behavior: "smooth" })}
          className="p-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <Plus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            İşlem Ekle
          </span>
        </button>

        <button
          onClick={() => {
            const template = templates[0];
            if (template) {
              createTransactionFromTemplate(template.id);
            }
          }}
          className="p-4 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Şablon Kullan
          </span>
        </button>

        <button
          onClick={() => document.getElementById("analytics-tab")?.click()}
          className="p-4 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Analizler
          </span>
        </button>

        <button
          onClick={() => document.getElementById("goals-section")?.scrollIntoView({ behavior: "smooth" })}
          className="p-4 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/40 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <Target className="w-6 h-6 text-orange-600 dark:text-orange-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Hedefler
          </span>
        </button>
      </div>
    </div>
  );
}

