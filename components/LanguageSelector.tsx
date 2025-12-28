"use client";

import { Globe } from "lucide-react";
import { Language, setLanguage, getLanguage } from "@/utils/i18n";
import { useState, useEffect } from "react";

const languages: { code: Language; name: string; flag: string }[] = [
  { code: "tr", name: "Türkçe", flag: "🇹🇷" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "es", name: "Español", flag: "🇪🇸" },
];

export function LanguageSelector() {
  const [mounted, setMounted] = useState(false);
  const [currentLang, setCurrentLang] = useState<Language>("tr");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCurrentLang(getLanguage());
  }, []);

  if (!mounted) {
    return (
      <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2" suppressHydrationWarning>
        <Globe className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        <span className="text-lg">🇹🇷</span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Türkçe
        </span>
      </div>
    );
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setCurrentLang(lang);
    setIsOpen(false);
    window.location.reload(); // Reload to apply translations
  };

  const currentLanguage = languages.find((l) => l.code === currentLang);

  return (
    <div className="relative" suppressHydrationWarning>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
      >
        <Globe className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        <span className="text-lg" suppressHydrationWarning>{currentLanguage?.flag || "🇹🇷"}</span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300" suppressHydrationWarning>
          {currentLanguage?.name || "Türkçe"}
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-2 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-20 min-w-[200px]">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors first:rounded-t-xl last:rounded-b-xl ${
                  currentLang === lang.code
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                }`}
              >
                <span className="text-xl">{lang.flag}</span>
                <span className="flex-1 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  {lang.name}
                </span>
                {currentLang === lang.code && (
                  <span className="text-blue-600 dark:text-blue-400">✓</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
