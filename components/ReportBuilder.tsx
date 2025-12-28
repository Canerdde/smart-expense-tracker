"use client";

import { FileText, Plus, Save, Download, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { ReportTemplate, ReportSection } from "@/types";
import { useExpenseStore } from "@/store/expenseStore";
import { useToast } from "@/hooks/useToast";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";

export function ReportBuilder() {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTemplate, setNewTemplate] = useState<Partial<ReportTemplate>>({
    name: "",
    type: "summary",
    sections: [],
    format: "pdf",
  });
  const { showToast } = useToast();
  const transactions = useExpenseStore((state) => state.transactions);
  const getTotalIncome = useExpenseStore((state) => state.getTotalIncome);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);
  const getBalance = useExpenseStore((state) => state.getBalance);

  useEffect(() => {
    const saved = localStorage.getItem("report-templates");
    if (saved) {
      setTemplates(JSON.parse(saved));
    }
  }, []);

  const saveTemplates = (newTemplates: ReportTemplate[]) => {
    setTemplates(newTemplates);
    localStorage.setItem("report-templates", JSON.stringify(newTemplates));
  };

  const createTemplate = () => {
    if (!newTemplate.name) {
      showToast("Şablon adı gerekli", "error");
      return;
    }

    const template: ReportTemplate = {
      id: `template-${Date.now()}`,
      name: newTemplate.name,
      type: newTemplate.type || "summary",
      sections: newTemplate.sections || [],
      format: newTemplate.format || "pdf",
    };

    saveTemplates([...templates, template]);
    setShowCreateModal(false);
    setNewTemplate({ name: "", type: "summary", sections: [], format: "pdf" });
    showToast("Şablon oluşturuldu", "success");
  };

  const deleteTemplate = (id: string) => {
    saveTemplates(templates.filter((t) => t.id !== id));
    showToast("Şablon silindi", "success");
  };

  const generateReport = (template: ReportTemplate) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${template.name} - ${format(new Date(), "dd MMMM yyyy", { locale: tr })}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #000; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f0f0f0; }
            .summary { margin: 20px 0; padding: 15px; background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <h1>${template.name}</h1>
          <p>Oluşturulma Tarihi: ${format(new Date(), "dd MMMM yyyy", { locale: tr })}</p>
          
          ${template.sections.map((section) => {
            switch (section.type) {
              case "summary":
                return `
                  <div class="summary">
                    <h2>Özet</h2>
                    <p>Toplam Gelir: ${getTotalIncome().toLocaleString("tr-TR")} ₺</p>
                    <p>Toplam Gider: ${getTotalExpense().toLocaleString("tr-TR")} ₺</p>
                    <p>Kalan Bakiye: ${getBalance().toLocaleString("tr-TR")} ₺</p>
                  </div>
                `;
              case "transactions":
                return `
                  <h2>İşlemler</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>Tarih</th>
                        <th>Tip</th>
                        <th>Kategori</th>
                        <th>Açıklama</th>
                        <th>Tutar</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${transactions
                        .map(
                          (t) => `
                        <tr>
                          <td>${format(new Date(t.date), "dd/MM/yyyy")}</td>
                          <td>${t.type === "income" ? "Gelir" : "Gider"}</td>
                          <td>${t.category}</td>
                          <td>${t.description}</td>
                          <td>${t.amount.toLocaleString("tr-TR")} ₺</td>
                        </tr>
                      `
                        )
                        .join("")}
                    </tbody>
                  </table>
                `;
              default:
                return "";
            }
          }).join("")}
        </body>
      </html>
    `;

    if (template.format === "pdf") {
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => printWindow.print(), 250);
        };
      }
    } else {
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${template.name}-${format(new Date(), "yyyy-MM-dd")}.html`;
      a.click();
    }

    showToast("Rapor oluşturuldu", "success");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            Rapor Şablonları
          </h3>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Şablon
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Henüz şablon oluşturulmadı
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {templates.map((template) => (
            <div
              key={template.id}
              className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                    {template.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {template.type} • {template.format.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => generateReport(template)}
                    className="p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="p-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Yeni Rapor Şablonu
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Şablon Adı
                </label>
                <input
                  type="text"
                  value={newTemplate.name}
                  onChange={(e) =>
                    setNewTemplate({ ...newTemplate, name: e.target.value })
                  }
                  placeholder="Örn: Aylık Özet Raporu"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Format
                </label>
                <select
                  value={newTemplate.format}
                  onChange={(e) =>
                    setNewTemplate({
                      ...newTemplate,
                      format: e.target.value as "pdf" | "excel" | "html",
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                >
                  <option value="pdf">PDF</option>
                  <option value="html">HTML</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Bölümler
                </label>
                <div className="space-y-2">
                  {["summary", "transactions", "charts", "statistics"].map(
                    (section) => (
                      <label
                        key={section}
                        className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={newTemplate.sections?.some(
                            (s) => s.type === section
                          )}
                          onChange={(e) => {
                            const sections = newTemplate.sections || [];
                            if (e.target.checked) {
                              setNewTemplate({
                                ...newTemplate,
                                sections: [
                                  ...sections,
                                  { type: section as any },
                                ],
                              });
                            } else {
                              setNewTemplate({
                                ...newTemplate,
                                sections: sections.filter(
                                  (s) => s.type !== section
                                ),
                              });
                            }
                          }}
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {section === "summary"
                            ? "Özet"
                            : section === "transactions"
                            ? "İşlemler"
                            : section === "charts"
                            ? "Grafikler"
                            : "İstatistikler"}
                        </span>
                      </label>
                    )
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={createTemplate}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Oluştur
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewTemplate({
                    name: "",
                    type: "summary",
                    sections: [],
                    format: "pdf",
                  });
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

