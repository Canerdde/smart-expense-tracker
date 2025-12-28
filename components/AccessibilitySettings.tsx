"use client";

import { useState, useEffect } from "react";
import { Eye, Keyboard, Volume2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export function AccessibilitySettings() {
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [screenReader, setScreenReader] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    const saved = localStorage.getItem("accessibility-settings");
    if (saved) {
      const settings = JSON.parse(saved);
      setHighContrast(settings.highContrast || false);
      setFontSize(settings.fontSize || "normal");
      setScreenReader(settings.screenReader || false);
    }
  }, []);

  useEffect(() => {
    const settings = { highContrast, fontSize, screenReader };
    localStorage.setItem("accessibility-settings", JSON.stringify(settings));

    // Apply high contrast
    if (highContrast) {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }

    // Apply font size
    document.documentElement.classList.remove("font-normal", "font-large", "font-xlarge");
    document.documentElement.classList.add(`font-${fontSize}`);
  }, [highContrast, fontSize, screenReader]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Erişilebilirlik Ayarları
      </h3>

      <div className="space-y-6">
        {/* High Contrast */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                Yüksek Kontrast
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Daha belirgin renkler ve kontrastlar
              </p>
            </div>
          </div>
          <button
            onClick={() => setHighContrast(!highContrast)}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              highContrast ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
            }`}
            aria-label="Yüksek kontrast modu"
          >
            <span
              className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                highContrast ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Font Size */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Keyboard className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                Yazı Boyutu
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Metin boyutunu ayarlayın
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {(["normal", "large", "xlarge"] as const).map((size) => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  fontSize === size
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                }`}
              >
                {size === "normal" ? "Normal" : size === "large" ? "Büyük" : "Çok Büyük"}
              </button>
            ))}
          </div>
        </div>

        {/* Screen Reader Announcements */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                Ekran Okuyucu Desteği
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ARIA etiketleri ve anonslar
              </p>
            </div>
          </div>
          <button
            onClick={() => setScreenReader(!screenReader)}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              screenReader ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
            }`}
            aria-label="Ekran okuyucu desteği"
          >
            <span
              className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                screenReader ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

