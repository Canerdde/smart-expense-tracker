"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Target, TrendingUp } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { GoalPeriod, Currency } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useToast } from "@/hooks/useToast";

const PERIOD_OPTIONS: { value: GoalPeriod; label: string }[] = [
  { value: "daily", label: "Günlük" },
  { value: "weekly", label: "Haftalık" },
  { value: "monthly", label: "Aylık" },
  { value: "yearly", label: "Yıllık" },
];

export function SpendingGoals() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const goals = useExpenseStore((state) => state.goals);
  const addGoal = useExpenseStore((state) => state.addGoal);
  const updateGoal = useExpenseStore((state) => state.updateGoal);
  const deleteGoal = useExpenseStore((state) => state.deleteGoal);
  const getGoalProgress = useExpenseStore((state) => state.getGoalProgress);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const { showToast } = useToast();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Harcama Hedefleri
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Harcama hedeflerinizi belirleyin ve takip edin
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Hedef Ekle
        </button>
      </div>

      {isAdding && (
        <GoalForm
          onSave={(data) => {
            addGoal(data);
            setIsAdding(false);
            showToast("Hedef eklendi", "success");
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((goal) => {
          const progress = getGoalProgress(goal.id);
          if (!progress) return null;

          return (
            <div
              key={goal.id}
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl"
            >
              {editingId === goal.id ? (
                <GoalForm
                  initialData={goal}
                  onSave={(data) => {
                    updateGoal(goal.id, data);
                    setEditingId(null);
                    showToast("Hedef güncellendi", "success");
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                        {goal.name}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingId(goal.id)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          deleteGoal(goal.id);
                          showToast("Hedef silindi", "success");
                        }}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-600 dark:text-gray-400">
                        {formatCurrency(progress.current, goal.currency)} / {formatCurrency(progress.target, goal.currency)}
                      </span>
                      <span className={`font-semibold ${
                        progress.percentage >= 100
                          ? "text-red-600 dark:text-red-400"
                          : progress.percentage > 80
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-green-600 dark:text-green-400"
                      }`}>
                        %{progress.percentage.toFixed(0)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          progress.percentage >= 100
                            ? "bg-red-500"
                            : progress.percentage > 80
                            ? "bg-orange-500"
                            : "bg-green-500"
                        }`}
                        style={{ width: `${Math.min(progress.percentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p>Dönem: {PERIOD_OPTIONS.find((p) => p.value === goal.period)?.label}</p>
                    {goal.category && <p>Kategori: {goal.category}</p>}
                    {progress.remaining > 0 && (
                      <p className="text-green-600 dark:text-green-400 font-medium mt-1">
                        Kalan: {formatCurrency(progress.remaining, goal.currency)}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {goals.length === 0 && !isAdding && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Henüz hedef yok
        </div>
      )}
    </div>
  );
}

interface GoalFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

function GoalForm({ initialData, onSave, onCancel }: GoalFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [targetAmount, setTargetAmount] = useState(initialData?.targetAmount?.toString() || "");
  const [period, setPeriod] = useState<GoalPeriod>(initialData?.period || "monthly");
  const [category, setCategory] = useState(initialData?.category || "");
  const [startDate, setStartDate] = useState(initialData?.startDate || format(new Date(), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(initialData?.endDate || "");
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const getAllCategories = useExpenseStore((state) => state.getAllCategories);

  const categories = getAllCategories("expense");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      targetAmount: parseFloat(targetAmount),
      period,
      category: category || undefined,
      startDate,
      endDate: endDate || undefined,
      currency: defaultCurrency,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Hedef Adı
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Hedef Tutar
          </label>
          <input
            type="number"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Dönem
          </label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as GoalPeriod)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          >
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Kategori (Opsiyonel)
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          >
            <option value="">Tüm Kategoriler</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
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

