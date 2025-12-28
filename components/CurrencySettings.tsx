"use client";

import { useState, useEffect } from "react";
import { Globe, RefreshCw } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { Currency } from "@/types";
import { formatCurrency, CURRENCY_NAMES } from "@/utils/currency";
import { useToast } from "@/hooks/useToast";

const CURRENCIES: Currency[] = ["TRY", "USD", "EUR", "GBP", "JPY", "CNY"];

export function CurrencySettings() {
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const setDefaultCurrency = useExpenseStore((state) => state.setDefaultCurrency);
  const updateCurrencyRate = useExpenseStore((state) => state.updateCurrencyRate);
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const fetchExchangeRates = async () => {
    setLoading(true);
    try {
      // Free API - ExchangeRate-API
      const response = await fetch("https://api.exchangerate-api.com/v4/latest/TRY");
      const data = await response.json();

      // Update rates for all currencies
      CURRENCIES.forEach((currency) => {
        if (currency !== "TRY" && data.rates[currency]) {
          const rate = 1 / data.rates[currency]; // Convert from TRY to currency
          updateCurrencyRate("TRY", currency, rate);
        }
      });

      showToast("Döviz kurları güncellendi", "success");
    } catch (error) {
      console.error("Error fetching exchange rates:", error);
      showToast("Döviz kurları güncellenemedi", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Para Birimi Ayarları
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Varsayılan para biriminizi seçin ve döviz kurlarını güncelleyin
          </p>
        </div>
        <button
          onClick={fetchExchangeRates}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-xl font-medium transition-all flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Kurları Güncelle
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
          Varsayılan Para Birimi
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {CURRENCIES.map((currency) => (
            <button
              key={currency}
              onClick={() => {
                setDefaultCurrency(currency);
                showToast(`Varsayılan para birimi ${CURRENCY_NAMES[currency]} olarak ayarlandı`, "success");
              }}
              className={`p-4 rounded-xl border-2 transition-all ${
                defaultCurrency === currency
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Globe className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {currency}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {CURRENCY_NAMES[currency]}
              </p>
              {defaultCurrency === currency && (
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                  Seçili
                </p>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          <strong>Not:</strong> Döviz kurları otomatik olarak güncellenir. Manuel olarak güncellemek için yukarıdaki butonu kullanın.
        </p>
      </div>
    </div>
  );
}

