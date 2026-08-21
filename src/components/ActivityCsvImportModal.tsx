import React, { useState, useMemo } from 'react';
import { SportsActivity, ActivityCsvImportResult } from '../types';
import { ActivityRepositoryService } from '../services/activityRepository';
import { 
  FileSpreadsheet, Upload, CheckCircle2, AlertCircle, X, Download, 
  RefreshCw, Check, AlertTriangle, FileText, ArrowRight 
} from 'lucide-react';

interface ActivityCsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
  existingActivities: SportsActivity[];
}

export const ActivityCsvImportModal: React.FC<ActivityCsvImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
  existingActivities,
}) => {
  const [csvText, setCsvText] = useState('');
  const [duplicateMode, setDuplicateMode] = useState<'skip' | 'update'>('update');
  const [result, setResult] = useState<ActivityCsvImportResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'input' | 'preview'>('input');

  // Interactive Live Preview Data
  const previewData = useMemo(() => {
    if (!csvText.trim()) return null;
    return ActivityRepositoryService.parseCSV(csvText);
  }, [csvText]);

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
        setActiveTab('preview');
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleImport = async () => {
    if (!csvText.trim()) return;

    setIsProcessing(true);
    try {
      const importResult = await ActivityRepositoryService.importFromCSV(csvText, duplicateMode);
      setResult(importResult);
      setIsProcessing(false);
      if (importResult.insertedCount > 0 || importResult.updatedCount > 0) {
        onImportComplete();
      }
    } catch (err: any) {
      setIsProcessing(false);
      alert('خطأ أثناء معالجة ملف CSV: ' + err.message);
    }
  };

  const handleSampleDownload = () => {
    const sample = `name_ar,activity_factor,protein_factor,is_active,sort_order
كمال الأجسام,1.725,2.0,true,1
كرة القدم,1.725,1.8,true,2
الجري,1.550,1.6,true,3
السباحة,1.550,1.8,true,4
ركوب الدراجات,1.550,1.6,true,5
الملاكمة,1.800,2.0,true,6
التنس,1.500,1.6,true,7
كرة السلة,1.650,1.8,true,8
المشي,1.380,1.4,true,9
تمارين المقاومة,1.750,2.0,true,10
تمارين الكارديو واللياقة,1.540,1.6,true,11
تمارين الكروس فيت,1.920,2.2,true,12
رفع الأثقال الشديد,1.920,2.5,true,13
أعمال مكتبية / جلوس ممتد,1.000,0.8,true,14
تمارين اليوغا والإطالات,1.400,1.4,true,15`;

    const blob = new Blob(['\uFEFF' + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'powermeah_sports_activities_sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 my-auto text-right">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">استيراد الأنشطة الرياضية من ملف CSV</h3>
              <p className="text-[11px] text-slate-300">
                إضافة وتحديث معاملات الأنشطة الرياضية دفعة واحدة دون الحاجة لتعديل الكود
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Duplicate Mode & Sample Download */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Duplicate Mode Selector */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                طريقة التعامل مع الأنشطة المكررة:
              </label>
              <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setDuplicateMode('update')}
                  className={`text-[11px] py-1.5 px-2 rounded-lg font-bold transition-all ${
                    duplicateMode === 'update'
                      ? 'bg-[#84CC16] text-[#0B132B] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  تحديث القيم الموجودة
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateMode('skip')}
                  className={`text-[11px] py-1.5 px-2 rounded-lg font-bold transition-all ${
                    duplicateMode === 'skip'
                      ? 'bg-[#84CC16] text-[#0B132B] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  تخطي المكرر
                </button>
              </div>
            </div>

            {/* Download Sample */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 block">نموذج ملف CSV القياسي</span>
                <span className="text-[10px] text-slate-500">
                  الأعمدة: name_ar, activity_factor, protein_factor, is_active, sort_order
                </span>
              </div>
              <button
                type="button"
                onClick={handleSampleDownload}
                className="mt-2 text-[#0B132B] hover:bg-[#84CC16]/20 bg-white font-bold text-xs flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl border border-slate-200"
              >
                <Download className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>تحميل النموذج القياسي</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs if Text is Present */}
          {csvText.trim() && (
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setActiveTab('input')}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'input'
                    ? 'bg-[#0B132B] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                ملف / نص CSV
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === 'preview'
                    ? 'bg-[#0B132B] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>معاينة وتحقق البيانات ({previewData?.validRows.length || 0})</span>
                {previewData && previewData.errors.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-bold">
                    {previewData.errors.length}
                  </span>
                )}
              </button>
            </div>
          )}

          {activeTab === 'input' ? (
            <div className="space-y-3">
              {/* File Upload Button */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">اختر ملف CSV من جهازك</label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#84CC16]/20 file:text-[#0B132B] hover:file:bg-[#84CC16]/30 cursor-pointer"
                />
              </div>

              {/* Paste Text Area */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">أو الصق بيانات CSV مباشرة</label>
                <textarea
                  rows={6}
                  value={csvText}
                  onChange={(e) => {
                    setCsvText(e.target.value);
                    setResult(null);
                  }}
                  placeholder={`name_ar,activity_factor,protein_factor,is_active,sort_order\nكمال الأجسام,1.725,2.0,true,1\nكرة القدم,1.725,1.8,true,2`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#84CC16]"
                  dir="ltr"
                />
              </div>
            </div>
          ) : (
            /* Interactive Validation Table Preview */
            <div className="space-y-3">
              {previewData && (
                <>
                  <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-700">
                      إجمالي الأسطر: {previewData.rawRowsCount} | الصالحة: {previewData.validRows.length} | الملاحظات: {previewData.errors.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('input')}
                      className="text-[#0B132B] font-bold hover:underline flex items-center gap-1"
                    >
                      <span>تعديل النص</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {previewData.errors.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 p-3 rounded-2xl space-y-1 text-xs text-rose-700 max-h-28 overflow-y-auto">
                      <span className="font-bold block flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>أخطاء تم اكتشافها في الملف:</span>
                      </span>
                      {previewData.errors.map((err, idx) => (
                        <p key={idx} className="text-[11px]">• {err}</p>
                      ))}
                    </div>
                  )}

                  <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-60 overflow-y-auto text-xs">
                    <table className="w-full text-right border-collapse">
                      <thead className="bg-[#0B132B] text-white text-[11px] sticky top-0">
                        <tr>
                          <th className="p-2">#</th>
                          <th className="p-2">اسم النشاط</th>
                          <th className="p-2 text-center">معامل النشاط</th>
                          <th className="p-2 text-center">معامل البروتين</th>
                          <th className="p-2 text-center">الحالة</th>
                          <th className="p-2 text-center">الترتيب</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {previewData.validRows.map((row) => {
                          const dupCheck = ActivityRepositoryService.checkDuplicateName(row.nameAr, existingActivities);
                          return (
                            <tr key={row.rowNumber} className="hover:bg-slate-50">
                              <td className="p-2 text-slate-400 font-mono text-[10px]">{row.rowNumber}</td>
                              <td className="p-2 font-bold text-slate-800">
                                <div className="flex items-center gap-1.5">
                                  <span>{row.nameAr}</span>
                                  {dupCheck.hasDuplicate && (
                                    <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                                      {duplicateMode === 'update' ? 'تحديث' : 'مكرر'}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="p-2 text-center font-black font-mono text-[#0B132B]">{row.activityFactor}</td>
                              <td className="p-2 text-center font-black font-mono text-[#0B132B]">{row.proteinFactor}</td>
                              <td className="p-2 text-center">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                  row.isActive ? 'bg-[#84CC16]/20 text-[#0B132B]' : 'bg-slate-200 text-slate-600'
                                }`}>
                                  {row.isActive ? 'نشط' : 'معطل'}
                                </span>
                              </td>
                              <td className="p-2 text-center font-mono text-slate-600">{row.sortOrder}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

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
                  <span className="text-[10px] text-cyan-400 block">تم تحديثها</span>
                  <span className="font-bold text-cyan-400 text-sm">{result.updatedCount}</span>
                </div>
                <div className="bg-slate-800 p-2 rounded-xl">
                  <span className="text-[10px] text-amber-400 block">مكرر تم تجاوزه</span>
                  <span className="font-bold text-amber-400 text-sm">{result.skippedDuplicatesCount}</span>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-800 max-h-24 overflow-y-auto space-y-1 text-[11px] text-rose-300">
                  <span className="font-bold block text-slate-300">ملاحظات:</span>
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
