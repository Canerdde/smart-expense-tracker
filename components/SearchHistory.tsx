"use client";

import { useState, useEffect } from "react";
import { History, X, Search } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";

export function SearchHistory({ onSelectSearch }: { onSelectSearch: (search: string) => void }) {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("search-history");
    if (saved) {
      setSearchHistory(JSON.parse(saved));
    }
  }, []);

  const addToHistory = (search: string) => {
    if (!search.trim()) return;
    const updated = [search, ...searchHistory.filter((s) => s !== search)].slice(0, 10);
    setSearchHistory(updated);
    localStorage.setItem("search-history", JSON.stringify(updated));
  };

  const removeFromHistory = (search: string) => {
    const updated = searchHistory.filter((s) => s !== search);
    setSearchHistory(updated);
    localStorage.setItem("search-history", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("search-history");
  };

  if (searchHistory.length === 0) return null;

  return (
    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Arama Geçmişi
          </span>
        </div>
        <button
          onClick={clearHistory}
          className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          Temizle
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {searchHistory.map((search, index) => (
          <button
            key={index}
            onClick={() => onSelectSearch(search)}
            className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all flex items-center gap-2"
          >
            <Search className="w-3 h-3" />
            {search}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeFromHistory(search);
              }}
              className="hover:text-red-500"
            >
              <X className="w-3 h-3" />
            </button>
          </button>
        ))}
      </div>
    </div>
  );
}

// Export function to add search to history
export function useSearchHistory() {
  const addToHistory = (search: string) => {
    if (!search.trim()) return;
    const saved = localStorage.getItem("search-history");
    const history = saved ? JSON.parse(saved) : [];
    const updated = [search, ...history.filter((s: string) => s !== search)].slice(0, 10);
    localStorage.setItem("search-history", JSON.stringify(updated));
  };

  return { addToHistory };
}

