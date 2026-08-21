import React, { useState, useEffect } from 'react';
import { SportsActivity } from '../types';
import { ActivityRepositoryService } from '../services/activityRepository';
import { X, Dumbbell, AlertTriangle, Save, CheckCircle2, Shield } from 'lucide-react';

interface AddEditActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activityData: Omit<SportsActivity, 'id'>) => Promise<void>;
  activityToEdit?: SportsActivity | null;
  existingActivities: SportsActivity[];
}

export const AddEditActivityModal: React.FC<AddEditActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  activityToEdit,
  existingActivities,
}) => {
  const [nameAr, setNameAr] = useState('');
  const [activityFactor, setActivityFactor] = useState<string>('1.725');
  const [proteinFactor, setProteinFactor] = useState<string>('2.0');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activityToEdit) {
      setNameAr(activityToEdit.nameAr);
      setActivityFactor(String(activityToEdit.activityFactor));
      setProteinFactor(String(activityToEdit.proteinFactor));
      setIsActive(activityToEdit.isActive !== false);
      setSortOrder(activityToEdit.sortOrder || 1);
      setErrorMsg(null);
    } else {
      setNameAr('');
      setActivityFactor('1.725');
      setProteinFactor('2.0');
      setIsActive(true);
      setSortOrder((existingActivities.length || 0) + 1);
      setErrorMsg(null);
    }
  }, [activityToEdit, isOpen, existingActivities]);

  if (!isOpen) return null;

  // Real-time duplicate check
  const duplicateCheck = ActivityRepositoryService.checkDuplicateName(
    nameAr,
    existingActivities,
    activityToEdit?.id
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = nameAr.trim();
    if (!trimmedName) {
      setErrorMsg('يرجى إدخال اسم النشاط الرياضي باللغة العربية');
      return;
    }

    const numActFactor = parseFloat(activityFactor);
    if (isNaN(numActFactor) || numActFactor <= 0) {
      setErrorMsg('معامل النشاط يجب أن يكون رقماً موجباً أكبر من صفر (مثال: 1.725)');
      return;
    }

    const numProteinFactor = parseFloat(proteinFactor);
    if (isNaN(numProteinFactor) || numProteinFactor <= 0) {
      setErrorMsg('معامل البروتين يجب أن يكون رقماً موجباً أكبر من صفر (مثال: 2.0)');
      return;
    }

    if (duplicateCheck.hasDuplicate && !activityToEdit) {
      setErrorMsg(`النشاط "${duplicateCheck.existingItem?.nameAr}" موجود بالفعل في قاعدة البيانات.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        nameAr: trimmedName,
        activityFactor: numActFactor,
        proteinFactor: numProteinFactor,
        isActive,
        sortOrder: Number(sortOrder) || 1,
      });
      setIsSubmitting(false);
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'حدث خطأ أثناء حفظ النشاط');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 my-auto text-right">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {activityToEdit ? 'تعديل نشاط رياضي' : 'إضافة نشاط رياضي جديد'}
              </h3>
              <p className="text-[11px] text-slate-300">
                إدارة معاملات الحساب الدقيقة الخاصة بالنشاط الرياضي
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-2xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Activity Name (Arabic Only) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              اسم النشاط الرياضي (بالعربية فقط) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="مثال: كمال الأجسام، كرة القدم، الجري، السباحة"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#84CC16] focus:bg-white transition-all"
            />
            {duplicateCheck.hasDuplicate && (
              <p className="text-[11px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>تنبيه: يوجد نشاط مطابق بنفس الاسم في قاعدة البيانات</span>
              </p>
            )}
          </div>

          {/* Grid Factors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Activity Factor */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                معامل النشاط (Activity Factor) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.001"
                min="0.1"
                required
                value={activityFactor}
                onChange={(e) => setActivityFactor(e.target.value)}
                placeholder="1.725"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-black text-[#0B132B] focus:outline-none focus:border-[#84CC16]"
                dir="ltr"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                يتحكم في حساب السعرات اليومية الأساسية (AMR)
              </p>
            </div>

            {/* Protein Factor */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                معامل البروتين (Protein Factor) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                required
                value={proteinFactor}
                onChange={(e) => setProteinFactor(e.target.value)}
                placeholder="2.0"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-black text-[#0B132B] focus:outline-none focus:border-[#84CC16]"
                dir="ltr"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                يتحكم في احتياج الجرامات لكل كجم كتلة لا دهنية (LBM)
              </p>
            </div>
          </div>

          {/* Sort Order & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Sort Order */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ترتيب الظهور (Sort Order)
              </label>
              <input
                type="number"
                min="1"
                value={sortOrder}
                onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#84CC16]"
                dir="ltr"
              />
            </div>

            {/* Active Toggle */}
            <div className="flex flex-col justify-end">
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">حالة النشاط</span>
                  <span className="text-[10px] text-slate-500">
                    {isActive ? 'نشط ومتاح للاختيار' : 'معطل ومخفي عن المستخدمين'}
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#84CC16]"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-[#84CC16] hover:bg-[#84CC16]/90 disabled:opacity-50 text-[#0B132B] font-extrabold text-xs py-2.5 px-6 rounded-2xl shadow-lg shadow-[#84CC16]/20 transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'جاري الحفظ...' : 'حفظ النشاط الرياضي'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
