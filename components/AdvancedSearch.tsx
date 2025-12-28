"use client";

import { Search, Regex, Zap } from "lucide-react";
import { useState } from "react";
import { useExpenseStore } from "@/store/expenseStore";
import { Transaction } from "@/types";

interface AdvancedSearchProps {
  onResults: (results: Transaction[]) => void;
}

export function AdvancedSearch({ onResults }: AdvancedSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [useFuzzy, setUseFuzzy] = useState(false);
  const transactions = useExpenseStore((state) => state.transactions);

  // Fuzzy search function
  const fuzzyMatch = (text: string, pattern: string): boolean => {
    const textLower = text.toLowerCase();
    const patternLower = pattern.toLowerCase();
    let patternIndex = 0;

    for (let i = 0; i < textLower.length && patternIndex < patternLower.length; i++) {
      if (textLower[i] === patternLower[patternIndex]) {
        patternIndex++;
      }
    }

    return patternIndex === patternLower.length;
  };

  // Levenshtein distance for fuzzy matching
  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix: number[][] = [];
    const len1 = str1.length;
    const len2 = str2.length;

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        if (str1[i - 1] === str2[j - 1]) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[len1][len2];
  };

  const performSearch = () => {
    if (!searchQuery.trim()) {
      onResults(transactions);
      return;
    }

    let results: Transaction[] = [];

    if (useRegex) {
      try {
        const regex = new RegExp(searchQuery, "i");
        results = transactions.filter(
          (t) =>
            regex.test(t.description) ||
            regex.test(t.category) ||
            regex.test(t.amount.toString())
        );
      } catch (error) {
        console.error("Invalid regex:", error);
        results = [];
      }
    } else if (useFuzzy) {
      results = transactions.filter((t) => {
        const searchLower = searchQuery.toLowerCase();
        const descriptionMatch = fuzzyMatch(t.description, searchLower);
        const categoryMatch = fuzzyMatch(t.category, searchLower);
        
        // Also check Levenshtein distance for better matching
        const descDistance = levenshteinDistance(
          t.description.toLowerCase(),
          searchLower
        );
        const catDistance = levenshteinDistance(t.category.toLowerCase(), searchLower);
        
        return (
          descriptionMatch ||
          categoryMatch ||
          descDistance <= 3 ||
          catDistance <= 3
        );
      });
    } else {
      // Normal search
      const queryLower = searchQuery.toLowerCase();
      results = transactions.filter(
        (t) =>
          t.description.toLowerCase().includes(queryLower) ||
          t.category.toLowerCase().includes(queryLower) ||
          t.amount.toString().includes(queryLower)
      );
    }

    onResults(results);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Gelişmiş Arama
        </h3>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && performSearch()}
            placeholder="Ara..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useRegex}
              onChange={(e) => {
                setUseRegex(e.target.checked);
                setUseFuzzy(false);
              }}
              className="w-4 h-4"
            />
            <div className="flex items-center gap-1">
              <Regex className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Regex</span>
            </div>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useFuzzy}
              onChange={(e) => {
                setUseFuzzy(e.target.checked);
                setUseRegex(false);
              }}
              className="w-4 h-4"
            />
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Fuzzy Search</span>
            </div>
          </label>
        </div>

        <button
          onClick={performSearch}
          className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
        >
          Ara
        </button>
      </div>
    </div>
  );
}

