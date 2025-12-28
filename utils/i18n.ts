/**
 * Internationalization (i18n) support
 */

export type Language = "tr" | "en" | "de" | "fr" | "es";

export const translations: Record<Language, Record<string, string>> = {
  tr: {
    // Common
    "common.save": "Kaydet",
    "common.cancel": "İptal",
    "common.delete": "Sil",
    "common.edit": "Düzenle",
    "common.add": "Ekle",
    "common.search": "Ara",
    "common.filter": "Filtrele",
    "common.close": "Kapat",
    
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.analytics": "Analizler",
    "nav.settings": "Ayarlar",
    
    // Transactions
    "transaction.add": "İşlem Ekle",
    "transaction.income": "Gelir",
    "transaction.expense": "Gider",
    "transaction.amount": "Tutar",
    "transaction.category": "Kategori",
    "transaction.description": "Açıklama",
    "transaction.date": "Tarih",
    
    // Summary
    "summary.totalIncome": "Toplam Gelir",
    "summary.totalExpense": "Toplam Gider",
    "summary.balance": "Kalan Bakiye",
    
    // AI Features
    "ai.prediction": "Harcama Tahmini",
    "ai.anomaly": "Anomali Tespiti",
    "ai.smartBudget": "Akıllı Bütçe Önerileri",
    "ai.patterns": "Harcama Kalıpları",
    
    // Gamification
    "game.level": "Seviye",
    "game.points": "Puan",
    "game.streak": "Seri",
    "game.achievements": "Başarılar",
  },
  en: {
    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.add": "Add",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.close": "Close",
    
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.analytics": "Analytics",
    "nav.settings": "Settings",
    
    // Transactions
    "transaction.add": "Add Transaction",
    "transaction.income": "Income",
    "transaction.expense": "Expense",
    "transaction.amount": "Amount",
    "transaction.category": "Category",
    "transaction.description": "Description",
    "transaction.date": "Date",
    
    // Summary
    "summary.totalIncome": "Total Income",
    "summary.totalExpense": "Total Expense",
    "summary.balance": "Balance",
    
    // AI Features
    "ai.prediction": "Expense Prediction",
    "ai.anomaly": "Anomaly Detection",
    "ai.smartBudget": "Smart Budget Suggestions",
    "ai.patterns": "Spending Patterns",
    
    // Gamification
    "game.level": "Level",
    "game.points": "Points",
    "game.streak": "Streak",
    "game.achievements": "Achievements",
  },
  de: {
    // Common
    "common.save": "Speichern",
    "common.cancel": "Abbrechen",
    "common.delete": "Löschen",
    "common.edit": "Bearbeiten",
    "common.add": "Hinzufügen",
    "common.search": "Suchen",
    "common.filter": "Filter",
    "common.close": "Schließen",
    
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.analytics": "Analysen",
    "nav.settings": "Einstellungen",
    
    // Transactions
    "transaction.add": "Transaktion hinzufügen",
    "transaction.income": "Einkommen",
    "transaction.expense": "Ausgabe",
    "transaction.amount": "Betrag",
    "transaction.category": "Kategorie",
    "transaction.description": "Beschreibung",
    "transaction.date": "Datum",
    
    // Summary
    "summary.totalIncome": "Gesamteinkommen",
    "summary.totalExpense": "Gesamtausgaben",
    "summary.balance": "Saldo",
    
    // AI Features
    "ai.prediction": "Ausgabenvorhersage",
    "ai.anomaly": "Anomalieerkennung",
    "ai.smartBudget": "Intelligente Budgetvorschläge",
    "ai.patterns": "Ausgabenmuster",
    
    // Gamification
    "game.level": "Level",
    "game.points": "Punkte",
    "game.streak": "Serie",
    "game.achievements": "Erfolge",
  },
  fr: {
    // Common
    "common.save": "Enregistrer",
    "common.cancel": "Annuler",
    "common.delete": "Supprimer",
    "common.edit": "Modifier",
    "common.add": "Ajouter",
    "common.search": "Rechercher",
    "common.filter": "Filtrer",
    "common.close": "Fermer",
    
    // Navigation
    "nav.dashboard": "Tableau de bord",
    "nav.analytics": "Analyses",
    "nav.settings": "Paramètres",
    
    // Transactions
    "transaction.add": "Ajouter une transaction",
    "transaction.income": "Revenu",
    "transaction.expense": "Dépense",
    "transaction.amount": "Montant",
    "transaction.category": "Catégorie",
    "transaction.description": "Description",
    "transaction.date": "Date",
    
    // Summary
    "summary.totalIncome": "Revenu total",
    "summary.totalExpense": "Dépenses totales",
    "summary.balance": "Solde",
    
    // AI Features
    "ai.prediction": "Prédiction des dépenses",
    "ai.anomaly": "Détection d'anomalies",
    "ai.smartBudget": "Suggestions de budget intelligentes",
    "ai.patterns": "Modèles de dépenses",
    
    // Gamification
    "game.level": "Niveau",
    "game.points": "Points",
    "game.streak": "Série",
    "game.achievements": "Réalisations",
  },
  es: {
    // Common
    "common.save": "Guardar",
    "common.cancel": "Cancelar",
    "common.delete": "Eliminar",
    "common.edit": "Editar",
    "common.add": "Añadir",
    "common.search": "Buscar",
    "common.filter": "Filtrar",
    "common.close": "Cerrar",
    
    // Navigation
    "nav.dashboard": "Panel",
    "nav.analytics": "Análisis",
    "nav.settings": "Configuración",
    
    // Transactions
    "transaction.add": "Añadir transacción",
    "transaction.income": "Ingreso",
    "transaction.expense": "Gasto",
    "transaction.amount": "Cantidad",
    "transaction.category": "Categoría",
    "transaction.description": "Descripción",
    "transaction.date": "Fecha",
    
    // Summary
    "summary.totalIncome": "Ingresos totales",
    "summary.totalExpense": "Gastos totales",
    "summary.balance": "Saldo",
    
    // AI Features
    "ai.prediction": "Predicción de gastos",
    "ai.anomaly": "Detección de anomalías",
    "ai.smartBudget": "Sugerencias de presupuesto inteligente",
    "ai.patterns": "Patrones de gasto",
    
    // Gamification
    "game.level": "Nivel",
    "game.points": "Puntos",
    "game.streak": "Racha",
    "game.achievements": "Logros",
  },
};

let currentLanguage: Language = "tr";

export function setLanguage(lang: Language) {
  currentLanguage = lang;
  localStorage.setItem("language", lang);
  document.documentElement.lang = lang;
}

export function getLanguage(): Language {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("language");
    if (saved && saved in translations) {
      return saved as Language;
    }
  }
  return currentLanguage;
}

export function t(key: string): string {
  const lang = getLanguage();
  return translations[lang]?.[key] || key;
}

// Initialize language on load
if (typeof window !== "undefined") {
  const saved = localStorage.getItem("language");
  if (saved && saved in translations) {
    currentLanguage = saved as Language;
    document.documentElement.lang = saved;
  }
}

