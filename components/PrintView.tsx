"use client";

import { Printer } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { formatCurrency } from "@/utils/currency";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";

export function PrintView() {
  const transactions = useExpenseStore((state) => state.transactions);
  const getTotalIncome = useExpenseStore((state) => state.getTotalIncome);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);
  const getBalance = useExpenseStore((state) => state.getBalance);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Harcama Raporu - ${format(new Date(), "dd MMMM yyyy", { locale: tr })}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
              .no-print { display: none; }
            }
            body {
              font-family: Arial, sans-serif;
              color: #000;
              background: #fff;
            }
            h1 { color: #000; margin-bottom: 20px; }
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
            }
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

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <button
      onClick={handlePrint}
      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
    >
      <Printer className="w-4 h-4" />
      Yazdır
    </button>
  );
}

