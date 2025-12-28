import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Transaction,
  TransactionType,
  Budget,
  Currency,
  CustomCategory,
  RecurringTransaction,
  TransactionTemplate,
  SpendingGoal,
  DashboardWidget,
  SavedFilter,
  Statistics,
  RecurrenceType,
  GoalPeriod,
} from "@/types";
import { addDays, addWeeks, addMonths, addYears, format, parseISO, isBefore, isAfter } from "date-fns";

interface ExpenseStore {
  // Existing
  transactions: Transaction[];
  budgets: Budget[];
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, transaction: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  deleteTransactions: (ids: string[]) => void;
  getTransactionsByType: (type: TransactionType) => Transaction[];
  getFilteredTransactions: (filters: {
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  }) => Transaction[];
  getTotalIncome: () => number;
  getTotalExpense: () => number;
  getBalance: () => number;
  getCategorySummary: (type: TransactionType) => { category: string; amount: number }[];
  getMonthlySummary: (year: number, month: number) => {
    income: number;
    expense: number;
    balance: number;
  };
  addBudget: (budget: Budget) => void;
  updateBudget: (category: string, type: TransactionType, limit: number) => void;
  deleteBudget: (category: string, type: TransactionType) => void;
  getBudget: (category: string, type: TransactionType) => Budget | undefined;
  getBudgetStatus: (category: string, type: TransactionType) => {
    limit: number;
    spent: number;
    remaining: number;
    percentage: number;
  } | null;
  exportData: () => string;
  importData: (data: string) => void;

  // Currency
  defaultCurrency: Currency;
  setDefaultCurrency: (currency: Currency) => void;
  currencyRates: Record<string, number>;
  updateCurrencyRate: (from: Currency, to: Currency, rate: number) => void;
  convertCurrency: (amount: number, from: Currency, to: Currency) => number;

  // Custom Categories
  customCategories: CustomCategory[];
  addCustomCategory: (category: Omit<CustomCategory, "id">) => void;
  updateCustomCategory: (id: string, category: Partial<CustomCategory>) => void;
  deleteCustomCategory: (id: string) => void;
  getAllCategories: (type: TransactionType) => string[];

  // Recurring Transactions
  recurringTransactions: RecurringTransaction[];
  addRecurringTransaction: (recurring: Omit<RecurringTransaction, "id" | "nextExecution">) => void;
  updateRecurringTransaction: (id: string, recurring: Partial<RecurringTransaction>) => void;
  deleteRecurringTransaction: (id: string) => void;
  executeRecurringTransactions: () => void;
  getActiveRecurringTransactions: () => RecurringTransaction[];

  // Templates
  templates: TransactionTemplate[];
  addTemplate: (template: Omit<TransactionTemplate, "id">) => void;
  updateTemplate: (id: string, template: Partial<TransactionTemplate>) => void;
  deleteTemplate: (id: string) => void;
  createTransactionFromTemplate: (templateId: string, date?: string) => void;

  // Goals
  goals: SpendingGoal[];
  addGoal: (goal: Omit<SpendingGoal, "id">) => void;
  updateGoal: (id: string, goal: Partial<SpendingGoal>) => void;
  deleteGoal: (id: string) => void;
  getGoalProgress: (goalId: string) => {
    current: number;
    target: number;
    percentage: number;
    remaining: number;
  } | null;

  // Dashboard Widgets
  widgets: DashboardWidget[];
  addWidget: (widget: Omit<DashboardWidget, "id">) => void;
  updateWidget: (id: string, widget: Partial<DashboardWidget>) => void;
  deleteWidget: (id: string) => void;
  reorderWidgets: (widgets: DashboardWidget[]) => void;

  // Saved Filters
  savedFilters: SavedFilter[];
  addSavedFilter: (filter: Omit<SavedFilter, "id">) => void;
  updateSavedFilter: (id: string, filter: Partial<SavedFilter>) => void;
  deleteSavedFilter: (id: string) => void;

