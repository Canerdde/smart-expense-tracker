"use client";

import { FileText } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useToast } from "@/hooks/useToast";

export function PDFReport() {
  const transactions = useExpenseStore((state) => state.transactions);
  const getTotalIncome = useExpenseStore((state) => state.getTotalIncome);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);
  const getBalance = useExpenseStore((state) => state.getBalance);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const { showToast } = useToast();

  const generatePDF = () => {
    try {
      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Harcama Raporu</title>
            <style>
              @media print {
                body { margin: 0; padding: 20px; }
                .no-print { display: none; }
              }
              body {
                font-family: Arial, sans-serif;
                color: #000;
                background: #fff;
                padding: 20px;
              }
              h1 {
                color: #000;
                margin-bottom: 20px;
                border-bottom: 2px solid #000;
                padding-bottom: 10px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
              }
              th, td {
                border: 1px solid #000;
                padding: 8px;
                text-align: left;
              }
              th {
                background-color: #f0f0f0;
                font-weight: bold;
              }
              .summary {
                margin-top: 30px;
                padding: 15px;
                background-color: #f9f9f9;
                border: 2px solid #000;
              }
              .summary h2 {
                margin-top: 0;
                color: #000;
              }
            </style>
          </head>
          <body>
            <h1>Harcama Raporu</h1>
            <p><strong>Oluşturulma Tarihi:</strong> ${format(new Date(), "dd MMMM yyyy", { locale: tr })}</p>
            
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
                    <td>${format(new Date(t.date), "dd/MM/yyyy", { locale: tr })}</td>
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
              <p><strong>Toplam Gelir:</strong> ${formatCurrency(getTotalIncome(), defaultCurrency)}</p>
              <p><strong>Toplam Gider:</strong> ${formatCurrency(getTotalExpense(), defaultCurrency)}</p>
              <p><strong>Kalan Bakiye:</strong> ${formatCurrency(getBalance(), defaultCurrency)}</p>
            </div>
          </body>
        </html>
      `;

      // Create blob and open in new window for printing
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, "_blank");
      
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 250);
        };
        showToast("PDF raporu hazırlanıyor...", "info");
      }
    } catch (error) {
      console.error("PDF generation error:", error);
      showToast("PDF oluşturulamadı", "error");
    }
  };

  return (
    <button
      onClick={generatePDF}
      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
    >
      <FileText className="w-4 h-4" />
      PDF Rapor
    </button>
  );
}

