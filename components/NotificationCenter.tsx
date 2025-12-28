"use client";

import { Bell, Check, X, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import type { Notification } from "@/types";
import { useToast } from "@/hooks/useToast";
import { useExpenseStore } from "@/store/expenseStore";

export function NotificationCenter() {
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { showToast } = useToast();
  const transactions = useExpenseStore((state) => state.transactions);
  const budgets = useExpenseStore((state) => state.budgets);
  const goals = useExpenseStore((state) => state.goals);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("notifications");
    if (saved) {
      setNotifications(JSON.parse(saved));
    }
  }, []);

  // Check for budget alerts
  useEffect(() => {
    if (!mounted) return;
    const newNotifications: Notification[] = [];
    
    budgets.forEach((budget) => {
      const status = useExpenseStore.getState().getBudgetStatus(
        budget.category,
        budget.type
      );
      if (status && status.percentage >= 90) {
        newNotifications.push({
          id: `budget-${budget.category}-${Date.now()}`,
          type: "budget",
          title: "Bütçe Uyarısı",
          message: `${budget.category} kategorisinde bütçenizin %${status.percentage.toFixed(0)}'i kullanıldı`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    // Check for goal progress
    goals.forEach((goal) => {
      // Simplified goal check
      const progress = 75; // This would be calculated
      if (progress >= 90) {
        newNotifications.push({
          id: `goal-${goal.id}-${Date.now()}`,
          type: "goal",
          title: "Hedef İlerlemesi",
          message: `${goal.name} hedefinize yaklaşıyorsunuz!`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    if (newNotifications.length > 0) {
      setNotifications((prev) => [...newNotifications, ...prev]);
      localStorage.setItem("notifications", JSON.stringify([...newNotifications, ...notifications]));
      
      // Show browser notification
      if ("Notification" in window && Notification.permission === "granted") {
        newNotifications.forEach((notif) => {
          new Notification(notif.title, {
            body: notif.message,
            icon: "/icon-192.png",
          });
        });
      }
    }
  }, [budgets, goals, transactions, mounted]);

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Request notification permission
  const requestPermission = () => {
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          showToast("Bildirim izni verildi", "success");
        }
      });
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
      >
        <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-2 right-0 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-[600px] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                Bildirimler
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={requestPermission}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  Bildirim yok
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                      !notification.read ? "bg-blue-50 dark:bg-blue-900/20" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                          {notification.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                          {new Date(notification.createdAt).toLocaleString("tr-TR")}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                          >
                            <Check className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                        >
                          <X className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

