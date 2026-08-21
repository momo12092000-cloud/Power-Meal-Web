import React, { useState } from 'react';
import { UserProfile, CalculationResult, MealTarget, MealFoodLog, FoodItem } from '../types';
import { FOODS_DATABASE } from '../data/foodDatabase';
import { Utensils, Plus, Trash2, CheckCircle, AlertTriangle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

interface MealsPlannerProps {
  profile: UserProfile;
  calculation: CalculationResult;
  mealsData: { [mealId: number]: MealFoodLog[] };
  onAddFoodToMeal: (mealId: number) => void;
  onRemoveFoodFromMeal: (mealId: number, foodLogId: string) => void;
  onQuickAddFood: (mealId: number, food: FoodItem, quantityGrams: number) => void;
}

export const MealsPlanner: React.FC<MealsPlannerProps> = ({
  profile,
  calculation,
  mealsData,
  onAddFoodToMeal,
  onRemoveFoodFromMeal,
  onQuickAddFood,
}) => {
  const [expandedMealId, setExpandedMealId] = useState<number | null>(1);

  // Helper to suggest smart foods when meal is under protein/carb targets
  const getSmartSuggestions = (mealTarget: MealTarget, actualProt: number, actualCarb: number) => {
    const protDeficit = mealTarget.proteinTarget - actualProt;
    const carbDeficit = mealTarget.carbTarget - actualCarb;

    const suggestions: { food: FoodItem; reason: string; qty: number }[] = [];

    if (protDeficit > 8) {
      const chicken = FOODS_DATABASE.find((f) => f.id === 'f1');
      if (chicken) {
        const qtyNeeded = Math.round((protDeficit / chicken.proteinPerGram));
        suggestions.push({
          food: chicken,
          reason: `تحتاج إلى ${Math.round(protDeficit)}g بروتين إضافي`,
          qty: Math.max(30, Math.min(250, qtyNeeded)),
        });
      }
      const tuna = FOODS_DATABASE.find((f) => f.id === 'f5');
      if (tuna) {
        const qtyNeeded = Math.round((protDeficit / tuna.proteinPerGram));
        suggestions.push({
          food: tuna,
          reason: `مصدر بروتين صافي سريع`,
          qty: Math.max(30, Math.min(200, qtyNeeded)),
        });
      }
    } else if (carbDeficit > 15) {
      const rice = FOODS_DATABASE.find((f) => f.id === 'f11');
      if (rice) {
        const qtyNeeded = Math.round((carbDeficit / rice.carbPerGram));
        suggestions.push({
          food: rice,
          reason: `تحتاج إلى ${Math.round(carbDeficit)}g كربوهيدرات إضافية`,
          qty: Math.max(50, Math.min(300, qtyNeeded)),
        });
      }
    }

    return suggestions;
  };

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Header Info */}
      <div className="bg-[#0B132B] text-white p-5 rounded-3xl border border-[#16A085]/30 shadow-md flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold">توزيع وجبات اليوم (5 وجبات)</h2>
            <span className="text-[10px] bg-[#16A085]/30 text-[#22D3EE] px-2 py-0.5 rounded-full">
              {profile.goalMode === 'cutting' ? 'توزيع التنشيف' : 'توزيع متوازن'}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            إجمالي السعرات اليومية: <span className="font-bold text-[#F5B942]">{calculation.targetCalories} سعرة</span>
          </p>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#16A085] flex items-center justify-center text-white">
          <Utensils className="w-5 h-5 text-[#22D3EE]" />
        </div>
      </div>

      {/* 5 Meal Cards */}
      <div className="space-y-4">
        {calculation.mealTargets.map((mealTarget: MealTarget) => {
          const foods = mealsData[mealTarget.id] || [];
          const isExpanded = expandedMealId === mealTarget.id;

          // Calculate actual totals for this meal
          let actualCal = 0;
          let actualProt = 0;
          let actualCarb = 0;
          let actualFat = 0;

          foods.forEach((f) => {
            actualCal += f.calculatedCalories;
            actualProt += f.calculatedProtein;
            actualCarb += f.calculatedCarbs;
            actualFat += f.calculatedFat;
          });

          actualCal = Math.round(actualCal);
          actualProt = Math.round(actualProt);
          actualCarb = Math.round(actualCarb);
          actualFat = Math.round(actualFat);

          const calDiff = actualCal - mealTarget.calorieTarget;
          const absDiff = Math.abs(calDiff);

          // Tolerance color code
          let statusBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          let statusLabel = 'متطابق مع الهدف';

          if (actualCal === 0) {
            statusBadgeClass = 'bg-slate-100 text-slate-600 border-slate-200';
            statusLabel = 'لم يبدأ بعد';
          } else if (calDiff > 50) {
            statusBadgeClass = 'bg-red-50 text-red-600 border-red-200';
            statusLabel = `تجاوز الهدف (+${calDiff} kcal)`;
          } else if (calDiff < -50) {
            statusBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
            statusLabel = `أقل من الهدف (${calDiff} kcal)`;
          }

          const smartSuggestions = getSmartSuggestions(mealTarget, actualProt, actualCarb);

          return (
            <div
              key={mealTarget.id}
              className={`bg-white rounded-3xl border transition-all shadow-sm overflow-hidden ${
                isExpanded ? 'border-[#16A085] ring-2 ring-[#16A085]/10' : 'border-slate-200'
              }`}
            >
              {/* Meal Card Header */}
              <div
                onClick={() => setExpandedMealId(isExpanded ? null : mealTarget.id)}
                className="p-4 cursor-pointer flex items-center justify-between gap-3 hover:bg-slate-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0B132B] text-white flex items-center justify-center font-black text-sm">
                    {mealTarget.id}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{mealTarget.nameAr}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span>المستهدف: {mealTarget.calorieTarget} kcal</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-800">الحالي: {actualCal} kcal</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusBadgeClass}`}
                  >
                    {statusLabel}
                  </span>
                  <button className="text-slate-400 p-1">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="p-4 pt-0 border-t border-slate-100 space-y-4">
                  {/* Target vs Actual Comparison Grid */}
                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 grid grid-cols-4 gap-2 text-center text-xs">
                    <div>
                      <div className="text-slate-400 text-[10px]">السعرات</div>
                      <div className="font-extrabold text-slate-900">
                        {actualCal} / {mealTarget.calorieTarget}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#16A085] text-[10px] font-bold">بروتين</div>
                      <div className="font-bold text-slate-800">
                        {actualProt}g / {mealTarget.proteinTarget}g
                      </div>
                    </div>
                    <div>
                      <div className="text-[#22D3EE] text-[10px] font-bold">كارـب</div>
                      <div className="font-bold text-slate-800">
                        {actualCarb}g / {mealTarget.carbTarget}g
                      </div>
                    </div>
                    <div>
                      <div className="text-[#F5B942] text-[10px] font-bold">دهون</div>
                      <div className="font-bold text-slate-800">
                        {actualFat}g / {mealTarget.fatTarget}g
                      </div>
                    </div>
                  </div>

                  {/* Foods List */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">الأطعمة المضافة</span>
                      <button
                        onClick={() => onAddFoodToMeal(mealTarget.id)}
                        className="bg-[#16A085] hover:bg-[#16A085]/90 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-all active:scale-95 flex items-center gap-1 shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة طعام</span>
                      </button>
                    </div>

                    {foods.length === 0 ? (
                      <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <Utensils className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                        <p className="text-xs font-bold text-slate-600">لا توجد أطعمة مضافة لهذه الوجبة</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">ابدأ بإضافة طعام من قاعدة البيانات لتحديد ماكروز الوجبة</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {foods.map((foodLog) => (
                          <div
                            key={foodLog.id}
                            className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{foodLog.foodNameAr}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                الكمية: <span className="font-semibold text-slate-800">{foodLog.quantityGrams} جم</span> |{' '}
                                <span className="text-[#F5B942] font-semibold">{foodLog.calculatedCalories} kcal</span>
                              </div>
                              <div className="text-[10px] text-slate-400 gap-2 flex mt-0.5">
                                <span>P: {foodLog.calculatedProtein}g</span>
                                <span>C: {foodLog.calculatedCarbs}g</span>
                                <span>F: {foodLog.calculatedFat}g</span>
                              </div>
                            </div>

                            <button
                              onClick={() => onRemoveFoodFromMeal(mealTarget.id, foodLog.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                              title="حذف الطعام"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Smart Meal Adjustment Suggestions */}
                  {smartSuggestions.length > 0 && (
                    <div className="bg-[#16A085]/10 border border-[#16A085]/30 p-3.5 rounded-2xl space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A085]">
                        <Sparkles className="w-4 h-4 text-[#22D3EE]" />
                        <span>تعديل الوجبة الذكي (مقترحات للتكملة)</span>
                      </div>
                      <div className="space-y-2">
                        {smartSuggestions.map((sug, idx) => (
                          <div
                            key={idx}
                            className="bg-white p-2.5 rounded-xl border border-[#16A085]/20 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-800">{sug.food.nameAr}</div>
                              <div className="text-[10px] text-slate-500">{sug.reason}</div>
                            </div>
                            <button
                              onClick={() => onQuickAddFood(mealTarget.id, sug.food, sug.qty)}
                              className="bg-[#16A085] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg hover:bg-[#16A085]/90 transition-colors"
                            >
                              + إضافة {sug.qty}g
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
