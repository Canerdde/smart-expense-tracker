"use client";

import { Trophy, Award, Flame, Target, TrendingUp } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { Badge, Achievement, UserStats } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";

export function GamificationPanel() {
  const transactions = useExpenseStore((state) => state.transactions);
  const [userStats, setUserStats] = useState<UserStats>({
    level: 1,
    experience: 0,
    totalPoints: 0,
    currentStreak: 0,
    longestStreak: 0,
    badges: [],
    achievements: [],
  });

  // Calculate streak
  const calculateStreak = useMemo(() => {
    if (transactions.length === 0) return { current: 0, longest: 0 };

    const sortedDates = transactions
      .map((t) => new Date(t.date).toDateString())
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = new Date().toDateString();

    for (let i = 0; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[i]);
      const prevDate = i > 0 ? new Date(sortedDates[i - 1]) : null;

      if (prevDate) {
        const diffDays = Math.floor(
          (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays === 1) {
          tempStreak++;
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      } else {
        tempStreak = 1;
      }

      if (sortedDates[i] === today || i === 0) {
        currentStreak = tempStreak;
      }
    }

    return { current: currentStreak, longest: longestStreak };
  }, [transactions]);

  // Calculate achievements
  const achievements = useMemo(() => {
    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const transactionCount = transactions.length;

    const achievements: Achievement[] = [];

    // First transaction
    if (transactionCount >= 1) {
      achievements.push({
        id: "first-transaction",
        name: "İlk Adım",
        description: "İlk işleminizi eklediniz",
        icon: "🎯",
        points: 10,
        category: "milestone",
        unlockedAt: transactions[0]?.date,
      });
    }

    // 10 transactions
    if (transactionCount >= 10) {
      achievements.push({
        id: "10-transactions",
        name: "Kayıt Tutucu",
        description: "10 işlem eklediniz",
        icon: "📝",
        points: 50,
        category: "consistency",
        unlockedAt: transactions[9]?.date,
      });
    }

    // 100 transactions
    if (transactionCount >= 100) {
      achievements.push({
        id: "100-transactions",
        name: "Kayıt Ustası",
        description: "100 işlem eklediniz",
        icon: "🏆",
        points: 500,
        category: "milestone",
        unlockedAt: transactions[99]?.date,
      });
    }

    // Streak achievements
    if (calculateStreak.current >= 7) {
      achievements.push({
        id: "7-day-streak",
        name: "Haftalık Disiplin",
        description: "7 gün üst üste kayıt",
        icon: "🔥",
        points: 100,
        category: "consistency",
      });
    }

    if (calculateStreak.current >= 30) {
      achievements.push({
        id: "30-day-streak",
        name: "Aylık Disiplin",
        description: "30 gün üst üste kayıt",
        icon: "💪",
        points: 500,
        category: "consistency",
      });
    }

    // Savings achievements
    const savings = totalIncome - totalExpense;
    if (savings > 0 && totalIncome > 0) {
      const savingsRate = (savings / totalIncome) * 100;
      if (savingsRate >= 20) {
        achievements.push({
          id: "20-savings",
          name: "Tasarruf Ustası",
          description: "%20+ tasarruf oranı",
          icon: "💰",
          points: 200,
          category: "saving",
        });
      }
    }

    return achievements;
  }, [transactions, calculateStreak]);

  // Calculate level and experience
  const levelData = useMemo(() => {
    const totalPoints = achievements.reduce((sum, a) => sum + a.points, 0);
    const level = Math.floor(totalPoints / 100) + 1;
    const experience = totalPoints % 100;
    const nextLevelExp = 100;

    return { level, experience, totalPoints, nextLevelExp };
  }, [achievements]);

  useEffect(() => {
    setUserStats({
      ...levelData,
      currentStreak: calculateStreak.current,
      longestStreak: calculateStreak.longest,
      badges: [],
      achievements,
    });
  }, [levelData, calculateStreak, achievements]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-yellow-500" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Başarılar ve Rozetler
        </h3>
      </div>

      <div className="space-y-6">
        {/* Level Progress */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Seviye {userStats.level}
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {userStats.totalPoints} Puan
              </p>
            </div>
            <div className="text-right">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
              <span>Deneyim</span>
              <span>
                {userStats.experience} / {100} XP
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-500"
                style={{ width: `${(userStats.experience / 100) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak */}
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Flame className="w-6 h-6 text-orange-500" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Günlük Seri
                </p>
                <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {userStats.currentStreak} gün
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-gray-400">En uzun</p>
              <p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                {userStats.longestStreak} gün
              </p>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Başarılar ({achievements.length})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="text-2xl mb-1">{achievement.icon}</div>
                <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                  {achievement.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  +{achievement.points} puan
                </p>
              </div>
            ))}
          </div>
          {achievements.length === 0 && (
            <p className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
              Henüz başarı kazanılmadı
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

