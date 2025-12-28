"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Palette } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";
import { useToast } from "@/hooks/useToast";

const ICON_OPTIONS = [
  "💰", "🍔", "🚗", "🛒", "💡", "🎬", "🏥", "📚",
  "💼", "🎁", "💳", "🏠", "✈️", "🍕", "☕", "🎮"
];

const COLOR_OPTIONS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#84cc16", "#6366f1"
];

export function CategoryManager() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const customCategories = useExpenseStore((state) => state.customCategories);
  const addCategory = useExpenseStore((state) => state.addCustomCategory);
  const updateCategory = useExpenseStore((state) => state.updateCustomCategory);
  const deleteCategory = useExpenseStore((state) => state.deleteCustomCategory);
  const { showToast } = useToast();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Kategori Yönetimi
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Özel kategorilerinizi oluşturun ve özelleştirin
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Kategori Ekle
        </button>
      </div>

      {isAdding && (
        <CategoryForm
          onSave={(data) => {
            addCategory(data);
            setIsAdding(false);
            showToast("Kategori eklendi", "success");
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {customCategories.map((category) => (
          <div
            key={category.id}
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl"
          >
            {editingId === category.id ? (
              <CategoryForm
                initialData={category}
                onSave={(data) => {
                  updateCategory(category.id, data);
                  setEditingId(null);
                  showToast("Kategori güncellendi", "success");
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${category.color}20`, color: category.color }}
                  >
                    {category.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {category.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {category.type === "income" ? "Gelir" : "Gider"}
                      {category.group && ` • ${category.group}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingId(category.id)}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteCategory(category.id);
                      showToast("Kategori silindi", "success");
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

      {customCategories.length === 0 && !isAdding && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Henüz özel kategori yok
        </div>
      )}
    </div>
  );
}

interface CategoryFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

function CategoryForm({ initialData, onSave, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [type, setType] = useState<TransactionType>(initialData?.type || "expense");
  const [icon, setIcon] = useState(initialData?.icon || "💰");
  const [color, setColor] = useState(initialData?.color || COLOR_OPTIONS[0]);
  const [group, setGroup] = useState(initialData?.group || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, type, icon, color, group: group || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Kategori Adı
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
            Tip
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            required
          >
            <option value="income">Gelir</option>
            <option value="expense">Gider</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            İkon
          </label>
          <div className="grid grid-cols-8 gap-2">
            {ICON_OPTIONS.map((ico) => (
              <button
                key={ico}
                type="button"
                onClick={() => setIcon(ico)}
                className={`p-2 rounded-lg text-2xl ${
                  icon === ico
                    ? "bg-blue-100 dark:bg-blue-900/20 border-2 border-blue-500"
                    : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                {ico}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Renk
          </label>
          <div className="grid grid-cols-5 gap-2">
            {COLOR_OPTIONS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setColor(col)}
                className={`w-10 h-10 rounded-lg ${
                  color === col
                    ? "ring-2 ring-offset-2 ring-blue-500"
                    : ""
                }`}
                style={{ backgroundColor: col }}
              />
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Grup (Opsiyonel)
          </label>
          <input
            type="text"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            placeholder="Örn: Temel İhtiyaçlar"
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

