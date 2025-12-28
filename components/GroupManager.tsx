"use client";

import { Users, Plus, UserPlus, Share2 } from "lucide-react";
import { Group, GroupMember } from "@/types";
import { useState } from "react";
import { useToast } from "@/hooks/useToast";

export function GroupManager() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const { showToast } = useToast();

  const createGroup = () => {
    if (!newGroupName.trim()) {
      showToast("Grup adı gerekli", "error");
      return;
    }

    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: newGroupName,
      members: [
        {
          userId: "current-user",
          name: "Ben",
          role: "owner",
          joinedAt: new Date().toISOString(),
        },
      ],
      sharedBudgets: [],
      createdAt: new Date().toISOString(),
      createdBy: "current-user",
    };

    setGroups([...groups, newGroup]);
    setNewGroupName("");
    setShowCreateModal(false);
    showToast("Grup oluşturuldu", "success");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Gruplar ve Paylaşımlar
          </h3>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Grup
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            Henüz grup oluşturulmadı
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Aile veya arkadaşlarınızla bütçe paylaşmak için grup oluşturun
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => (
            <div
              key={group.id}
              className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                    {group.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {group.members.length} üye
                  </p>
                </div>
                <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors">
                  <Share2 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {group.members.slice(0, 3).map((member) => (
                  <div
                    key={member.userId}
                    className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium"
                  >
                    {member.name[0]}
                  </div>
                ))}
                {group.members.length > 3 && (
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 text-xs font-medium">
                    +{group.members.length - 3}
                  </div>
                )}
                <button className="ml-auto px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-1">
                  <UserPlus className="w-4 h-4" />
                  Üye Ekle
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Yeni Grup Oluştur
            </h3>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Grup adı"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 mb-4"
              onKeyPress={(e) => e.key === "Enter" && createGroup()}
            />
            <div className="flex gap-2">
              <button
                onClick={createGroup}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Oluştur
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewGroupName("");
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

