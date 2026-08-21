import React, { useState } from 'react';
import { FoodItem, CsvImportResult } from '../types';
import { FoodRepositoryService } from '../services/foodRepository';
import { FileSpreadsheet, Upload, CheckCircle2, AlertCircle, X, Download } from 'lucide-react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
  isAdmin: boolean;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
  isAdmin,
}) => {
  const [csvText, setCsvText] = useState('');
  const [isOfficialFlag, setIsOfficialFlag] = useState(isAdmin);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCsvText(text);
        setResult(null);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleImport = async () => {
    if (!csvText.trim()) return;

    setIsProcessing(true);
    try {
      const importResult = await FoodRepositoryService.importFromCSV(csvText, isOfficialFlag);
      setResult(importResult);
      setIsProcessing(false);
      if (importResult.insertedCount > 0) {
        onImportComplete();
      }
    } catch (err: any) {
      setIsProcessing(false);
      alert('خطأ أثناء معالجة ملف CSV: ' + err.message);
    }
  };

  const handleSampleDownload = () => {
    const sample = `اسم الطعام,التصنيف,حجم الحصة,وحدة القياس,السعرات,البروتين,الكربوهيدرات,الدهون,الألياف,السكر,الصوديوم
صدر دجاج مشوي,بروتين,100,جرام,165,31,0,3.6,0,0,74
أرز أبيض مطبوخ,كربوهيدرات,100,جرام,130,2.7,28,0.3,0.4,0.1,1
تفاح أحمر طازج,فواكه,100,جرام,52,0.3,13.8,0.2,2.4,10.4,1`;

    const blob = new Blob(['\uFEFF' + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'powermeah_foods_sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 my-auto text-right">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#84CC16]" />
            <div>
              <h3 className="font-bold text-base text-white">استيراد أطعمة من ملف CSV</h3>
              <p className="text-[10px] text-slate-300">إضافة أطعمة متعددة دفعة واحدة إلى قاعدة البيانات</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Official Toggle for Admin */}
          {isAdmin && (
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-slate-800 block">استيراد كأطعمة معتمدة رسمية</span>
                <span className="text-[10px] text-slate-500">ستكون متاحة لجميع مستخدمي التطبيق</span>
              </div>
              <input
                type="checkbox"
                checked={isOfficialFlag}
                onChange={(e) => setIsOfficialFlag(e.target.checked)}
                className="w-5 h-5 accent-[#84CC16] rounded cursor-pointer"
              />
            </div>
          )}

          {/* Sample Download Button */}
          <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <span className="text-slate-600 font-medium">قم بتحميل نموذج CSV القياسي للبدء:</span>
            <button
              onClick={handleSampleDownload}
              className="text-[#16A085] hover:text-[#16A085]/80 font-bold flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل النموذج</span>
            </button>
          </div>

          {/* Upload File Box */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">اختر ملف CSV من جهازك</label>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#16A085]/10 file:text-[#16A085] hover:file:bg-[#16A085]/20 cursor-pointer"
            />
          </div>

          {/* CSV Text Input Area */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">أو قم بلصق محتوى CSV مباشرة</label>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                setResult(null);
              }}
              placeholder={`اسم الطعام,التصنيف,حجم الحصة,وحدة القياس,السعرات,البروتين,الكربوهيدرات,الدهون\nصدر دجاج مشوي,بروتين,100,جرام,165,31,0,3.6`}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#84CC16]"
              dir="ltr"
            />
          </div>

          {/* Import Result Summary Card */}
          {result && (
            <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
              <h4 className="font-bold text-[#84CC16] flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>تقرير عملية الاستيراد</span>
              </h4>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-slate-800 p-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">المعالج</span>
                  <span className="font-bold text-white text-sm">{result.totalProcessed}</span>
                </div>
                <div className="bg-slate-800 p-2 rounded-xl">
                  <span className="text-[10px] text-[#84CC16] block">تم إدراجها</span>
                  <span className="font-bold text-[#84CC16] text-sm">{result.insertedCount}</span>
                </div>
                <div className="bg-slate-800 p-2 rounded-xl">
                  <span className="text-[10px] text-amber-400 block">مكرر تم تجاوزه</span>
                  <span className="font-bold text-amber-400 text-sm">{result.skippedDuplicatesCount}</span>
                </div>
                <div className="bg-slate-800 p-2 rounded-xl">
                  <span className="text-[10px] text-rose-400 block">غير صالحة</span>
                  <span className="font-bold text-rose-400 text-sm">{result.invalidRowsCount}</span>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-800 max-h-28 overflow-y-auto space-y-1 text-[11px] text-rose-300">
                  <span className="font-bold block text-slate-300">تفاصيل الملاحظات والأنباء:</span>
                  {result.errors.map((err, idx) => (
                    <p key={idx}>• {err}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              إغلاق
            </button>

            <button
              type="button"
              onClick={handleImport}
              disabled={isProcessing || !csvText.trim()}
              className="flex-1 bg-[#84CC16] hover:bg-[#84CC16]/90 disabled:opacity-50 text-[#0B132B] font-extrabold text-xs py-3 px-6 rounded-2xl shadow-lg shadow-[#84CC16]/20 transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>{isProcessing ? 'جاري المعالجة...' : 'تنفيذ الاستيراد الآن'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
