"use client";

import { Upload, Image, FileText, X, Download } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Attachment } from "@/types";
import { useExpenseStore } from "@/store/expenseStore";
import { useToast } from "@/hooks/useToast";

export function AttachmentManager({ transactionId }: { transactionId: string }) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem(`attachments-${transactionId}`);
    if (saved) {
      setAttachments(JSON.parse(saved));
    }
  }, [transactionId]);

  const saveAttachments = (newAttachments: Attachment[]) => {
    setAttachments(newAttachments);
    localStorage.setItem(`attachments-${transactionId}`, JSON.stringify(newAttachments));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      const newAttachments: Attachment[] = [];

      for (const file of Array.from(files)) {
        // Convert file to base64 for storage
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          const attachment: Attachment = {
            id: `att-${Date.now()}-${Math.random()}`,
            transactionId,
            type: file.type.startsWith("image/") ? "image" : file.type === "application/pdf" ? "pdf" : "document",
            url: base64,
            fileName: file.name,
            fileSize: file.size,
            uploadedAt: new Date().toISOString(),
          };

          newAttachments.push(attachment);
          
          if (newAttachments.length === files.length) {
            saveAttachments([...attachments, ...newAttachments]);
            setIsUploading(false);
            showToast("Dosya(lar) yüklendi", "success");
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error("Upload error:", error);
      showToast("Dosya yükleme hatası", "error");
      setIsUploading(false);
    }
  };

  const deleteAttachment = (id: string) => {
    saveAttachments(attachments.filter((a) => a.id !== id));
    showToast("Dosya silindi", "success");
  };

  const downloadAttachment = (attachment: Attachment) => {
    const link = document.createElement("a");
    link.href = attachment.url;
    link.download = attachment.fileName;
    link.click();
  };

  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Ekler
        </h4>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          {isUploading ? "Yükleniyor..." : "Dosya Ekle"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,application/pdf"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {attachment.type === "image" ? (
                  <Image className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                )}
                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                  {attachment.fileName}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  ({(attachment.fileSize / 1024).toFixed(1)} KB)
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => downloadAttachment(attachment)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                >
                  <Download className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
                <button
                  onClick={() => deleteAttachment(attachment.id)}
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {attachments.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
          Henüz dosya eklenmedi
        </p>
      )}
    </div>
  );
}

