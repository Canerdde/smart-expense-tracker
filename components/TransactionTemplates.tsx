"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, FileText, Zap } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";
import { format } from "date-fns";
import { useToast } from "@/hooks/useToast";

export function TransactionTemplates() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const templates = useExpenseStore((state) => state.templates);
  const addTemplate = useExpenseStore((state) => state.addTemplate);
  const updateTemplate = useExpenseStore((state) => state.updateTemplate);
  const deleteTemplate = useExpenseStore((state) => state.deleteTemplate);
  const createTransactionFromTemplate = useExpenseStore(
    (state) => state.createTransactionFromTemplate
  );
  const { showToast } = useToast();

  const handleQuickAdd = (templateId: string) => {
    createTransactionFromTemplate(templateId);
    showToast("İşlem hızlıca eklendi", "success");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            İşlem Şablonları
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Sık kullandığınız işlemler için şablonlar oluşturun
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Şablon Ekle
        </button>
      </div>

      {isAdding && (
        <TemplateForm
          onSave={(data) => {
            addTemplate(data);
            setIsAdding(false);
            showToast("Şablon eklendi", "success");
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-md transition-shadow"
          >
            {editingId === template.id ? (
              <TemplateForm
                initialData={template}
                onSave={(data) => {
                  updateTemplate(template.id, data);
                  setEditingId(null);
                  showToast("Şablon güncellendi", "success");
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                      {template.name}
                    </h4>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingId(template.id)}
                      className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteTemplate(template.id);
                        showToast("Şablon silindi", "success");
                      }}
                      className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Tutar:</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">
                      {template.amount.toLocaleString("tr-TR")} ₺
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Kategori:</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">
                      {template.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Tip:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        template.type === "income"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                          : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                      }`}
                    >
                      {template.type === "income" ? "Gelir" : "Gider"}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleQuickAdd(template.id)}
                  className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Hızlı Ekle
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {templates.length === 0 && !isAdding && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Henüz şablon yok
        </div>
      )}
    </div>
  );
}

interface TemplateFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}

function TemplateForm({ initialData, onSave, onCancel }: TemplateFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [type, setType] = useState<TransactionType>(initialData?.type || "expense");
  const [amount, setAmount] = useState(initialData?.amount?.toString() || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [description, setDescription] = useState(initialData?.description || "");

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
      name,
      type,
      amount: parseFloat(amount),
      category,
      description,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
          Şablon Adı
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Tip
          </label>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as TransactionType);
              setCategory("");
            }}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm"
          >
            <option value="income">Gelir</option>
            <option value="expense">Gider</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Tutar
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm"
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
          Kategori
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm"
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
        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
          Açıklama
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm"
          required
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm"
        >
          Kaydet
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 px-3 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 rounded-lg font-medium text-sm"
        >
          İptal
        </button>
      </div>
    </form>
  );
}

