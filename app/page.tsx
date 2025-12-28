"use client";

import { useState, useEffect } from "react";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { SummaryCard } from "@/components/SummaryCard";
import { ChartSection } from "@/components/ChartSection";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FilterSection } from "@/components/FilterSection";
import { DateRangeSelector } from "@/components/DateRangeSelector";
import { ExportImportSection } from "@/components/ExportImportSection";
import { BudgetManager } from "@/components/BudgetManager";
import { TrendChart } from "@/components/TrendChart";
import { StatisticsPanel } from "@/components/StatisticsPanel";
import { RecurringTransactions } from "@/components/RecurringTransactions";
import { CategoryManager } from "@/components/CategoryManager";
import { CurrencySettings } from "@/components/CurrencySettings";
import { SpendingGoals } from "@/components/SpendingGoals";
import { TransactionTemplates } from "@/components/TransactionTemplates";
import { AdvancedFilters } from "@/components/AdvancedFilters";
import { PDFExport } from "@/components/PDFExport";
import { ExcelExport } from "@/components/ExcelExport";
import { PDFReport } from "@/components/PDFReportSimple";
import { ToastContainer } from "@/components/Toast";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { PWAInstaller } from "@/components/PWAInstaller";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { HeatmapChart } from "@/components/HeatmapChart";
import { SankeyChart } from "@/components/SankeyChart";
import { AreaChart } from "@/components/AreaChart";
import { DataInsights } from "@/components/DataInsights";
import { QuickActions } from "@/components/QuickActions";
import { PrintView } from "@/components/PrintView";
import { AccessibilitySettings } from "@/components/AccessibilitySettings";
import { LazyChartSection, LazyTrendChart, LazyAreaChart } from "@/components/LazyChart";
import { ExpensePrediction } from "@/components/ExpensePrediction";
import { AnomalyDetection } from "@/components/AnomalyDetection";
import { SmartBudgetSuggestions } from "@/components/SmartBudgetSuggestions";
import { SpendingPatterns } from "@/components/SpendingPatterns";
import { GamificationPanel } from "@/components/GamificationPanel";
import { GroupManager } from "@/components/GroupManager";
import { LanguageSelector } from "@/components/LanguageSelector";
import { TagManager } from "@/components/TagManager";
import { AutomationRules } from "@/components/AutomationRules";
import { NotificationCenter } from "@/components/NotificationCenter";
import { ThemeCustomizer } from "@/components/ThemeCustomizer";
import { DashboardCustomizer } from "@/components/DashboardCustomizer";
import { ReportBuilder } from "@/components/ReportBuilder";
import { ComparisonReport } from "@/components/ComparisonReport";
import { TimelineView } from "@/components/TimelineView";
import { AdvancedStatistics } from "@/components/AdvancedStatistics";
import { SavedFilters } from "@/components/SavedFilters";
import { AdvancedSearch } from "@/components/AdvancedSearch";
import { useToast } from "@/hooks/useToast";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useExpenseStore } from "@/store/expenseStore";
import { TransactionType } from "@/types";
import {
  Settings,
  BarChart3,
  Home as HomeIcon,
  Filter,
  Calendar,
  Target,
  Repeat,
  Tag,
  DollarSign,
  FileText,
  TrendingUp,
  Accessibility,
} from "lucide-react";

