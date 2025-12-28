"use client";

import { Zap, Plus, Trash2, Play, Pause } from "lucide-react";
import { useState, useEffect } from "react";
import { AutomationRule, RuleCondition, RuleAction } from "@/types";
import { useToast } from "@/hooks/useToast";
import { useExpenseStore } from "@/store/expenseStore";

export function AutomationRules() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { showToast } = useToast();
  const transactions = useExpenseStore((state) => state.transactions);
  const updateTransaction = useExpenseStore((state) => state.updateTransaction);

  useEffect(() => {
    const saved = localStorage.getItem("automation-rules");
    if (saved) {
      setRules(JSON.parse(saved));
    }
  }, []);

  const saveRules = (newRules: AutomationRule[]) => {
    setRules(newRules);
    localStorage.setItem("automation-rules", JSON.stringify(newRules));
  };

  const createRule = (rule: Omit<AutomationRule, "id" | "createdAt">) => {
    const newRule: AutomationRule = {
      ...rule,
      id: `rule-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    saveRules([...rules, newRule]);
    showToast("Kural oluşturuldu", "success");
  };

  const toggleRule = (id: string) => {
    saveRules(
      rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const deleteRule = (id: string) => {
    saveRules(rules.filter((r) => r.id !== id));
    showToast("Kural silindi", "success");
  };

  // Execute rules on transactions
  useEffect(() => {
    const enabledRules = rules.filter((r) => r.enabled);
    if (enabledRules.length === 0) return;

    transactions.forEach((transaction) => {
      enabledRules.forEach((rule) => {
        // Check conditions
        const matches = rule.conditions.every((condition) => {
          switch (condition.field) {
            case "description":
              if (condition.operator === "contains") {
                return transaction.description
                  .toLowerCase()
                  .includes((condition.value as string).toLowerCase());
              }
              break;
            case "amount":
              if (condition.operator === "greaterThan") {
                return transaction.amount > (condition.value as number);
              }
              if (condition.operator === "lessThan") {
                return transaction.amount < (condition.value as number);
              }
              break;
            case "category":
              if (condition.operator === "equals") {
                return transaction.category === condition.value;
              }
              break;
          }
          return false;
        });

        if (matches) {
          // Execute actions
          rule.actions.forEach((action) => {
            if (action.type === "setCategory") {
              updateTransaction(transaction.id, {
                ...transaction,
                category: action.value as string,
              });
            }
          });
        }
      });
    });
  }, [transactions, rules, updateTransaction]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Otomasyon Kuralları
          </h3>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Kural
        </button>
      </div>

      {rules.length === 0 ? (
        <div className="text-center py-12">
          <Zap className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            Henüz kural oluşturulmadı
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Otomatik kategorizasyon ve etiketleme için kurallar oluşturun
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className={`p-4 rounded-xl border ${
                rule.enabled
                  ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                  : "bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-700"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                      {rule.name}
                    </h4>
                    {rule.enabled && (
                      <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                        Aktif
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <p>
                      <strong>Koşullar:</strong>{" "}
                      {rule.conditions
                        .map(
                          (c) =>
                            `${c.field} ${c.operator} ${c.value}`
                        )
                        .join(", ")}
                    </p>
                    <p>
                      <strong>İşlemler:</strong>{" "}
                      {rule.actions
                        .map((a) => `${a.type}: ${a.value}`)
                        .join(", ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    {rule.enabled ? (
                      <Pause className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    ) : (
                      <Play className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Rule Modal - Simplified for now */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Yeni Kural Oluştur
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Gelişmiş kural oluşturma özelliği yakında eklenecek
            </p>
            <button
              onClick={() => setShowCreateModal(false)}
              className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

