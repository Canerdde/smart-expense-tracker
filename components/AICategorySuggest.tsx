"use client";

import { useState, useEffect } from "react";
import { Sparkles, Check } from "lucide-react";
import { suggestCategory } from "@/utils/aiService";
import { TransactionType } from "@/types";

interface AICategorySuggestProps {
  description: string;
  type: TransactionType;
  currentCategory: string;
  onSelect: (category: string) => void;
}

export function AICategorySuggest({
  description,
  type,
  currentCategory,
  onSelect,
}: AICategorySuggestProps) {
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (description.trim().length > 3) {
      const suggestion = suggestCategory(description, type);
      if (suggestion !== "Diğer" && suggestion !== currentCategory) {
        setSuggestedCategory(suggestion);
      } else {
        setSuggestedCategory(null);
      }
    } else {
      setSuggestedCategory(null);
    }
  }, [description, type, currentCategory]);

  if (!suggestedCategory) return null;

  return (
    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between animate-slide-up">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <span className="text-sm text-gray-700 dark:text-gray-300">
          Önerilen kategori: <strong>{suggestedCategory}</strong>
        </span>
      </div>
      <button
        onClick={() => onSelect(suggestedCategory)}
        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
      >
        <Check className="w-3 h-3" />
        Kullan
      </button>
    </div>
  );
}

