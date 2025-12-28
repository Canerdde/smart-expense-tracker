"use client";

import { FileText } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useToast } from "@/hooks/useToast";

export function PDFExport() {
  const transactions = useExpenseStore((state) => state.transactions);
  const getTotalIncome = useExpenseStore((state) => state.getTotalIncome);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);
  const getBalance = useExpenseStore((state) => state.getBalance);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const { showToast } = useToast();

  const generatePDF = () => {
    try {
      // Create HTML content
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Harcama Raporu</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .summary { margin-top: 30px; padding: 20px; background-color: #f9f9f9; }
            </style>
          </head>
          <body>
            <h1>Harcama Raporu</h1>
            <p>Oluşturulma Tarihi: ${format(new Date(), "dd MMMM yyyy", { locale: tr })}</p>
            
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
                    <td>${format(new Date(t.date), "dd MMM yyyy", { locale: tr })}</td>
                    <td>${t.type === "income" ? "Gelir" : "Gider"}</td>
                    <td>${t.category}</td>
                    <td>${t.description}</td>
                    <td>${formatCurrency(t.amount, defaultCurrency)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
            
            <div class="summary">
              <h2>Özet</h2>
              <p>Toplam Gelir: ${formatCurrency(getTotalIncome(), defaultCurrency)}</p>
              <p>Toplam Gider: ${formatCurrency(getTotalExpense(), defaultCurrency)}</p>
              <p><strong>Kalan Bakiye: ${formatCurrency(getBalance(), defaultCurrency)}</strong></p>
            </div>
          </body>
        </html>
      `;

      // Create blob and download
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `harcama-raporu-${format(new Date(), "yyyy-MM-dd")}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast("Rapor oluşturuldu", "success");
    } catch (error) {
      console.error("PDF generation error:", error);
      showToast("Rapor oluşturulamadı", "error");
    }
  };

  return (
    <button
      onClick={generatePDF}
      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
    >
      <FileText className="w-4 h-4" />
      HTML Rapor
    </button>
  );
}

