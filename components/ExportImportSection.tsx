"use client";

import { useState } from "react";
import { Download, Upload, FileText, FileJson } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";

export function ExportImportSection() {
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const exportData = useExpenseStore((state) => state.exportData);
  const importData = useExpenseStore((state) => state.importData);
  const transactions = useExpenseStore((state) => state.transactions);

  const handleExportJSON = () => {
    const data = exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expense-tracker-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const headers = ["Tip", "Tutar", "Kategori", "Açıklama", "Tarih"];
    const rows = transactions.map((t) => [
      t.type === "income" ? "Gelir" : "Gider",
      t.amount.toString(),
      t.category,
      t.description,
      t.date,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expense-tracker-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const success = importData(content);
        if (success) {
          setImportSuccess(true);
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          setImportError("Veri içe aktarılamadı. Lütfen geçerli bir dosya seçin.");
        }
      } catch (error) {
        setImportError("Dosya okunamadı. Lütfen geçerli bir JSON dosyası seçin.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 animate-fade-in">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-100">
        Veri Yönetimi
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export Section */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
            Dışa Aktar
          </h4>
          <div className="flex gap-2">
            <button
              onClick={handleExportJSON}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all"
            >
              <FileJson className="w-5 h-5" />
              JSON
            </button>
            <button
              onClick={handleExportCSV}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-all"
            >
              <FileText className="w-5 h-5" />
              CSV
            </button>
          </div>
        </div>

        {/* Import Section */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
            İçe Aktar
          </h4>
          <label className="flex items-center justify-center gap-2 py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-all cursor-pointer">
            <Upload className="w-5 h-5" />
            JSON Yükle
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Messages */}
      {importError && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
          {importError}
        </div>
      )}

      {importSuccess && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-600 dark:text-green-400 text-sm">
          Veriler başarıyla içe aktarıldı!
        </div>
      )}
    </div>
  );
}

