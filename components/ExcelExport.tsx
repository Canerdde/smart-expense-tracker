"use client";

import { FileSpreadsheet } from "lucide-react";
import { useExpenseStore } from "@/store/expenseStore";
import { format } from "date-fns";
import { tr } from "date-fns/locale/tr";
import { useToast } from "@/hooks/useToast";
import * as XLSX from "xlsx";

export function ExcelExport() {
  const transactions = useExpenseStore((state) => state.transactions);
  const getTotalIncome = useExpenseStore((state) => state.getTotalIncome);
  const getTotalExpense = useExpenseStore((state) => state.getTotalExpense);
  const getBalance = useExpenseStore((state) => state.getBalance);
  const defaultCurrency = useExpenseStore((state) => state.defaultCurrency);
  const { showToast } = useToast();

  const exportToExcel = () => {
    try {
      // Prepare transaction data
      const transactionData = transactions.map((t) => ({
        Tarih: format(new Date(t.date), "dd/MM/yyyy", { locale: tr }),
        Tip: t.type === "income" ? "Gelir" : "Gider",
        Kategori: t.category,
        Açıklama: t.description,
        Tutar: t.amount,
      }));

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Add transactions sheet
      const ws1 = XLSX.utils.json_to_sheet(transactionData);
      XLSX.utils.book_append_sheet(wb, ws1, "İşlemler");

      // Add summary sheet
      const summaryData = [
        { Metrik: "Toplam Gelir", Değer: getTotalIncome() },
        { Metrik: "Toplam Gider", Değer: getTotalExpense() },
        { Metrik: "Kalan Bakiye", Değer: getBalance() },
      ];
      const ws2 = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, ws2, "Özet");

      // Generate file
      const fileName = `harcama-raporu-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
      XLSX.writeFile(wb, fileName);

      showToast("Excel dosyası oluşturuldu", "success");
    } catch (error) {
      console.error("Excel export error:", error);
      showToast("Excel dosyası oluşturulamadı", "error");
    }
  };

  return (
    <button
      onClick={exportToExcel}
      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-all flex items-center gap-2"
    >
      <FileSpreadsheet className="w-4 h-4" />
      Excel Export
    </button>
  );
}

