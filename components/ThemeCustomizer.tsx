"use client";

import { Palette, Type, Sparkles, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { Theme } from "@/types";
import { useToast } from "@/hooks/useToast";

const PRESET_THEMES: Theme[] = [
  {
    id: "default",
    name: "Varsayılan",
    colors: {
      primary: "#3b82f6",
      secondary: "#8b5cf6",
      background: "#ffffff",
      foreground: "#0a0a0a",
      accent: "#6366f1",
    },
    isGradient: false,
  },
  {
    id: "ocean",
    name: "Okyanus",
    colors: {
      primary: "#06b6d4",
      secondary: "#0891b2",
      background: "#ffffff",
      foreground: "#0c4a6e",
      accent: "#22d3ee",
    },
    isGradient: true,
    gradient: ["#06b6d4", "#0891b2", "#0e7490"],
  },
  {
    id: "sunset",
    name: "Gün Batımı",
    colors: {
      primary: "#f97316",
      secondary: "#ea580c",
      background: "#ffffff",
      foreground: "#7c2d12",
      accent: "#fb923c",
    },
    isGradient: true,
    gradient: ["#f97316", "#ea580c", "#c2410c"],
  },
  {
    id: "forest",
    name: "Orman",
    colors: {
      primary: "#10b981",
      secondary: "#059669",
      background: "#ffffff",
      foreground: "#064e3b",
      accent: "#34d399",
    },
    isGradient: true,
    gradient: ["#10b981", "#059669", "#047857"],
  },
  {
    id: "purple",
    name: "Mor",
    colors: {
      primary: "#8b5cf6",
      secondary: "#7c3aed",
      background: "#ffffff",
      foreground: "#4c1d95",
      accent: "#a78bfa",
    },
    isGradient: true,
    gradient: ["#8b5cf6", "#7c3aed", "#6d28d9"],
  },
];

const FONTS = [
  { name: "Inter", value: "var(--font-inter), Inter, sans-serif" },
  { name: "Roboto", value: "var(--font-roboto), Roboto, sans-serif" },
  { name: "Poppins", value: "var(--font-poppins), Poppins, sans-serif" },
  { name: "Open Sans", value: "var(--font-open-sans), 'Open Sans', sans-serif" },
  { name: "Montserrat", value: "var(--font-montserrat), Montserrat, sans-serif" },
];

export function ThemeCustomizer() {
  const [selectedTheme, setSelectedTheme] = useState<Theme>(PRESET_THEMES[0]);
  const [customTheme, setCustomTheme] = useState<Theme>(PRESET_THEMES[0]);
  const [selectedFont, setSelectedFont] = useState(FONTS[0].value);
  const [isGradient, setIsGradient] = useState(false);
  const { showToast } = useToast();

  const applyTheme = (theme: Theme) => {
    setSelectedTheme(theme);
    const root = document.documentElement;
    
    // Apply CSS variables
    root.style.setProperty("--theme-primary", theme.colors.primary);
    root.style.setProperty("--theme-secondary", theme.colors.secondary);
    root.style.setProperty("--theme-accent", theme.colors.accent);
    
    if (theme.isGradient && theme.gradient) {
      root.style.setProperty("--theme-gradient", `linear-gradient(135deg, ${theme.gradient.join(", ")})`);
    } else {
      root.style.setProperty("--theme-gradient", `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`);
    }
    
    // Apply to Tailwind colors via CSS variables
    root.style.setProperty("--color-primary", theme.colors.primary);
    root.style.setProperty("--color-secondary", theme.colors.secondary);
    root.style.setProperty("--color-accent", theme.colors.accent);
    
    localStorage.setItem("custom-theme", JSON.stringify(theme));
    showToast("Tema uygulandı", "success");
  };

  const applyFont = (font: string) => {
    setSelectedFont(font);
    document.documentElement.style.fontFamily = font;
    localStorage.setItem("custom-font", font);
    showToast("Font uygulandı", "success");
  };

  const saveCustomTheme = () => {
    applyTheme(customTheme);
  };

  useEffect(() => {
    // Load saved theme
    if (typeof window === "undefined") return;
    
    const saved = localStorage.getItem("custom-theme");
    if (saved) {
      try {
        const parsedTheme = JSON.parse(saved);
        setCustomTheme(parsedTheme);
        setSelectedTheme(parsedTheme);
        setIsGradient(parsedTheme.isGradient || false);
        // Apply saved theme immediately
        const root = document.documentElement;
        root.style.setProperty("--theme-primary", parsedTheme.colors.primary);
        root.style.setProperty("--theme-secondary", parsedTheme.colors.secondary);
        root.style.setProperty("--theme-accent", parsedTheme.colors.accent);
        if (parsedTheme.isGradient && parsedTheme.gradient) {
          root.style.setProperty("--theme-gradient", `linear-gradient(135deg, ${parsedTheme.gradient.join(", ")})`);
        } else {
          root.style.setProperty("--theme-gradient", `linear-gradient(135deg, ${parsedTheme.colors.primary}, ${parsedTheme.colors.secondary})`);
        }
      } catch (e) {
        console.error("Error loading theme:", e);
      }
    }

    // Load saved font
    const savedFont = localStorage.getItem("custom-font");
    if (savedFont) {
      setSelectedFont(savedFont);
      document.documentElement.style.fontFamily = savedFont;
    }
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Palette className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Tema Özelleştirme
        </h3>
      </div>

      <div className="space-y-6">
        {/* Preset Themes */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Hazır Temalar
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {PRESET_THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => applyTheme(theme)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedTheme.id === theme.id
                    ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <div
                  className={`h-16 rounded-lg mb-2 ${
                    theme.isGradient && theme.gradient
                      ? ""
                      : ""
                  }`}
                  style={
                    theme.isGradient && theme.gradient
                      ? {
                          background: `linear-gradient(135deg, ${theme.gradient.join(", ")})`,
                        }
                      : {
                          backgroundColor: theme.colors.primary,
                        }
                  }
                />
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                  {theme.name}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Theme */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Özel Tema Oluştur
          </h4>
          <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isGradient}
                onChange={(e) => {
                  setIsGradient(e.target.checked);
                  setCustomTheme({
                    ...customTheme,
                    isGradient: e.target.checked,
                  });
                }}
                className="w-4 h-4"
              />
              <label className="text-sm text-gray-700 dark:text-gray-300">
                Gradient kullan
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Ana Renk
                </label>
                <input
                  type="color"
                  value={customTheme.colors.primary}
                  onChange={(e) =>
                    setCustomTheme({
                      ...customTheme,
                      colors: { ...customTheme.colors, primary: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">
                  İkincil Renk
                </label>
                <input
                  type="color"
                  value={customTheme.colors.secondary}
                  onChange={(e) =>
                    setCustomTheme({
                      ...customTheme,
                      colors: { ...customTheme.colors, secondary: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {isGradient && (
              <div>
                <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Gradient Renkleri (virgülle ayırın)
                </label>
                <input
                  type="text"
                  placeholder="#3b82f6, #8b5cf6, #6366f1"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  value={customTheme.gradient?.join(", ") || ""}
                  onChange={(e) => {
                    const colors = e.target.value.split(",").map((c) => c.trim()).filter((c) => c);
                    setCustomTheme({
                      ...customTheme,
                      gradient: colors.length > 0 ? colors : undefined,
                    });
                  }}
                />
              </div>
            )}

            <button
              onClick={saveCustomTheme}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Özel Temayı Kaydet
            </button>
          </div>
        </div>

        {/* Font Selection */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <Type className="w-4 h-4" />
            Font Seçimi
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {FONTS.map((font) => (
              <button
                key={font.value}
                onClick={() => applyFont(font.value)}
                className={`px-4 py-3 rounded-lg border transition-all text-sm ${
                  selectedFont === font.value
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300"
                }`}
                style={{ fontFamily: font.value }}
              >
                {font.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

