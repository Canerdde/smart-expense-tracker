"use client";

import { Lightbulb, TrendingUp, AlertTriangle, PiggyBank } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { useMemo } from "react";

export function DataInsights() {
  const transactions = useExpenseStore((state) => state.transactions);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const insights = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const incomes = transactions.filter((t) => t.type === "income");

    // Calculate averages
    const avgExpense = expenses.length > 0
      ? expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length
      : 0;

    // Find anomalies (transactions 3x above average)
    const anomalies = expenses.filter((t) => t.amount > avgExpense * 3);

    // Find spending patterns
    const categoryTotals = new Map<string, number>();
    expenses.forEach((t) => {
      const current = categoryTotals.get(t.category) || 0;
      categoryTotals.set(t.category, current + t.amount);
    });

    const topCategory = Array.from(categoryTotals.entries())
      .sort((a, b) => b[1] - a[1])[0];

    // Calculate savings potential
    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // Spending trend
    const sortedExpenses = [...expenses].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const firstHalf = sortedExpenses.slice(0, Math.floor(sortedExpenses.length / 2));
    const secondHalf = sortedExpenses.slice(Math.floor(sortedExpenses.length / 2));

    const firstHalfAvg =
      firstHalf.length > 0
        ? firstHalf.reduce((sum, t) => sum + t.amount, 0) / firstHalf.length
        : 0;
    const secondHalfAvg =
      secondHalf.length > 0
        ? secondHalf.reduce((sum, t) => sum + t.amount, 0) / secondHalf.length
        : 0;

    const trend = secondHalfAvg > firstHalfAvg ? "increasing" : "decreasing";

    return {
      anomalies,
      topCategory,
      savingsRate,
      trend,
      avgExpense,
    };
  }, [transactions]);

  const recommendations = useMemo(() => {
    const recs: Array<{ type: "warning" | "info" | "success"; message: string; icon: any }> = [];

    if (insights.anomalies.length > 0) {
      recs.push({
        type: "warning",
        message: `${insights.anomalies.length} alışılmadık yüksek harcama tespit edildi. Bunları gözden geçirmek ister misiniz?`,
        icon: AlertTriangle,
      });
    }

    if (insights.savingsRate < 10 && insights.savingsRate > 0) {
      recs.push({
        type: "info",
        message: `Tasarruf oranınız %${insights.savingsRate.toFixed(1)}. Daha fazla tasarruf için harcamalarınızı gözden geçirebilirsiniz.`,
        icon: PiggyBank,
      });
    } else if (insights.savingsRate >= 20) {
      recs.push({
        type: "success",
        message: `Harika! Tasarruf oranınız %${insights.savingsRate.toFixed(1)}. Bu mükemmel bir oran!`,
        icon: TrendingUp,
      });
    }

    if (insights.trend === "increasing") {
      recs.push({
        type: "warning",
        message: "Harcama trendiniz artıyor. Bütçenizi gözden geçirmenizi öneririz.",
        icon: TrendingUp,
      });
    }

    if (insights.topCategory) {
      recs.push({
        type: "info",
        message: `En çok harcama yaptığınız kategori: ${insights.topCategory[0]}. Bu kategoride bütçe belirlemeyi düşünebilirsiniz.`,
        icon: Lightbulb,
      });
    }

    return recs;
  }, [insights]);

  if (recommendations.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Veri Öngörüleri
        </h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Yeterli veri bulunmuyor. Daha fazla işlem ekledikçe öngörüler burada görünecek.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Veri Öngörüleri ve Öneriler
      </h3>

      <div className="space-y-4">
        {recommendations.map((rec, index) => {
          const Icon = rec.icon;
          const colors = {
            warning: "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-200",
            info: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200",
            success: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200",
          };

          return (
            <div
              key={index}
              className={`p-4 rounded-xl border ${colors[rec.type]} flex items-start gap-3 animate-slide-up`}
            >
              <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium flex-1">{rec.message}</p>
            </div>
          );
        })}
      </div>

      {insights.anomalies.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">
            Alışılmadık Harcamalar
          </h4>
          <div className="space-y-2">
            {insights.anomalies.slice(0, 5).map((anomaly) => (
              <div
                key={anomaly.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {anomaly.description}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {anomaly.category} • {new Date(anomaly.date).toLocaleDateString("tr-TR")}
                  </p>
                </div>
                <span className="font-bold text-orange-600 dark:text-orange-400">
                  {formatCurrency(anomaly.amount, defaultCurrency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

