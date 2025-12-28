"use client";

import { Filter, Plus, Trash2, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { SavedFilter } from "@/types";
import { useToast } from "@/hooks/useToast";

export function SavedFilters({
  onApplyFilter,
}: {
  onApplyFilter: (filters: SavedFilter["filters"]) => void;
}) {
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newFilterName, setNewFilterName] = useState("");
  const [currentFilters, setCurrentFilters] = useState<SavedFilter["filters"]>({});
  const { showToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("saved-filters");
    if (saved) {
      setSavedFilters(JSON.parse(saved));
    }
  }, []);

  const saveFilters = (newFilters: SavedFilter[]) => {
    setSavedFilters(newFilters);
    localStorage.setItem("saved-filters", JSON.stringify(newFilters));
  };

  const saveCurrentFilter = () => {
    if (!newFilterName.trim()) {
      showToast("Filtre adı gerekli", "error");
      return;
    }

    const filter: SavedFilter = {
      id: `filter-${Date.now()}`,
      name: newFilterName.trim(),
      filters: currentFilters,
    };

    saveFilters([...savedFilters, filter]);
    setNewFilterName("");
    setShowSaveModal(false);
    showToast("Filtre kaydedildi", "success");
  };

  const deleteFilter = (id: string) => {
    saveFilters(savedFilters.filter((f) => f.id !== id));
    showToast("Filtre silindi", "success");
  };

  const applyFilter = (filter: SavedFilter) => {
    onApplyFilter(filter.filters);
    showToast(`${filter.name} filtresi uygulandı`, "success");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Kayıtlı Filtreler
          </h3>
        </div>
        <button
          onClick={() => setShowSaveModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Mevcut Filtreyi Kaydet
        </button>
      </div>

      {savedFilters.length === 0 ? (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Henüz filtre kaydedilmedi
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedFilters.map((filter) => (
            <div
              key={filter.id}
              className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-between"
            >
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">
                  {filter.name}
                </h4>
                <div className="flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                  {filter.filters.type && (
                    <span>Tip: {filter.filters.type === "income" ? "Gelir" : "Gider"}</span>
                  )}
                  {filter.filters.category && (
                    <span>Kategori: {filter.filters.category}</span>
                  )}
                  {filter.filters.search && <span>Arama: {filter.filters.search}</span>}
                  {filter.filters.startDate && (
                    <span>Başlangıç: {filter.filters.startDate}</span>
                  )}
                  {filter.filters.endDate && <span>Bitiş: {filter.filters.endDate}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => applyFilter(filter)}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Uygula
                </button>
                <button
                  onClick={() => deleteFilter(filter.id)}
                  className="p-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Save Filter Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Filtreyi Kaydet
            </h3>
            <input
              type="text"
              value={newFilterName}
              onChange={(e) => setNewFilterName(e.target.value)}
              placeholder="Filtre adı"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 mb-4"
              onKeyPress={(e) => e.key === "Enter" && saveCurrentFilter()}
            />
            <div className="flex gap-2">
              <button
                onClick={saveCurrentFilter}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Kaydet
              </button>
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setNewFilterName("");
                }}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

