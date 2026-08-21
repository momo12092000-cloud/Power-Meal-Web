import React, { useState } from 'react';
import { FoodItem, MealFoodLog } from '../types';
import { Scale, Calculator, X, Plus, Check } from 'lucide-react';

interface AddFoodModalProps {
  food: FoodItem;
  defaultMealId?: number;
  onAdd: (mealId: number, foodLog: MealFoodLog) => void;
  onClose: () => void;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({
  food,
  defaultMealId = 1,
  onAdd,
  onClose,
}) => {
  const [selectedMealId, setSelectedMealId] = useState<number>(defaultMealId);
  const [quantityGrams, setQuantityGrams] = useState<number | ''>(
    food.referenceAmountGrams || 100
  );

  const mealOptions = [
    { id: 1, nameAr: 'وجبة قبل التمرين' },
    { id: 2, nameAr: 'وجبة بعد التمرين' },
    { id: 3, nameAr: 'الوجبة الثالثة' },
    { id: 4, nameAr: 'الوجبة الرابعة' },
    { id: 5, nameAr: 'الوجبة الخامسة' },
  ];

  // Real-time nutrient calculation
  const grams = Number(quantityGrams) || 0;
  const calcProtein = Math.round(food.proteinPerGram * grams * 10) / 10;
  const calcCarbs = Math.round(food.carbPerGram * grams * 10) / 10;
  const calcFat = Math.round(food.fatPerGram * grams * 10) / 10;
  const calcCalories = Math.round((calcProtein * 4) + (calcCarbs * 4) + (calcFat * 9));

  const handleConfirm = () => {
    if (!grams || grams <= 0) return;

    const newLog: MealFoodLog = {
      id: `mfl_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      foodId: food.id,
      foodNameAr: food.nameAr,
      quantityGrams: grams,
      calculatedProtein: calcProtein,
      calculatedCarbs: calcCarbs,
      calculatedFat: calcFat,
      calculatedCalories: calcCalories,
    };

    onAdd(selectedMealId, newLog);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 my-auto">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-white">{food.nameAr}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-right">
          {/* Target Meal Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">اختر الوجبة المستهدفة</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {mealOptions.map((meal) => {
                const isSelected = selectedMealId === meal.id;
                return (
                  <button
                    key={meal.id}
                    type="button"
                    onClick={() => setSelectedMealId(meal.id)}
                    className={`p-2 rounded-xl text-center border text-[11px] font-bold transition-all ${
                      isSelected
                        ? 'bg-[#16A085] text-white border-[#16A085] shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {meal.nameAr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>الكمية المطلوبة</span>
              <span className="text-[11px] text-[#16A085] font-semibold">بالجرام (g)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                step="5"
                value={quantityGrams}
                onChange={(e) => setQuantityGrams(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="100"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pr-10 pl-4 py-3 text-base font-black text-slate-900 focus:outline-none focus:border-[#16A085]"
              />
              <Scale className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5" />
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex items-center gap-1.5 mt-2">
              {[50, 100, 150, 200, 250].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuantityGrams(preset)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold py-1 px-2.5 rounded-lg transition-colors"
                >
                  {preset}g
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Nutritional Result Summary Card */}
          <div className="bg-[#0B132B] text-white p-4 rounded-2xl border border-[#16A085]/30 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300">النتيجة الغذائية المحسوبة</span>
              <span className="text-base font-black text-[#F5B942]">{calcCalories} kcal</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
              <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                <div className="text-[#16A085] font-bold text-[10px]">بروتين</div>
                <div className="text-sm font-extrabold text-white">{calcProtein}g</div>
              </div>
              <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                <div className="text-[#22D3EE] font-bold text-[10px]">كربوهيدرات</div>
                <div className="text-sm font-extrabold text-white">{calcCarbs}g</div>
              </div>
              <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                <div className="text-[#F5B942] font-bold text-[10px]">دهون</div>
                <div className="text-sm font-extrabold text-white">{calcFat}g</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 bg-[#16A085] hover:bg-[#16A085]/90 text-white font-bold py-3 px-6 rounded-2xl shadow-lg shadow-[#16A085]/20 text-xs transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>إضافة للوجبة الآن</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