export default function Home() {
  const [filters, setFilters] = useState<{
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  }>({});

  const [dateRange, setDateRange] = useState<{
    startDate: string;
    endDate: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<"dashboard" | "analytics" | "settings">("dashboard");

  const { toasts, showToast, removeToast } = useToast();
  const executeRecurring = useExpenseStore((state) => state.executeRecurringTransactions);

  // Klavye kısayolları
  useKeyboardShortcuts([
    {
      key: "n",
      ctrl: true,
      action: () => {
        document.getElementById("expense-form")?.scrollIntoView({ behavior: "smooth" });
        showToast("İşlem ekleme formuna gidildi", "info");
      },
      description: "Yeni işlem ekle",
    },
    {
      key: "f",
      ctrl: true,
      action: () => {
        document.getElementById("filter-section")?.scrollIntoView({ behavior: "smooth" });
        showToast("Filtre bölümüne gidildi", "info");
      },
      description: "Filtrele",
    },
    {
      key: "s",
      ctrl: true,
      action: () => {
        setActiveTab("analytics");
        showToast("İstatistikler bölümüne gidildi", "info");
      },
      description: "İstatistikler",
    },
  ]);

  // Tekrarlayan işlemleri kontrol et
  useEffect(() => {
    const checkRecurring = () => {
      executeRecurring();
    };
    checkRecurring();
    const interval = setInterval(checkRecurring, 60000);
    return () => clearInterval(interval);
  }, [executeRecurring]);

  const handleDateChange = (start: string, end: string) => {
    setDateRange({ startDate: start, endDate: end });
    setFilters((prev) => ({
      ...prev,
      startDate: start,
      endDate: end,
    }));
  };

  const handleFilterChange = (newFilters: {
    type?: TransactionType;
    category?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    minAmount?: number;
    maxAmount?: number;
  }) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      startDate: newFilters.startDate ?? dateRange?.startDate,
      endDate: newFilters.endDate ?? dateRange?.endDate,
    }));
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300" suppressHydrationWarning>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      {mounted && (
        <>
          <PWAInstaller />
          <OfflineIndicator />
        </>
      )}

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-1">
              Smart Expense Tracker
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Finansal durumunuzu takip edin ve kontrol altına alın
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PrintView />
            <ExcelExport />
            <PDFReport />
            <NotificationCenter />
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 bg-white dark:bg-gray-800 rounded-xl p-1 shadow-md">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === "dashboard"
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <HomeIcon className="w-4 h-4" />
            Dashboard
          </button>
          <button
            id="analytics-tab"
            onClick={() => setActiveTab("analytics")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === "analytics"
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analizler
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === "settings"
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <Settings className="w-4 h-4" />
            Ayarlar
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <QuickActions />

            {/* Summary Cards - Always Visible */}
            <SummaryCard />

            {/* Quick Actions - Collapsible */}
            <CollapsibleSection
              title="Hızlı İşlemler"
              icon={<FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div id="expense-form">
                  <ExpenseForm />
                </div>
                <TransactionTemplates />
              </div>
            </CollapsibleSection>

            {/* Filters - Collapsible */}
            <CollapsibleSection
              title="Filtrele ve Ara"
              icon={<Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <div id="filter-section" className="space-y-4">
                <DateRangeSelector onDateChange={handleDateChange} />
                <FilterSection onFilterChange={handleFilterChange} />
                <AdvancedFilters onFilterChange={handleFilterChange} />
              </div>
            </CollapsibleSection>

            {/* Charts - Collapsible */}
            <CollapsibleSection
              title="Grafikler ve Analizler"
              icon={<BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <div className="space-y-6">
                <LazyChartSection />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <HeatmapChart />
                  <SankeyChart />
                </div>
                <LazyAreaChart period="monthly" months={6} />
              </div>
            </CollapsibleSection>

            {/* AI Features */}
            <CollapsibleSection
              title="AI ve Akıllı Özellikler"
              icon={<TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <div className="space-y-6">
                <ExpensePrediction />
                <AnomalyDetection />
                <SmartBudgetSuggestions />
                <SpendingPatterns />
              </div>
            </CollapsibleSection>

            {/* Data Insights */}
            <CollapsibleSection
              title="Veri Öngörüleri"
              icon={<TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <DataInsights />
            </CollapsibleSection>

            {/* Goals and Budgets - Collapsible */}
            <CollapsibleSection
              title="Hedefler ve Bütçeler"
              icon={<Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <div id="goals-section" className="space-y-6">
                <SpendingGoals />
                <BudgetManager />
              </div>
            </CollapsibleSection>

            {/* Gamification */}
            <CollapsibleSection
              title="Başarılar ve Rozetler"
              icon={<Target className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />}
              defaultOpen={false}
            >
              <GamificationPanel />
            </CollapsibleSection>

            {/* Social Features */}
            <CollapsibleSection
              title="Gruplar ve Paylaşımlar"
              icon={<Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <GroupManager />
            </CollapsibleSection>

            {/* Tags and Automation */}
            <CollapsibleSection
              title="Etiketler ve Otomasyon"
              icon={<Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <div className="space-y-6">
                <TagManager />
                <AutomationRules />
              </div>
            </CollapsibleSection>

            {/* Timeline View */}
            <CollapsibleSection
              title="Zaman Çizelgesi Görünümü"
              icon={<Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <TimelineView />
            </CollapsibleSection>

            {/* Advanced Statistics */}
            <CollapsibleSection
              title="Gelişmiş İstatistikler"
              icon={<BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <AdvancedStatistics />
            </CollapsibleSection>

            {/* Saved Filters */}
            <CollapsibleSection
              title="Kayıtlı Filtreler"
              icon={<Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <SavedFilters
                onApplyFilter={(filters) => {
                  handleFilterChange(filters);
                }}
              />
            </CollapsibleSection>

            {/* Advanced Search */}
            <CollapsibleSection
              title="Gelişmiş Arama"
              icon={<Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <AdvancedSearch
                onResults={(results) => {
                  // Results will be handled by filter system
                }}
              />
            </CollapsibleSection>

            {/* Transactions List - Always Visible */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <ExpenseList filters={filters} />
            </div>

            {/* Data Management - Collapsible */}
            <CollapsibleSection
              title="Veri Yönetimi"
              icon={<FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <ExportImportSection />
            </CollapsibleSection>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <LazyTrendChart period="monthly" months={12} />
            <StatisticsPanel />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <HeatmapChart />
              <SankeyChart />
            </div>
            <LazyAreaChart period="monthly" months={12} />
            <DataInsights />
            <ComparisonReport />
            <AdvancedStatistics />
            <TimelineView />
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <CollapsibleSection
              title="Tema Özelleştirme"
              icon={<Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <ThemeCustomizer />
            </CollapsibleSection>

            <CollapsibleSection
              title="Dashboard Özelleştirme"
              icon={<Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <DashboardCustomizer />
            </CollapsibleSection>

            <CollapsibleSection
              title="Rapor Oluşturucu"
              icon={<FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <div className="space-y-6">
                <ReportBuilder />
                <ComparisonReport />
              </div>
            </CollapsibleSection>

            <CollapsibleSection
              title="Erişilebilirlik Ayarları"
              icon={<Accessibility className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <AccessibilitySettings />
            </CollapsibleSection>

            <CollapsibleSection
              title="Para Birimi Ayarları"
              icon={<DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <CurrencySettings />
            </CollapsibleSection>

            <CollapsibleSection
              title="Kategori Yönetimi"
              icon={<Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={true}
            >
              <CategoryManager />
            </CollapsibleSection>

            <CollapsibleSection
              title="Tekrarlayan İşlemler"
              icon={<Repeat className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              defaultOpen={false}
            >
              <RecurringTransactions />
            </CollapsibleSection>
          </div>
        )}
      </div>
    </main>
  );
}
