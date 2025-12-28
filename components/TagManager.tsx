"use client";

import { Tag, Plus, X, Palette } from "lucide-react";
import { useState, useEffect } from "react";
import { Tag as TagType } from "@/types";
import { useToast } from "@/hooks/useToast";

const TAG_COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#84cc16", "#6366f1",
];

export function TagManager() {
  const [tags, setTags] = useState<TagType[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [newTagGroup, setNewTagGroup] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("tags");
    if (saved) {
      setTags(JSON.parse(saved));
    }
  }, []);

  const saveTags = (newTags: TagType[]) => {
    setTags(newTags);
    localStorage.setItem("tags", JSON.stringify(newTags));
  };

  const createTag = () => {
    if (!newTagName.trim()) {
      showToast("Etiket adı gerekli", "error");
      return;
    }

    const newTag: TagType = {
      id: `tag-${Date.now()}`,
      name: newTagName.trim(),
      color: newTagColor,
      group: newTagGroup.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveTags([...tags, newTag]);
    setNewTagName("");
    setNewTagColor(TAG_COLORS[0]);
    setNewTagGroup("");
    setShowCreateModal(false);
    showToast("Etiket oluşturuldu", "success");
  };

  const deleteTag = (id: string) => {
    saveTags(tags.filter((t) => t.id !== id));
    showToast("Etiket silindi", "success");
  };

  const groupedTags = tags.reduce((acc, tag) => {
    const group = tag.group || "Diğer";
    if (!acc[group]) acc[group] = [];
    acc[group].push(tag);
    return acc;
  }, {} as Record<string, TagType[]>);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Tag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Etiketler
          </h3>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Etiket
        </button>
      </div>

      {tags.length === 0 ? (
        <div className="text-center py-12">
          <Tag className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Henüz etiket oluşturulmadı
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedTags).map(([group, groupTags]) => (
            <div key={group}>
              {group !== "Diğer" && (
                <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                  {group}
                </h4>
              )}
              <div className="flex flex-wrap gap-2">
                {groupTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="px-3 py-2 rounded-lg flex items-center gap-2"
                    style={{ backgroundColor: `${tag.color}20`, border: `1px solid ${tag.color}` }}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                      {tag.name}
                    </span>
                    <button
                      onClick={() => deleteTag(tag.id)}
                      className="p-1 hover:bg-black/10 rounded transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Tag Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Yeni Etiket Oluştur
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Etiket Adı
                </label>
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Örn: İş, Kişisel, Acil"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  onKeyPress={(e) => e.key === "Enter" && createTag()}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Renk
                </label>
                <div className="flex flex-wrap gap-2">
                  {TAG_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setNewTagColor(color)}
                      className={`w-10 h-10 rounded-lg border-2 transition-all ${
                        newTagColor === color ? "border-gray-800 dark:border-gray-200 scale-110" : "border-gray-300 dark:border-gray-600"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Grup (Opsiyonel)
                </label>
                <input
                  type="text"
                  value={newTagGroup}
                  onChange={(e) => setNewTagGroup(e.target.value)}
                  placeholder="Örn: Kategoriler, Öncelikler"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={createTag}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Oluştur
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewTagName("");
                  setNewTagColor(TAG_COLORS[0]);
                  setNewTagGroup("");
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

