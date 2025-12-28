/**
 * AI/ML Service for Smart Expense Tracker
 * Provides intelligent features like category suggestions, predictions, and anomaly detection
 */

import { Transaction, TransactionType } from "@/types";

// Category keyword mapping for automatic suggestions
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  // Income categories
  Maaş: ["maaş", "salary", "wage", "aylık", "ödenek"],
  Freelance: ["freelance", "proje", "project", "serbest", "danışmanlık"],
  Yatırım: ["yatırım", "investment", "dividend", "faiz", "kar payı"],
  Hediye: ["hediye", "gift", "bağış", "donation", "yardım"],

  // Expense categories
  Yemek: ["yemek", "food", "restaurant", "cafe", "kahve", "kahvaltı", "öğle", "akşam", "mcdonald", "burger", "pizza"],
  Ulaşım: ["ulaşım", "transport", "taksi", "uber", "metro", "otobüs", "benzin", "yakıt", "park", "otopark"],
  Alışveriş: ["alışveriş", "shopping", "market", "migros", "a101", "bim", "şok", "h&m", "zara", "nike"],
  Faturalar: ["fatura", "bill", "elektrik", "su", "doğalgaz", "internet", "telefon", "vodafone", "turkcell", "turk telekom"],
  Eğlence: ["eğlence", "entertainment", "sinema", "tiyatro", "konser", "netflix", "spotify", "oyun"],
  Sağlık: ["sağlık", "health", "eczane", "pharmacy", "doktor", "hastane", "ilac", "vitamin"],
  Eğitim: ["eğitim", "education", "kurs", "kitap", "okul", "üniversite", "ders"],
};

/**
 * Suggest category based on transaction description
 */
export function suggestCategory(description: string, type: TransactionType): string {
  const lowerDesc = description.toLowerCase();
  const categories = type === "income" 
    ? ["Maaş", "Freelance", "Yatırım", "Hediye"]
    : ["Yemek", "Ulaşım", "Alışveriş", "Faturalar", "Eğlence", "Sağlık", "Eğitim"];

  // Find matching category
  for (const category of categories) {
    const keywords = CATEGORY_KEYWORDS[category] || [];
    if (keywords.some(keyword => lowerDesc.includes(keyword))) {
      return category;
    }
  }

  return "Diğer";
}

/**
 * Predict next month's expenses based on historical data
 */
export function predictNextMonthExpense(transactions: Transaction[]): {
  predicted: number;
  confidence: number;
  breakdown: { category: string; amount: number }[];
} {
  const expenses = transactions.filter(t => t.type === "expense");
  if (expenses.length === 0) {
    return { predicted: 0, confidence: 0, breakdown: [] };
  }

  // Group by month
  const monthlyTotals: number[] = [];
  const categoryTotals = new Map<string, number[]>();

  expenses.forEach(expense => {
    const date = new Date(expense.date);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
    
    // Simple average for prediction
    const category = expense.category;
    if (!categoryTotals.has(category)) {
      categoryTotals.set(category, []);
    }
    categoryTotals.get(category)!.push(expense.amount);
  });

  // Calculate average per category
  const breakdown: { category: string; amount: number }[] = [];
  let totalPredicted = 0;

  categoryTotals.forEach((amounts, category) => {
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const predicted = avg * 1.05; // 5% inflation adjustment
    breakdown.push({ category, amount: predicted });
    totalPredicted += predicted;
  });

  // Confidence based on data points
  const confidence = Math.min(100, (expenses.length / 30) * 100);

  return {
    predicted: Math.round(totalPredicted),
    confidence: Math.round(confidence),
    breakdown: breakdown.sort((a, b) => b.amount - a.amount),
  };
}

/**
 * Detect anomalies in transactions
 */
export function detectAnomalies(transactions: Transaction[]): Transaction[] {
  const expenses = transactions.filter(t => t.type === "expense");
  if (expenses.length < 3) return [];

  // Calculate statistics
  const amounts = expenses.map(t => t.amount);
  const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - mean, 2), 0) / amounts.length;
  const stdDev = Math.sqrt(variance);

  // Anomaly threshold: 2 standard deviations
  const threshold = mean + (2 * stdDev);

  return expenses.filter(t => t.amount > threshold);
}

/**
 * Suggest budget based on historical spending
 */
export function suggestBudget(
  category: string,
  transactions: Transaction[],
  type: TransactionType
): { suggested: number; reasoning: string } {
  const categoryTransactions = transactions.filter(
    t => t.type === type && t.category === category
  );

  if (categoryTransactions.length === 0) {
    return { suggested: 0, reasoning: "Bu kategori için yeterli veri yok" };
  }

  const amounts = categoryTransactions.map(t => t.amount);
  const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const max = Math.max(...amounts);
  const min = Math.min(...amounts);

  // Suggest based on average + 20% buffer
  const suggested = Math.round(avg * 1.2);

  let reasoning = `Geçmiş ${categoryTransactions.length} işlemin ortalaması: ${avg.toFixed(0)}₺`;
  if (max > avg * 1.5) {
    reasoning += `. En yüksek harcama: ${max.toFixed(0)}₺`;
  }

  return { suggested, reasoning };
}

/**
 * Detect spending patterns
 */
export function detectSpendingPatterns(transactions: Transaction[]): {
  weeklyPattern: { day: string; avgAmount: number }[];
  monthlyPattern: { week: number; avgAmount: number }[];
  categoryPatterns: { category: string; frequency: number; avgAmount: number }[];
} {
  const expenses = transactions.filter(t => t.type === "expense");
  
  // Weekly pattern (day of week)
  const weeklyMap = new Map<number, number[]>();
  expenses.forEach(expense => {
    const date = new Date(expense.date);
    const dayOfWeek = date.getDay();
    if (!weeklyMap.has(dayOfWeek)) {
      weeklyMap.set(dayOfWeek, []);
    }
    weeklyMap.get(dayOfWeek)!.push(expense.amount);
  });

  const dayNames = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const weeklyPattern = Array.from(weeklyMap.entries())
    .map(([day, amounts]) => ({
      day: dayNames[day],
      avgAmount: amounts.reduce((a, b) => a + b, 0) / amounts.length,
    }))
    .sort((a, b) => b.avgAmount - a.avgAmount);

  // Monthly pattern (week of month)
  const monthlyMap = new Map<number, number[]>();
  expenses.forEach(expense => {
    const date = new Date(expense.date);
    const weekOfMonth = Math.ceil(date.getDate() / 7);
    if (!monthlyMap.has(weekOfMonth)) {
      monthlyMap.set(weekOfMonth, []);
    }
    monthlyMap.get(weekOfMonth)!.push(expense.amount);
  });

  const monthlyPattern = Array.from(monthlyMap.entries())
    .map(([week, amounts]) => ({
      week,
      avgAmount: amounts.reduce((a, b) => a + b, 0) / amounts.length,
    }))
    .sort((a, b) => a.week - b.week);

  // Category patterns
  const categoryMap = new Map<string, { amounts: number[]; count: number }>();
  expenses.forEach(expense => {
    if (!categoryMap.has(expense.category)) {
      categoryMap.set(expense.category, { amounts: [], count: 0 });
    }
    const data = categoryMap.get(expense.category)!;
    data.amounts.push(expense.amount);
    data.count++;
  });

  const categoryPatterns = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      frequency: data.count,
      avgAmount: data.amounts.reduce((a, b) => a + b, 0) / data.amounts.length,
    }))
    .sort((a, b) => b.frequency - a.frequency);

  return { weeklyPattern, monthlyPattern, categoryPatterns };
}

