"use client";

import { useState } from "react";
import { CheckSquare, Square, Trash2, Edit2, Tag } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { Transaction } from "@/types";
import { useToast } from "@/hooks/useToast";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";

interface BulkActionsProps {
  transactions: Transaction[];
  onSelectionChange: (selectedIds: string[]) => void;
}

export function BulkActions({ transactions, onSelectionChange }: BulkActionsProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const deleteTransactions = useExpenseStore((state) => state.deleteTransactions);
  const { showToast } = useToast();

  // Expose selection state
  const handleSelectionChange = (ids: string[]) => {
    setSelectedIds(ids);
    setIsSelecting(ids.length > 0);
    onSelectionChange(ids);
  };

  const handleSelectAll = () => {
    if (selectedIds.length === transactions.length) {
      handleSelectionChange([]);
    } else {
      const allIds = transactions.map((t) => t.id);
      handleSelectionChange(allIds);
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`${selectedIds.length} işlemi silmek istediğinize emin misiniz?`)) {
      deleteTransactions(selectedIds);
      handleSelectionChange([]);
      showToast(`${selectedIds.length} işlem silindi`, "success");
    }
  };

  if (!isSelecting && selectedIds.length === 0) {
    return (
      <button
        onClick={() => setIsSelecting(true)}
        className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
      >
        <CheckSquare className="w-4 h-4" />
        Toplu İşlem
      </button>
    );
  }

  return (
    <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSelectAll}
            className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40"
          >
            {selectedIds.length === transactions.length ? (
              <CheckSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <Square className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            )}
          </button>
          <span className="font-medium text-gray-800 dark:text-gray-100">
            {selectedIds.length} işlem seçildi
          </span>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <button
                onClick={handleBulkDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Sil ({selectedIds.length})
              </button>
            </>
          )}
          <button
            onClick={() => {
              handleSelectionChange([]);
            }}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 rounded-lg font-medium transition-all"
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
}

export function SelectableTransactionItem({
  transaction,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  index,
}: {
  transaction: Transaction;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy", { locale: tr });
  };

  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
        transaction.type === "income"
          ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
          : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
      } ${isSelected ? "ring-2 ring-blue-500" : ""}`}
    >
      <button
        onClick={() => onSelect(transaction.id)}
        className="flex-shrink-0"
      >
        {isSelected ? (
          <CheckSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        ) : (
          <Square className="w-5 h-5 text-gray-400" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              transaction.type === "income"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {transaction.type === "income" ? "Gelir" : "Gider"}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {formatDate(transaction.date)}
          </span>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 truncate">
          {transaction.description}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {transaction.category}
        </p>
      </div>

      <div className="flex items-center gap-4 flex-shrink-0">
        <span
          className={`text-lg font-bold ${
            transaction.type === "income"
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {transaction.type === "income" ? "+" : "-"}
          {formatCurrency(transaction.amount, defaultCurrency)}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(transaction);
            }}
            className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex-shrink-0"
            title="Düzenle"
            type="button"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Bu işlemi silmek istediğinize emin misiniz?")) {
                onDelete(transaction.id);
              }
            }}
            className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 flex-shrink-0"
            title="Sil"
            type="button"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