  // Statistics
  getStatistics: (startDate?: string, endDate?: string) => Statistics;
  getTrendData: (period: "monthly" | "weekly" | "yearly", months?: number) => Array<{
    period: string;
    income: number;
    expense: number;
    balance: number;
  }>;
  getYearlyComparison: (year: number) => Array<{
    month: number;
    income: number;
    expense: number;
    balance: number;
  }>;
}

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const calculateNextExecution = (
  recurrenceType: RecurrenceType,
  lastDate: string,
  recurrenceDay?: number
): string => {
  const date = parseISO(lastDate);
  let nextDate: Date;

  switch (recurrenceType) {
    case "daily":
      nextDate = addDays(date, 1);
      break;
    case "weekly":
      nextDate = addWeeks(date, 1);
      break;
    case "monthly":
      nextDate = addMonths(date, 1);
      if (recurrenceDay) {
        nextDate.setDate(recurrenceDay);
      }
      break;
    case "yearly":
      nextDate = addYears(date, 1);
      break;
    default:
      nextDate = addMonths(date, 1);
  }

  return format(nextDate, "yyyy-MM-dd");
};

export const useExpenseStore = create<ExpenseStore>()(
  persist(
    (set, get) => ({
      transactions: [],
      budgets: [],
      defaultCurrency: "TRY",
      currencyRates: {},
      customCategories: [],
      recurringTransactions: [],
      templates: [],
      goals: [],
      widgets: [],
      savedFilters: [],

      // Existing functions
      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: generateId(),
        };
        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
      },

      updateTransaction: (id, transaction) => {
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...transaction, id } : t
          ),
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
      },

      deleteTransactions: (ids) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => !ids.includes(t.id)),
        }));
      },

      getTransactionsByType: (type) => {
        return get().transactions.filter((t) => t.type === type);
      },

      getTotalIncome: () => {
        return get()
          .transactions.filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0);
      },

      getTotalExpense: () => {
        return get()
          .transactions.filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);
      },

      getBalance: () => {
        return get().getTotalIncome() - get().getTotalExpense();
      },

      getCategorySummary: (type) => {
        const transactions = get().transactions.filter((t) => t.type === type);
        const categoryMap = new Map<string, number>();

        transactions.forEach((t) => {
          const current = categoryMap.get(t.category) || 0;
          categoryMap.set(t.category, current + t.amount);
        });

        return Array.from(categoryMap.entries()).map(([category, amount]) => ({
          category,
          amount,
        }));
      },

      getFilteredTransactions: (filters) => {
        let filtered = [...get().transactions];

        if (filters.type) {
          filtered = filtered.filter((t) => t.type === filters.type);
        }

        if (filters.category) {
          filtered = filtered.filter((t) => t.category === filters.category);
        }

        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filtered = filtered.filter(
            (t) =>
              t.description.toLowerCase().includes(searchLower) ||
              t.category.toLowerCase().includes(searchLower)
          );
        }

        if (filters.startDate) {
          filtered = filtered.filter((t) => t.date >= filters.startDate!);
        }

        if (filters.endDate) {
          filtered = filtered.filter((t) => t.date <= filters.endDate!);
        }

        if (filters.minAmount !== undefined) {
          filtered = filtered.filter((t) => t.amount >= filters.minAmount!);
        }

        if (filters.maxAmount !== undefined) {
          filtered = filtered.filter((t) => t.amount <= filters.maxAmount!);
        }

        return filtered;
      },

      getMonthlySummary: (year, month) => {
        const transactions = get().transactions.filter((t) => {
          const date = new Date(t.date);
          return date.getFullYear() === year && date.getMonth() === month - 1;
        });

        const income = transactions
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0);

        const expense = transactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          income,
          expense,
          balance: income - expense,
        };
      },

      addBudget: (budget) => {
        set((state) => {
          const exists = state.budgets.some(
            (b) => b.category === budget.category && b.type === budget.type
          );
          if (exists) {
            return state;
          }
          return {
            budgets: [...state.budgets, budget],
          };
        });
      },

      updateBudget: (category, type, limit) => {
        set((state) => ({
          budgets: state.budgets.map((b) =>
            b.category === category && b.type === type
              ? { ...b, limit }
              : b
          ),
        }));
      },

      deleteBudget: (category, type) => {
        set((state) => ({
          budgets: state.budgets.filter(
            (b) => !(b.category === category && b.type === type)
          ),
        }));
      },

      getBudget: (category, type) => {
        return get().budgets.find(
          (b) => b.category === category && b.type === type
        );
      },

      getBudgetStatus: (category, type) => {
        const budget = get().getBudget(category, type);
        if (!budget) return null;

        const spent = get()
          .transactions.filter(
            (t) => t.category === category && t.type === type
          )
          .reduce((sum, t) => sum + t.amount, 0);

        const remaining = budget.limit - spent;
        const percentage = (spent / budget.limit) * 100;

        return {
          limit: budget.limit,
          spent,
          remaining,
          percentage: Math.min(percentage, 100),
        };
      },

      exportData: () => {
        const data = {
          transactions: get().transactions,
          budgets: get().budgets,
          customCategories: get().customCategories,
          recurringTransactions: get().recurringTransactions,
          templates: get().templates,
          goals: get().goals,
          exportDate: new Date().toISOString(),
        };
        return JSON.stringify(data, null, 2);
      },

      importData: (dataString) => {
        try {
          const data = JSON.parse(dataString);
          if (data.transactions && Array.isArray(data.transactions)) {
            set((state) => ({ transactions: data.transactions }));
          }
          if (data.budgets && Array.isArray(data.budgets)) {
            set((state) => ({ budgets: data.budgets }));
          }
          if (data.customCategories && Array.isArray(data.customCategories)) {
            set((state) => ({ customCategories: data.customCategories }));
          }
          if (data.recurringTransactions && Array.isArray(data.recurringTransactions)) {
            set((state) => ({ recurringTransactions: data.recurringTransactions }));
          }
          if (data.templates && Array.isArray(data.templates)) {
            set((state) => ({ templates: data.templates }));
          }
          if (data.goals && Array.isArray(data.goals)) {
            set((state) => ({ goals: data.goals }));
          }
          return true;
        } catch (error) {
          console.error("Import error:", error);
          return false;
        }
      },

      // Currency functions
      setDefaultCurrency: (currency) => {
        set({ defaultCurrency: currency });
      },

      updateCurrencyRate: (from, to, rate) => {
        const key = `${from}_${to}`;
        set((state) => ({
          currencyRates: {
            ...state.currencyRates,
            [key]: rate,
            [`${to}_${from}`]: 1 / rate,
          },
        }));
      },

      convertCurrency: (amount, from, to) => {
        if (from === to) return amount;
        const key = `${from}_${to}`;
        const rate = get().currencyRates[key] || 1;
        return amount * rate;
      },

      // Custom Categories
      addCustomCategory: (category) => {
        const newCategory: CustomCategory = {
          ...category,
          id: generateId(),
        };
        set((state) => ({
          customCategories: [...state.customCategories, newCategory],
        }));
      },

      updateCustomCategory: (id, category) => {
        set((state) => ({
          customCategories: state.customCategories.map((c) =>
            c.id === id ? { ...c, ...category } : c
          ),
        }));
      },

      deleteCustomCategory: (id) => {
        set((state) => ({
          customCategories: state.customCategories.filter((c) => c.id !== id),
        }));
      },

      getAllCategories: (type) => {
        const defaultCategories =
          type === "income"
            ? ["Maaş", "Freelance", "Yatırım", "Hediye", "Diğer"]
            : ["Yemek", "Ulaşım", "Alışveriş", "Faturalar", "Eğlence", "Sağlık", "Eğitim", "Diğer"];

        const custom = get()
          .customCategories.filter((c) => c.type === type)
          .map((c) => c.name);

        return [...defaultCategories, ...custom];
      },

      // Recurring Transactions
      addRecurringTransaction: (recurring) => {
        const nextExecution = calculateNextExecution(
          recurring.recurrenceType,
          recurring.startDate,
          recurring.recurrenceDay
        );
        const newRecurring: RecurringTransaction = {
          ...recurring,
          id: generateId(),
          nextExecution,
        };
        set((state) => ({
          recurringTransactions: [...state.recurringTransactions, newRecurring],
        }));
      },

      updateRecurringTransaction: (id, recurring) => {
        set((state) => ({
          recurringTransactions: state.recurringTransactions.map((r) => {
            if (r.id === id) {
              const updated = { ...r, ...recurring };
              if (recurring.recurrenceType || recurring.startDate) {
                updated.nextExecution = calculateNextExecution(
                  updated.recurrenceType,
                  updated.startDate,
                  updated.recurrenceDay
                );
              }
              return updated;
            }
            return r;
          }),
        }));
      },

      deleteRecurringTransaction: (id) => {
        set((state) => ({
          recurringTransactions: state.recurringTransactions.filter((r) => r.id !== id),
        }));
      },

      executeRecurringTransactions: () => {
        const today = format(new Date(), "yyyy-MM-dd");
        const recurring = get().getActiveRecurringTransactions();

        recurring.forEach((r) => {
          if (r.nextExecution <= today && (!r.endDate || r.endDate >= today)) {
            get().addTransaction({
              ...r.baseTransaction,
              date: r.nextExecution,
            });

            const nextExecution = calculateNextExecution(
              r.recurrenceType,
              r.nextExecution,
              r.recurrenceDay
            );

            get().updateRecurringTransaction(r.id, {
              lastExecuted: r.nextExecution,
              nextExecution,
            });
          }
        });
      },

      getActiveRecurringTransactions: () => {
        return get()
          .recurringTransactions.filter((r) => r.isActive);
      },

      // Templates
      addTemplate: (template) => {
        const newTemplate: TransactionTemplate = {
          ...template,
          id: generateId(),
        };
        set((state) => ({
          templates: [...state.templates, newTemplate],
        }));
      },

      updateTemplate: (id, template) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, ...template } : t
          ),
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        }));
      },

      createTransactionFromTemplate: (templateId, date) => {
        const template = get().templates.find((t) => t.id === templateId);
        if (!template) return;

        get().addTransaction({
          type: template.type,
          amount: template.amount,
          category: template.category,
          description: template.description,
          date: date || format(new Date(), "yyyy-MM-dd"),
        });
      },

      // Goals
      addGoal: (goal) => {
        const newGoal: SpendingGoal = {
          ...goal,
          id: generateId(),
        };
        set((state) => ({
          goals: [...state.goals, newGoal],
        }));
      },

      updateGoal: (id, goal) => {
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...goal } : g)),
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        }));
      },

      getGoalProgress: (goalId) => {
        const goal = get().goals.find((g) => g.id === goalId);
        if (!goal) return null;

        const now = new Date();
        const start = parseISO(goal.startDate);
        const end = goal.endDate ? parseISO(goal.endDate) : null;

        let transactions = get().transactions.filter((t) => {
          const tDate = parseISO(t.date);
          if (isBefore(tDate, start)) return false;
          if (end && isAfter(tDate, end)) return false;
          if (goal.category && t.category !== goal.category) return false;
          return t.type === "expense";
        });

        // Filter by period
        if (goal.period === "daily") {
          const today = format(now, "yyyy-MM-dd");
          transactions = transactions.filter((t) => t.date === today);
        } else if (goal.period === "weekly") {
          const weekStart = format(addDays(now, -now.getDay()), "yyyy-MM-dd");
          transactions = transactions.filter((t) => t.date >= weekStart);
        } else if (goal.period === "monthly") {
          const monthStart = format(new Date(now.getFullYear(), now.getMonth(), 1), "yyyy-MM-dd");
          transactions = transactions.filter((t) => t.date >= monthStart);
        }

        const current = transactions.reduce((sum, t) => sum + t.amount, 0);
        const percentage = (current / goal.targetAmount) * 100;
        const remaining = Math.max(0, goal.targetAmount - current);

        return {
          current,
          target: goal.targetAmount,
          percentage: Math.min(percentage, 100),
          remaining,
        };
      },

      // Dashboard Widgets
      addWidget: (widget) => {
        const newWidget: DashboardWidget = {
          ...widget,
          id: generateId(),
        };
        set((state) => ({
          widgets: [...state.widgets, newWidget],
        }));
      },

      updateWidget: (id, widget) => {
        set((state) => ({
          widgets: state.widgets.map((w) => (w.id === id ? { ...w, ...widget } : w)),
        }));
      },

      deleteWidget: (id) => {
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
        }));
      },

      reorderWidgets: (widgets) => {
        set({ widgets });
      },

      // Saved Filters
      addSavedFilter: (filter) => {
        const newFilter: SavedFilter = {
          ...filter,
          id: generateId(),
        };
        set((state) => ({
          savedFilters: [...state.savedFilters, newFilter],
        }));
      },

      updateSavedFilter: (id, filter) => {
        set((state) => ({
          savedFilters: state.savedFilters.map((f) =>
            f.id === id ? { ...f, ...filter } : f
          ),
        }));
      },

      deleteSavedFilter: (id) => {
        set((state) => ({
          savedFilters: state.savedFilters.filter((f) => f.id !== id),
        }));
      },

      // Statistics
      getStatistics: (startDate, endDate) => {
        let transactions = get().transactions;

        if (startDate) {
          transactions = transactions.filter((t) => t.date >= startDate);
        }
        if (endDate) {
          transactions = transactions.filter((t) => t.date <= endDate);
        }

        const expenses = transactions.filter((t) => t.type === "expense");
        const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

        // Calculate averages
        const days = endDate && startDate
          ? Math.ceil((parseISO(endDate).getTime() - parseISO(startDate).getTime()) / (1000 * 60 * 60 * 24)) || 1
          : 30;
        const weeks = days / 7;
        const months = days / 30;

        const averageDaily = totalExpense / days;
        const averageWeekly = totalExpense / weeks;
        const averageMonthly = totalExpense / months;

        // Top spending days
        const dayMap = new Map<string, number>();
        expenses.forEach((t) => {
          const current = dayMap.get(t.date) || 0;
          dayMap.set(t.date, current + t.amount);
        });
        const topSpendingDays = Array.from(dayMap.entries())
          .map(([date, amount]) => ({ date, amount }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        // Top transactions
        const topTransactions = [...expenses]
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        // Category averages
        const categoryMap = new Map<string, { total: number; count: number }>();
        expenses.forEach((t) => {
          const current = categoryMap.get(t.category) || { total: 0, count: 0 };
          categoryMap.set(t.category, {
            total: current.total + t.amount,
            count: current.count + 1,
          });
        });
        const categoryAverages = Array.from(categoryMap.entries()).map(
          ([category, data]) => ({
            category,
            average: data.total / data.count,
          })
        );

        // Trend calculation
        const sortedTransactions = [...expenses].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
        const firstHalf = sortedTransactions.slice(0, Math.floor(sortedTransactions.length / 2));
        const secondHalf = sortedTransactions.slice(Math.floor(sortedTransactions.length / 2));

        const firstHalfTotal = firstHalf.reduce((sum, t) => sum + t.amount, 0);
        const secondHalfTotal = secondHalf.reduce((sum, t) => sum + t.amount, 0);

        let trend: "increasing" | "decreasing" | "stable" = "stable";
        let trendPercentage = 0;

        if (firstHalfTotal > 0) {
          trendPercentage = ((secondHalfTotal - firstHalfTotal) / firstHalfTotal) * 100;
          if (trendPercentage > 5) trend = "increasing";
          else if (trendPercentage < -5) trend = "decreasing";
        }

        return {
          averageDaily,
          averageWeekly,
          averageMonthly,
          topSpendingDays,
          topTransactions,
          categoryAverages,
          trend,
          trendPercentage: Math.abs(trendPercentage),
        };
      },

      getTrendData: (period, months = 12) => {
        const now = new Date();
        const data: Array<{
          period: string;
          income: number;
          expense: number;
          balance: number;
        }> = [];

        for (let i = months - 1; i >= 0; i--) {
          let startDate: Date;
          let endDate: Date;
          let periodLabel: string;

          if (period === "monthly") {
            startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
            periodLabel = format(startDate, "MMM yyyy");
          } else if (period === "weekly") {
            startDate = addWeeks(now, -i);
            endDate = addDays(startDate, 6);
            periodLabel = `Hafta ${i + 1}`;
          } else {
            startDate = new Date(now.getFullYear() - i, 0, 1);
            endDate = new Date(now.getFullYear() - i, 11, 31);
            periodLabel = format(startDate, "yyyy");
          }

          const transactions = get().transactions.filter((t) => {
            const tDate = parseISO(t.date);
            return tDate >= startDate && tDate <= endDate;
          });

          const income = transactions
            .filter((t) => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);
          const expense = transactions
            .filter((t) => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);

          data.push({
            period: periodLabel,
            income,
            expense,
            balance: income - expense,
          });
        }

        return data;
      },

      getYearlyComparison: (year) => {
        const months: Array<{
          month: number;
          income: number;
          expense: number;
          balance: number;
        }> = [];

        for (let month = 1; month <= 12; month++) {
          const summary = get().getMonthlySummary(year, month);
          months.push({
            month,
            ...summary,
          });
        }

        return months;
      },
    }),
    {
      name: "expense-tracker-storage",
    }
  )
);
