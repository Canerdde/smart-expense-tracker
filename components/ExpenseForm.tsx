"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";
import { AICategorySuggest } from "./AICategorySuggest";
import { AttachmentManager } from "./AttachmentManager";
import { format } from "date-fns";

const INCOME_CATEGORIES = [
  "Maaş",
  "Freelance",
  "Yatırım",
  "Hediye",
  "Diğer",
];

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

export function ExpenseForm() {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [transactionId, setTransactionId] = useState<string | null>(null);

  const addTransaction = useExpenseStore((state) => state.addTransaction);

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !category || !description || !date) {
      return;
    }

    const newTransaction = {
      type,
      amount: parseFloat(amount),
      category,
      description,
      date,
    };
    
    addTransaction(newTransaction);
    
    // Generate transaction ID for attachments
    const id = `temp-${Date.now()}`;
    setTransactionId(id);

    // Reset form
    setAmount("");
    setCategory("");
    setDescription("");
    setDate(format(new Date(), "yyyy-MM-dd"));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Yeni İşlem Ekle
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selection */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setType("income");
              setCategory("");
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
              type === "income"
                ? "bg-green-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Gelir
          </button>
          <button
            type="button"
            onClick={() => {
              setType("expense");
              setCategory("");
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
              type === "expense"
                ? "bg-red-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Gider
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Tutar
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="0.00"
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            required
          >
            <option value="">Kategori Seçin</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Açıklama
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="İşlem açıklaması"
            required
          />
          <AICategorySuggest
            description={description}
            type={type}
            currentCategory={category}
            onSelect={setCategory}
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Tarih
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          İşlem Ekle
        </button>
      </form>

      {/* Attachment Manager - Show after transaction is added */}
      {transactionId && (
        <AttachmentManager transactionId={transactionId} />
      )}
    </div>
  );
}

