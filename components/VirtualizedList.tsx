"use client";

import { FixedSizeList } from "react-window";
import { Transaction } from "@/types";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";

interface VirtualizedListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

function TransactionRow({
  index,
  style,
  data,
}: {
  index: number;
  style: React.CSSProperties;
  data: { transactions: Transaction[]; onDelete: (id: string) => void; onEdit: (transaction: Transaction) => void };
}) {
  const transaction = data.transactions[index];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy", { locale: tr });
  };

  return (
    <div
      style={style}
      className={`px-4 py-3 border-b border-gray-200 dark:border-gray-700 ${
        transaction.type === "income"
          ? "bg-green-50 dark:bg-green-900/10"
          : "bg-red-50 dark:bg-red-900/10"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                transaction.type === "income"
                  ? "bg-green-500 text-white"
                  : "bg-red-500 text-white"
              }`}
            >
              {transaction.type === "income" ? "Gelir" : "Gider"}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDate(transaction.date)}
            </span>
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 truncate text-sm">
            {transaction.description}
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {transaction.category}
          </p>
        </div>
        <div className="flex items-center gap-4 ml-4">
          <span
            className={`text-base font-bold ${
              transaction.type === "income"
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {transaction.type === "income" ? "+" : "-"}
            {formatCurrency(transaction.amount)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function VirtualizedList({ transactions, onDelete, onEdit }: VirtualizedListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        İşlem bulunmuyor
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
      <FixedSizeList
        height={600}
        itemCount={transactions.length}
        itemSize={100}
        width="100%"
        itemData={{ transactions, onDelete, onEdit }}
      >
        {TransactionRow}
      </FixedSizeList>
    </div>
  );
}

