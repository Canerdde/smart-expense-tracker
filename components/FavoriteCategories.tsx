"use client";

import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";

export function FavoriteCategories({
  onSelectCategory,
}: {
  onSelectCategory: (category: string) => void;
}) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const getAllCategories = useExpenseStore((state) => state.getAllCategories);
  const allCategories = [
    ...getAllCategories("income"),
    ...getAllCategories("expense"),
  ];

  useEffect(() => {
    const saved = localStorage.getItem("favorite-categories");
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
  }, []);

  const toggleFavorite = (category: string) => {
    const updated = favorites.includes(category)
      ? favorites.filter((c) => c !== category)
      : [...favorites, category];
    setFavorites(updated);
    localStorage.setItem("favorite-categories", JSON.stringify(updated));
  };

  if (favorites.length === 0) return null;

  return (
    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="flex items-center gap-2 mb-2">
        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Favori Kategoriler
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {favorites.map((category) => (
          <button
            key={category}
            onClick={() => onSelectCategory(category)}
            className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-yellow-200 dark:border-yellow-800 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-all flex items-center gap-2"
          >
            {category}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(category);
              }}
              className="hover:text-yellow-500"
            >
              <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
            </button>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CategoryFavoriteButton({ category }: { category: string }) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("favorite-categories");
    if (saved) {
      const favorites = JSON.parse(saved);
      setIsFavorite(favorites.includes(category));
    }
  }, [category]);

  const toggleFavorite = () => {
    const saved = localStorage.getItem("favorite-categories");
    const favorites = saved ? JSON.parse(saved) : [];
    const updated = isFavorite
      ? favorites.filter((c: string) => c !== category)
      : [...favorites, category];
    localStorage.setItem("favorite-categories", JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  return (
    <button
      onClick={toggleFavorite}
      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
      aria-label={isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
    >
      <Star
        className={`w-4 h-4 ${
          isFavorite
            ? "text-yellow-500 fill-yellow-500"
            : "text-gray-400 dark:text-gray-500"
        }`}
      />
    </button>
  );
}

