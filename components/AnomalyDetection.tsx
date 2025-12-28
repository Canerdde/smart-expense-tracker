"use client";

import { useExpenseStore } from "@/store/expenseStore";
import { detectAnomalies } from "@/utils/aiService";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useMemo } from "react";

export function AnomalyDetection() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const anomalies = useMemo(() => {
    return detectAnomalies(transactions);
  }, [transactions]);

  if (anomalies.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Anomali Tespiti
        </h3>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            Alışılmadık harcama tespit edilmedi
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Alışılmadık Harcamalar Tespit Edildi
        </h3>
      </div>

      <div className="space-y-3">
        {anomalies.slice(0, 5).map((anomaly) => (
          <div
            key={anomaly.id}
            className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-semibold text-gray-800 dark:text-gray-100">
                  {anomaly.description}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {anomaly.category} • {format(new Date(anomaly.date), "dd MMMM yyyy", { locale: tr })}
                </p>
              </div>
              <div className="text-right ml-4">
                <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {formatCurrency(anomaly.amount, defaultCurrency)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Ortalamadan yüksek
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {anomalies.length > 5 && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
          +{anomalies.length - 5} daha fazla anomali tespit edildi
        </p>
      )}
    </div>
  );
}

