"use client";

import { memo, useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";

export const SummaryCard = memo(function SummaryCard() {
  const [mounted, setMounted] = useState(false);
  const totalIncome = useExpenseStore((state) => state.getTotalIncome());
  const totalExpense = useExpenseStore((state) => state.getTotalExpense());
  const balance = useExpenseStore((state) => state.getBalance());
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Total Income */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white animate-scale-in">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Toplam Gelir</h3>
            <TrendingUp className="w-5 h-5 opacity-80" />
          </div>
          <p className="text-3xl font-bold">₺0,00</p>
        </div>

        {/* Total Expense */}
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg p-6 text-white animate-scale-in">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Toplam Gider</h3>
            <TrendingDown className="w-5 h-5 opacity-80" />
          </div>
          <p className="text-3xl font-bold">₺0,00</p>
        </div>

        {/* Balance */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white animate-scale-in">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Kalan Bakiye</h3>
            <Wallet className="w-5 h-5 opacity-80" />
          </div>
          <p className="text-3xl font-bold">₺0,00</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Total Income */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white animate-scale-in">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Toplam Gelir</h3>
          <TrendingUp className="w-5 h-5 opacity-80" />
        </div>
        <p className="text-3xl font-bold">{formatCurrency(totalIncome, defaultCurrency)}</p>
      </div>

      {/* Total Expense */}
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg p-6 text-white animate-scale-in">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Toplam Gider</h3>
          <TrendingDown className="w-5 h-5 opacity-80" />
        </div>
        <p className="text-3xl font-bold">{formatCurrency(totalExpense, defaultCurrency)}</p>
      </div>

      {/* Balance */}
      <div
        className={`bg-gradient-to-br rounded-2xl shadow-lg p-6 text-white animate-scale-in ${
          balance >= 0
            ? "from-blue-500 to-blue-600"
            : "from-orange-500 to-orange-600"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Kalan Bakiye</h3>
          <Wallet className="w-5 h-5 opacity-80" />
        </div>
        <p className="text-3xl font-bold">{formatCurrency(balance, defaultCurrency)}</p>
      </div>
    </div>
  );
});

