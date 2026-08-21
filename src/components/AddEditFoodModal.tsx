import React, { useState, useEffect } from 'react';
import { FoodItem, FoodCategoryItem, DuplicateCheckResult } from '../types';
import { OFFICIAL_CATEGORIES, FoodRepositoryService } from '../services/foodRepository';
import { X, Check, AlertTriangle, ShieldCheck, Database, Scale, Plus } from 'lucide-react';

interface AddEditFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (foodData: Omit<FoodItem, 'id'>, isOfficial: boolean) => Promise<void>;
  editingFood?: FoodItem | null;
  isAdmin: boolean;
  allFoods: FoodItem[];
}

export const AddEditFoodModal: React.FC<AddEditFoodModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingFood,
  isAdmin,
  allFoods,
}) => {
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<string>('protein');
  const [description, setDescription] = useState('');
  const [servingSize, setServingSize] = useState<number | ''>(100);
  const [servingUnit, setServingUnit] = useState('جرام');

  // Macros per servingSize (e.g. per 100g)
  const [calories, setCalories] = useState<number | ''>(165);
  const [protein, setProtein] = useState<number | ''>(31);
  const [carbs, setCarbs] = useState<number | ''>(0);
  const [fat, setFat] = useState<number | ''>(3.6);
  const [fiber, setFiber] = useState<number | ''>(0);
  const [sugar, setSugar] = useState<number | ''>(0);
  const [sodium, setSodium] = useState<number | ''>(0);

  const [isOfficialFlag, setIsOfficialFlag] = useState<boolean>(isAdmin);
  const [validationError, setValidationError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<DuplicateCheckResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingFood) {
      setNameAr(editingFood.nameAr);
      setNameEn(editingFood.nameEn || '');
      setCategory(editingFood.category || 'protein');
      setDescription(editingFood.description || '');
      const ref = editingFood.referenceAmountGrams || 100;
      setServingSize(ref);
      setServingUnit(editingFood.servingUnit || 'جرام');

      setCalories(Math.round((editingFood.caloriesPerGram || 0) * ref * 10) / 10);
      setProtein(Math.round((editingFood.proteinPerGram || 0) * ref * 10) / 10);
      setCarbs(Math.round((editingFood.carbPerGram || 0) * ref * 10) / 10);
      setFat(Math.round((editingFood.fatPerGram || 0) * ref * 10) / 10);
      setFiber(editingFood.fiberPerGram ? Math.round(editingFood.fiberPerGram * ref * 10) / 10 : 0);
      setSugar(editingFood.sugarPerGram ? Math.round(editingFood.sugarPerGram * ref * 10) / 10 : 0);
      setSodium(editingFood.sodiumPerGram ? Math.round(editingFood.sodiumPerGram * ref * 10) / 10 : 0);

      setIsOfficialFlag(Boolean(editingFood.isOfficial));
    } else {
      setNameAr('');
      setNameEn('');
      setCategory('protein');
      setDescription('');
      setServingSize(100);
      setServingUnit('جرام');
      setCalories(150);
      setProtein(20);
      setCarbs(10);
      setFat(3);
      setFiber(0);
      setSugar(0);
      setSodium(0);
      setIsOfficialFlag(isAdmin);
    }
    setValidationError('');
    setDuplicateWarning(null);
  }, [editingFood, isOpen, isAdmin]);

  if (!isOpen) return null;

  // Auto-calculate calories if user inputs protein, carbs, fat
  const handleMacroChange = (pVal: number, cVal: number, fVal: number) => {
    const p = Math.max(0, pVal);
    const c = Math.max(0, cVal);
    const f = Math.max(0, fVal);
    const estCal = Math.round((p * 4) + (c * 4) + (f * 9));
    setCalories(estCal);
  };

  const handleSubmit = async (e: React.FormEvent, forceSave: boolean = false) => {
    e.preventDefault();
    setValidationError('');

    if (!nameAr.trim()) {
      setValidationError('يرجى إدخال اسم الطعام باللغة العربية');
      return;
    }

    const refGrams = Number(servingSize);
    if (!refGrams || refGrams <= 0) {
      setValidationError('حجم الحصة المرجعية يجب أن يكون أكبر من صفر');
      return;
    }

    const calNum = Number(calories) || 0;
    const pNum = Number(protein) || 0;
    const cNum = Number(carbs) || 0;
    const fNum = Number(fat) || 0;
    const fibNum = Number(fiber) || 0;
    const sugNum = Number(sugar) || 0;
    const sodNum = Number(sodium) || 0;

    if (calNum < 0 || pNum < 0 || cNum < 0 || fNum < 0) {
      setValidationError('السعرات الحرارية والماكروز يجب أن تكون أرقاماً غير سالبة');
      return;
    }

    // Duplicate Check logic if not editing and not forced
    if (!editingFood && !forceSave) {
      const dupResult = await FoodRepositoryService.checkDuplicate(nameAr, nameEn, allFoods);
      if (dupResult.hasDuplicate) {
        setDuplicateWarning(dupResult);
        return;
      }
    }

    try {
      setIsSubmitting(true);
      const foodData: Omit<FoodItem, 'id'> = {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        category,
        description: description.trim(),
        referenceAmountGrams: refGrams,
        servingUnit: servingUnit.trim() || 'جرام',
        caloriesPerGram: calNum / refGrams,
        proteinPerGram: pNum / refGrams,
        carbPerGram: cNum / refGrams,
        fatPerGram: fNum / refGrams,
        fiberPerGram: fibNum / refGrams,
        sugarPerGram: sugNum / refGrams,
        sodiumPerGram: sodNum / refGrams,
        isOfficial: isAdmin ? isOfficialFlag : false,
        isActive: editingFood?.isActive !== undefined ? editingFood.isActive : true,
        isVerified: true,
      };

      await onSave(foodData, isAdmin ? isOfficialFlag : false);
      setIsSubmitting(false);
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setValidationError(err.message || 'حدث خطأ أثناء حفظ الطعام في قاعدة البيانات');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 my-auto text-right">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center">
              <Database className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {editingFood ? 'تعديل بيانات الطعام' : 'إضافة طعام جديد لقاعدة البيانات'}
              </h3>
              <p className="text-[10px] text-slate-300">
                {isAdmin ? 'إضافة طعام معتمد للمنظومة المركزية' : 'إضافة طعام خاص إلى حسابتك الشخصية'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Duplicate Protection Alert Overlay */}
        {duplicateWarning && (
          <div className="p-4 bg-amber-50 border-b border-amber-200 text-right space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-900">تنبيه حماية الأطعمة المكررة</h4>
                <p className="text-xs text-amber-800 mt-1">
                  هذا الطعام موجود بالفعل أو يوجد طعام مشابه في قاعدة البيانات.
                </p>
              </div>
            </div>

            {duplicateWarning.exactMatch && (
              <div className="bg-white p-3 rounded-xl border border-amber-300 text-xs text-slate-800">
                <span className="font-bold text-amber-900">المطابق بأسلوب دقيق: </span>
                <span>{duplicateWarning.exactMatch.nameAr}</span>
              </div>
            )}

            {duplicateWarning.similarItems.length > 0 && (
              <div className="space-y-1 text-xs">
                <span className="font-semibold text-slate-700">الأطعمة المشابهة:</span>
                <ul className="list-disc list-inside text-slate-600 text-[11px]">
                  {duplicateWarning.similarItems.map((item) => (
                    <li key={item.id}>{item.nameAr}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDuplicateWarning(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-white"
              >
                مراجعة المدخلات
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e as any, true)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
              >
                متابعة الحفظ على أية حال
              </button>
            </div>
          </div>
        )}

        <form onSubmit={(e) => handleSubmit(e, false)} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {validationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
              {validationError}
            </div>
          )}

          {/* Official vs User Custom toggle for Admin */}
          {isAdmin && (
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">طعام معتمد رسمي (Official Food)</span>
                <span className="text-[10px] text-slate-500">حفظ هذا الطعام ليظهر لجميع مستخدمي التطبيق</span>
              </div>
              <input
                type="checkbox"
                checked={isOfficialFlag}
                onChange={(e) => setIsOfficialFlag(e.target.checked)}
                className="w-5 h-5 accent-[#84CC16] rounded cursor-pointer"
              />
            </div>
          )}

          {/* Name AR */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              اسم الطعام بالعربية <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="مثلاً: صدور دجاج متبلة مشوية"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-[#84CC16]"
            />
          </div>

          {/* Category & Reference Serving */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">التصنيف الغذائي</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-[#84CC16]"
              >
                {OFFICIAL_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.nameAr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">حجم الحصة المرجعية</label>
              <input
                type="number"
                required
                min="1"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="100"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#84CC16]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">وحدة القياس</label>
              <input
                type="text"
                required
                value={servingUnit}
                onChange={(e) => setServingUnit(e.target.value)}
                placeholder="جرام / مل / بيضة"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-[#84CC16]"
              />
            </div>
          </div>

          {/* Calories & Main Macros */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-800">
                القيمة الغذائية لكل ({servingSize || 100} {servingUnit})
              </span>
              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-500">الإجمالي:</span>
                <span className="font-black text-[#F5B942]">{calories || 0} kcal</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-[#16A085] mb-1">البروتين (جرام)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={protein}
                  onChange={(e) => {
                    const p = e.target.value === '' ? '' : Number(e.target.value);
                    setProtein(p);
                    handleMacroChange(Number(p), Number(carbs), Number(fat));
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 font-bold text-slate-900 focus:outline-none focus:border-[#16A085]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#22D3EE] mb-1">الكارب (جرام)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={carbs}
                  onChange={(e) => {
                    const c = e.target.value === '' ? '' : Number(e.target.value);
                    setCarbs(c);
                    handleMacroChange(Number(protein), Number(c), Number(fat));
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 font-bold text-slate-900 focus:outline-none focus:border-[#22D3EE]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#F5B942] mb-1">الدهون (جرام)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={fat}
                  onChange={(e) => {
                    const f = e.target.value === '' ? '' : Number(e.target.value);
                    setFat(f);
                    handleMacroChange(Number(protein), Number(carbs), Number(f));
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 font-bold text-slate-900 focus:outline-none focus:border-[#F5B942]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">السعرات (كالس)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 font-black text-slate-900 focus:outline-none focus:border-[#84CC16]"
                />
              </div>
            </div>
          </div>

          {/* Micro Nutrients (Optional) */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-[11px] font-bold text-slate-700 block">العناصر الدقيقة المتقدمة (اختياري)</span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">الألياف (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={fiber}
                  onChange={(e) => setFiber(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1">السكر (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={sugar}
                  onChange={(e) => setSugar(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1">الصوديوم (mg)</label>
                <input
                  type="number"
                  step="1"
                  value={sodium}
                  onChange={(e) => setSodium(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              إلغاء
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-extrabold text-xs py-3 px-6 rounded-2xl shadow-lg shadow-[#84CC16]/20 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>جاري الحفظ...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>حفظ الطعام إلى قاعدة البيانات</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
