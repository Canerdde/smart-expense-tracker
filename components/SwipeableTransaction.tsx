"use client";

import { useState, useRef, useEffect } from "react";
import { Trash2, Edit2 } from "lucide-react";
import { Transaction } from "@/types";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";

interface SwipeableTransactionProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  index: number;
}

export function SwipeableTransaction({
  transaction,
  onDelete,
  onEdit,
  index,
}: SwipeableTransactionProps) {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMM yyyy", { locale: tr });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;

    const deltaX = e.touches[0].clientX - touchStartX.current;
    const deltaY = Math.abs(e.touches[0].clientY - touchStartY.current);

    // Only swipe horizontally if vertical movement is minimal
    if (deltaY < 50) {
      const maxSwipe = -120; // Max swipe distance
      setSwipeOffset(Math.max(maxSwipe, Math.min(0, deltaX)));
    }
  };

  const handleTouchEnd = () => {
    setIsSwiping(false);
    if (swipeOffset < -60) {
      // Swipe threshold - show actions
      setSwipeOffset(-120);
    } else {
      // Reset
      setSwipeOffset(0);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (elementRef.current && !elementRef.current.contains(event.target as Node)) {
        setSwipeOffset(0);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={elementRef}
      className="relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Actions Background - Only visible on mobile when swiped */}
      {swipeOffset < -60 && (
        <div className="absolute inset-y-0 right-0 flex items-center gap-2 pr-4 z-10">
          <button
            onClick={() => {
              setSwipeOffset(0);
              onEdit(transaction);
            }}
            className="p-3 bg-blue-500 hover:bg-blue-600 rounded-lg text-white transition-colors shadow-lg"
            aria-label="Düzenle"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              setSwipeOffset(0);
              if (confirm("Bu işlemi silmek istediğinize emin misiniz?")) {
                onDelete(transaction.id);
              }
            }}
            className="p-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors shadow-lg"
            aria-label="Sil"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Transaction Card */}
      <div
        className={`relative transition-transform duration-300 z-20 ${
          transaction.type === "income"
            ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
            : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
        } border rounded-xl p-4`}
        style={{
          transform: `translateX(${swipeOffset}px)`,
        }}
      >
        <div className="flex items-center justify-between">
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

          <div className="flex items-center gap-4 ml-4">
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
            {/* Desktop buttons - always visible on desktop */}
            <div className="hidden md:flex items-center gap-2 flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(transaction);
                }}
                className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                aria-label="Düzenle"
                title="Düzenle"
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
                className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                aria-label="Sil"
                title="Sil"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

