"use client";

import { useState, memo } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { Transaction, TransactionType } from "@/types";
import { EditTransactionModal } from "./EditTransactionModal";
import { BulkActions, SelectableTransactionItem } from "./BulkActions";
import { SwipeableTransaction } from "./SwipeableTransaction";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { formatCurrency } from "@/utils/currency";

interface ExpenseListProps {
  filters?: {
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  };
}

export const ExpenseList = memo(function ExpenseList({ filters }: ExpenseListProps) {
  const allTransactions = useExpenseStore((state) => state.transactions);
  const getFilteredTransactions = useExpenseStore(
    (state) => state.getFilteredTransactions
  );
  const deleteTransaction = useExpenseStore((state) => state.deleteTransaction);

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);

  const transactions = filters
    ? getFilteredTransactions(filters)
    : allTransactions;

  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center animate-fade-in">
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Henüz işlem eklenmemiş. İlk işleminizi ekleyerek başlayın!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
          İşlem Geçmişi
        </h2>
      </div>

      <BulkActions
        transactions={transactions}
        onSelectionChange={(ids) => {
          setSelectedIds(ids);
          setIsSelecting(ids.length > 0);
        }}
      />

      {transactions.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p>Filtre kriterlerinize uygun işlem bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((transaction, index) =>
            isSelecting ? (
              <SelectableTransactionItem
                key={transaction.id}
                transaction={transaction}
                isSelected={selectedIds.includes(transaction.id)}
                onSelect={(id) => {
                  const newSelection = selectedIds.includes(id)
                    ? selectedIds.filter((selectedId) => selectedId !== id)
                    : [...selectedIds, id];
                  setSelectedIds(newSelection);
                }}
                onEdit={setEditingTransaction}
                onDelete={deleteTransaction}
                index={index}
              />
            ) : (
              <SwipeableTransaction
                key={transaction.id}
                transaction={transaction}
                onDelete={deleteTransaction}
                onEdit={setEditingTransaction}
                index={index}
              />
            )
          )}
        </div>
      )}

      {editingTransaction && (
        <EditTransactionModal
          transaction={editingTransaction}
          isOpen={!!editingTransaction}
          onClose={() => setEditingTransaction(null)}
        />
      )}
    </div>
  );
});


