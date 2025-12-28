export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface CategorySummary {
  category: string;
  amount: number;
  type: TransactionType;
}

export interface Summary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface Budget {
  category: string;
  limit: number;
  type: TransactionType;
}

// Para birimi
export type Currency = "TRY" | "USD" | "EUR" | "GBP" | "JPY" | "CNY";

export interface CurrencyRate {
  from: Currency;
  to: Currency;
  rate: number;
  lastUpdated: string;
}

// Kategori özelleştirme
export interface CustomCategory {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  group?: string;
}

// Tekrarlayan işlemler
export type RecurrenceType = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringTransaction {
  id: string;
  baseTransaction: Omit<Transaction, "id" | "date">;
  recurrenceType: RecurrenceType;
  recurrenceDay?: number; // Ayın kaçıncı günü veya haftanın kaçıncı günü
  startDate: string;
  endDate?: string;
  lastExecuted?: string;
  nextExecution: string;
  isActive: boolean;
}

// İşlem şablonları
export interface TransactionTemplate {
  id: string;
  name: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  currency?: Currency;
}

// Harcama hedefleri
export type GoalPeriod = "daily" | "weekly" | "monthly" | "yearly";

export interface SpendingGoal {
  id: string;
  name: string;
  targetAmount: number;
  period: GoalPeriod;
  category?: string;
  startDate: string;
  endDate?: string;
  currency: Currency;
}

// Dashboard widget'ları
export type WidgetType =
  | "summary"
  | "chart"
  | "recent"
  | "stats"
  | "goals"
  | "budget";

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  position: { x: number; y: number };
  size: { w: number; h: number };
  config?: Record<string, any>;
}

// Gelişmiş filtreler
export interface SavedFilter {
  id: string;
  name: string;
  filters: {
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  };
}

// İstatistikler
export interface Statistics {
  averageDaily: number;
  averageWeekly: number;
  averageMonthly: number;
  topSpendingDays: Array<{ date: string; amount: number }>;
  topTransactions: Transaction[];
  categoryAverages: Array<{ category: string; average: number }>;
  trend: "increasing" | "decreasing" | "stable";
  trendPercentage: number;
}

// Sosyal özellikler
export interface Group {
  id: string;
  name: string;
  description?: string;
  members: GroupMember[];
  sharedBudgets: SharedBudget[];
  createdAt: string;
  createdBy: string;
}

export interface GroupMember {
  userId: string;
  name: string;
  email?: string;
  role: "owner" | "admin" | "member";
  joinedAt: string;
}

export interface SharedBudget {
  id: string;
  groupId: string;
  name: string;
  category?: string;
  limit: number;
  period: GoalPeriod;
  currency: Currency;
  startDate: string;
  endDate?: string;
}

export interface SharedTransaction extends Transaction {
  groupId: string;
  userId: string;
  userName: string;
}

// Gamification
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt?: string;
  category: "spending" | "saving" | "consistency" | "milestone";
}

export interface UserStats {
  level: number;
  experience: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  badges: Badge[];
  achievements: Achievement[];
  lastTransactionDate?: string;
}

// Etiketleme
export interface Tag {
  id: string;
  name: string;
  color: string;
  group?: string;
  createdAt: string;
}

export interface TaggedTransaction extends Transaction {
  tags: string[]; // Tag IDs
}

// Fotoğraf ve belgeler
export interface Attachment {
  id: string;
  transactionId: string;
  type: "image" | "pdf" | "document";
  url: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

// Otomasyon kuralları
export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  conditions: RuleCondition[];
  actions: RuleAction[];
  createdAt: string;
}

export interface RuleCondition {
  field: "description" | "amount" | "category" | "date";
  operator: "contains" | "equals" | "greaterThan" | "lessThan" | "matches";
  value: string | number;
}

export interface RuleAction {
  type: "setCategory" | "addTag" | "setBudget" | "notify";
  value: string | number;
}

// Güvenlik
export interface SecuritySettings {
  encryptionEnabled: boolean;
  biometricEnabled: boolean;
  twoFactorEnabled: boolean;
  sessionTimeout: number; // minutes
  lastPasswordChange?: string;
}

export interface Session {
  id: string;
  userId: string;
  device: string;
  ip?: string;
  createdAt: string;
  lastActivity: string;
  expiresAt: string;
}

// Cloud sync
export interface CloudBackup {
  id: string;
  provider: "google" | "dropbox" | "onedrive" | "local";
  lastBackup: string;
  nextBackup?: string;
  autoBackup: boolean;
  backupFrequency: "daily" | "weekly" | "monthly";
}

export interface VersionHistory {
  id: string;
  version: number;
  timestamp: string;
  changes: string[];
  dataSnapshot: string; // JSON string
}

// Bildirimler
export interface Notification {
  id: string;
  type: "budget" | "goal" | "recurring" | "reminder" | "achievement";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  budgetAlerts: boolean;
  goalReminders: boolean;
  recurringReminders: boolean;
  achievementAlerts: boolean;
}

// i18n
export type Language = "tr" | "en" | "de" | "fr" | "es";

export interface Localization {
  language: Language;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  numberFormat: string;
}

// Raporlama
export interface ReportTemplate {
  id: string;
  name: string;
  type: "summary" | "detailed" | "comparison" | "custom";
  sections: ReportSection[];
  filters?: SavedFilter["filters"];
  format: "pdf" | "excel" | "html";
}

export interface ReportSection {
  type: "summary" | "transactions" | "charts" | "statistics";
  config?: Record<string, any>;
}

// Dashboard özelleştirme
export interface DashboardLayout {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  columns: number;
  theme?: string;
}

export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    foreground: string;
    accent: string;
  };
  isGradient: boolean;
  gradient?: string[];
}

