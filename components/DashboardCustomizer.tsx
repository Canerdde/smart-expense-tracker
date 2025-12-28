"use client";

import { Layout, GripVertical, Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { DashboardWidget, WidgetType } from "@/types";
import { useToast } from "@/hooks/useToast";
import { SummaryCard } from "./SummaryCard";
import { ChartSection } from "./ChartSection";
import { ExpenseList } from "./ExpenseList";

const AVAILABLE_WIDGETS: Array<{ type: WidgetType; name: string; icon: any }> = [
  { type: "summary", name: "Özet Kartları", icon: Layout },
  { type: "chart", name: "Grafikler", icon: Layout },
  { type: "recent", name: "Son İşlemler", icon: Layout },
  { type: "stats", name: "İstatistikler", icon: Layout },
  { type: "goals", name: "Hedefler", icon: Layout },
  { type: "budget", name: "Bütçeler", icon: Layout },
];

export function DashboardCustomizer() {
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const saved = localStorage.getItem("dashboard-widgets");
    if (saved) {
      try {
        setWidgets(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading widgets:", e);
        // Default widgets on error
        setWidgets([
          { id: "w1", type: "summary", position: { x: 0, y: 0 }, size: { w: 12, h: 4 } },
          { id: "w2", type: "chart", position: { x: 0, y: 4 }, size: { w: 6, h: 6 } },
          { id: "w3", type: "recent", position: { x: 6, y: 4 }, size: { w: 6, h: 6 } },
        ]);
      }
    } else {
      // Default widgets
      setWidgets([
        { id: "w1", type: "summary", position: { x: 0, y: 0 }, size: { w: 12, h: 4 } },
        { id: "w2", type: "chart", position: { x: 0, y: 4 }, size: { w: 6, h: 6 } },
        { id: "w3", type: "recent", position: { x: 6, y: 4 }, size: { w: 6, h: 6 } },
      ]);
    }
  }, []);

  const saveWidgets = (newWidgets: DashboardWidget[]) => {
    setWidgets(newWidgets);
    localStorage.setItem("dashboard-widgets", JSON.stringify(newWidgets));
  };

  const addWidget = (type: WidgetType) => {
    const newWidget: DashboardWidget = {
      id: `w-${Date.now()}`,
      type,
      position: { x: 0, y: widgets.length * 6 },
      size: { w: 6, h: 4 },
    };
    saveWidgets([...widgets, newWidget]);
    showToast("Widget eklendi", "success");
  };

  const removeWidget = (id: string) => {
    saveWidgets(widgets.filter((w) => w.id !== id));
    showToast("Widget kaldırıldı", "success");
  };

  const handleDragStart = (id: string) => {
    setDraggedWidget(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedWidget || draggedWidget === targetId) return;

    const dragged = widgets.find((w) => w.id === draggedWidget);
    const target = widgets.find((w) => w.id === targetId);
    if (!dragged || !target) return;

    const newWidgets = widgets.map((w) => {
      if (w.id === draggedWidget) return { ...w, position: target.position };
      if (w.id === targetId) return { ...w, position: dragged.position };
      return w;
    });

    saveWidgets(newWidgets);
  };

  const renderWidget = (widget: DashboardWidget) => {
    switch (widget.type) {
      case "summary":
        return <SummaryCard />;
      case "chart":
        return <ChartSection />;
      case "recent":
        return <ExpenseList />;
      default:
        return (
          <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-gray-500 dark:text-gray-400">{widget.type}</p>
          </div>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Layout className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Dashboard Özelleştirme
          </h3>
        </div>
        <button
          onClick={() => setIsEditMode(!isEditMode)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
        >
          {isEditMode ? "Düzenlemeyi Bitir" : "Düzenle"}
        </button>
      </div>

      {isEditMode && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Widget Ekle
          </h4>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_WIDGETS.map((widget) => {
              const Icon = widget.icon;
              const exists = widgets.some((w) => w.type === widget.type);
              return (
                <button
                  key={widget.type}
                  onClick={() => !exists && addWidget(widget.type)}
                  disabled={exists}
                  className={`px-3 py-2 rounded-lg border transition-all text-sm flex items-center gap-2 ${
                    exists
                      ? "border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                      : "border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {widget.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {widgets.map((widget) => {
          // Calculate responsive column span
          const getColSpan = () => {
            if (widget.size.w >= 12) return "md:col-span-2 lg:col-span-3";
            if (widget.size.w >= 6) return "md:col-span-2 lg:col-span-2";
            return "md:col-span-1 lg:col-span-1";
          };
          
          return (
          <div
            key={widget.id}
            className={`${getColSpan()} relative ${
              isEditMode ? "cursor-move" : ""
            }`}
            draggable={isEditMode}
            onDragStart={() => handleDragStart(widget.id)}
            onDragOver={(e) => handleDragOver(e, widget.id)}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedWidget && draggedWidget !== widget.id) {
                const dragged = widgets.find((w) => w.id === draggedWidget);
                const target = widgets.find((w) => w.id === widget.id);
                if (dragged && target) {
                  const newWidgets = widgets.map((w) => {
                    if (w.id === draggedWidget) return { ...w, position: target.position };
                    if (w.id === widget.id) return { ...w, position: dragged.position };
                    return w;
                  });
                  saveWidgets(newWidgets);
                }
              }
              setDraggedWidget(null);
            }}
          >
            {isEditMode && (
              <div className="absolute -top-2 -right-2 z-10 flex items-center gap-1">
                <button className="p-1 bg-gray-800 text-white rounded cursor-move">
                  <GripVertical className="w-4 h-4" />
                </button>
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="h-full">{renderWidget(widget)}</div>
          </div>
          );
        })}
      </div>

      {widgets.length === 0 && (
        <div className="text-center py-12">
          <Layout className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Henüz widget eklenmedi
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Düzenle modunu açarak widget ekleyin
          </p>
        </div>
      )}
    </div>
  );
}

