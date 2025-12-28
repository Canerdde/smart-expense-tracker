"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Calendar, Repeat } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { RecurrenceType } from "@/types";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useToast } from "@/hooks/useToast";

const RECURRENCE_OPTIONS: { value: RecurrenceType; label: string }[] = [
  { value: "daily", label: "Günlük" },
  { value: "weekly", label: "Haftalık" },
  { value: "monthly", label: "Aylık" },
  { value: "yearly", label: "Yıllık" },
];

export function RecurringTransactions() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const recurringTransactions = useExpenseStore((state) => state.recurringTransactions);
  const addRecurring = useExpenseStore((state) => state.addRecurringTransaction);
  const updateRecurring = useExpenseStore((state) => state.updateRecurringTransaction);
  const deleteRecurring = useExpenseStore((state) => state.deleteRecurringTransaction);
  const executeRecurring = useExpenseStore((state) => state.executeRecurringTransactions);
  const { showToast } = useToast();

  const handleExecute = () => {
    executeRecurring();
    showToast("Tekrarlayan işlemler kontrol edildi", "success");
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy", { locale: tr });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Tekrarlayan İşlemler
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Otomatik olarak oluşturulacak işlemler
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExecute}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Kontrol Et
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </div>
      </div>

      {isAdding && (
        <RecurringTransactionForm
          onSave={(data) => {
            addRecurring(data);
            setIsAdding(false);
            showToast("Tekrarlayan işlem eklendi", "success");
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {recurringTransactions.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Henüz tekrarlayan işlem yok
        </div>
      ) : (
        <div className="space-y-3">
          {recurringTransactions.map((recurring) => (
            <div
              key={recurring.id}
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl"
            >
              {editingId === recurring.id ? (
                <RecurringTransactionForm
                  initialData={recurring}
                  onSave={(data) => {
                    updateRecurring(recurring.id, data);
                    setEditingId(null);
                    showToast("Tekrarlayan işlem güncellendi", "success");
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Repeat className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {recurring.baseTransaction.description}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          recurring.baseTransaction.type === "income"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                        }`}
                      >
                        {recurring.baseTransaction.type === "income" ? "Gelir" : "Gider"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Tutar:</span>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          {recurring.baseTransaction.amount.toLocaleString("tr-TR")} ₺
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Kategori:</span>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          {recurring.baseTransaction.category}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Tekrar:</span>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          {RECURRENCE_OPTIONS.find((o) => o.value === recurring.recurrenceType)?.label}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Sonraki:</span>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          {formatDate(recurring.nextExecution)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => setEditingId(recurring.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        deleteRecurring(recurring.id);
                        showToast("Tekrarlayan işlem silindi", "success");
                      }}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface RecurringTransactionFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

function RecurringTransactionForm({
  initialData,
  onSave,
  onCancel,
}: RecurringTransactionFormProps) {
  const [type, setType] = useState<"income" | "expense">(
    initialData?.baseTransaction?.type || "expense"
  );
  const [amount, setAmount] = useState(
    initialData?.baseTransaction?.amount?.toString() || ""
  );
  const [category, setCategory] = useState(
    initialData?.baseTransaction?.category || ""
  );
  const [description, setDescription] = useState(
    initialData?.baseTransaction?.description || ""
  );
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>(
    initialData?.recurrenceType || "monthly"
  );
  const [startDate, setStartDate] = useState(
    initialData?.startDate || format(new Date(), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState(initialData?.endDate || "");

  const INCOME_CATEGORIES = ["Maaş", "Freelance", "Yatırım", "Hediye", "Diğer"];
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

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      baseTransaction: {
        type,
        amount: parseFloat(amount),
        category,
        description,
      },
      recurrenceType,
      startDate,
      endDate: endDate || undefined,
      isActive: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Tip
          </label>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as "income" | "expense");
              setCategory("");
            }}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          >
            <option value="income">Gelir</option>
            <option value="expense">Gider</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Tutar
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          >
            <option value="">Seçin</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Tekrar Tipi
          </label>
          <select
            value={recurrenceType}
            onChange={(e) => setRecurrenceType(e.target.value as RecurrenceType)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          >
            {RECURRENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Açıklama
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Başlangıç Tarihi
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Bitiş Tarihi (Opsiyonel)
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium"
        >
          Kaydet
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 rounded-xl font-medium"
        >
          İptal
        </button>
      </div>
    </form>
  );
}

