import { Currency } from "@/types";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  TRY: "₺",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  TRY: "Türk Lirası",
  USD: "Amerikan Doları",
  EUR: "Euro",
  GBP: "İngiliz Sterlini",
  JPY: "Japon Yeni",
  CNY: "Çin Yuanı",
};

export function formatCurrency(amount: number, currency: Currency = "TRY", short?: boolean): string {
  if (short) {
    return formatCurrencyShort(amount, currency);
  }
  
  const symbol = CURRENCY_SYMBOLS[currency];
  
  if (currency === "TRY") {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  }

  // For other currencies, use symbol before amount
  return `${symbol}${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function formatCurrencyShort(amount: number, currency: Currency = "TRY"): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  
  if (amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${amount.toFixed(0)}`;
}

