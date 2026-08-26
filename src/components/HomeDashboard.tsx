import React from 'react';
import { UserProfile, CalculationResult, DailyTracking, MealTarget, MealFoodLog } from '../types';
import { Flame, Droplets, Plus, CheckCircle2, Calculator, Info, Dumbbell, ArrowRight } from 'lucide-react';

interface HomeDashboardProps {
  profile: UserProfile;
  calculation: CalculationResult;
  dailyTracking: DailyTracking;
  onNavigateToTab: (tab: 'dashboard' | 'meals' | 'foods' | 'progress' | 'profile') => void;
  onOpenDetails: () => void;
  onAddWater: (amountMl: number) => void;
  onSelectMealForAddFood: (mealId: number) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  calculation,
  dailyTracking,
  onNavigateToTab,
  onOpenDetails,
  onAddWater,
  onSelectMealForAddFood,
}) => {
  // Calculate total consumed nutrients
  let totalConsumedCalories = 0;
  let totalConsumedProtein = 0;
  let totalConsumedCarbs = 0;
  let totalConsumedFat = 0;

  const mealConsumedMap: {
    [mealId: number]: { calories: number; protein: number; carbs: number; fat: number };
  } = {};

  // Initialize meal consumed map
  [1, 2, 3, 4, 5].forEach((id) => {
    mealConsumedMap[id] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  });

  Object.entries(dailyTracking.meals).forEach(([mIdStr, foods]) => {
    const mId = Number(mIdStr);
    let mCal = 0;
    let mProt = 0;
    let mCarb = 0;
    let mFat = 0;

    const foodsList = (foods as MealFoodLog[]) || [];
    foodsList.forEach((f) => {
      mCal += f.calculatedCalories;
      mProt += f.calculatedProtein;
      mCarb += f.calculatedCarbs;
      mFat += f.calculatedFat;
    });

    mealConsumedMap[mId] = {
      calories: Math.round(mCal),
      protein: Math.round(mProt),
      carbs: Math.round(mCarb),
      fat: Math.round(mFat),
    };

    totalConsumedCalories += mCal;
    totalConsumedProtein += mProt;
    totalConsumedCarbs += mCarb;
    totalConsumedFat += mFat;
  });

  totalConsumedCalories = Math.round(totalConsumedCalories);
  totalConsumedProtein = Math.round(totalConsumedProtein);
  totalConsumedCarbs = Math.round(totalConsumedCarbs);
  totalConsumedFat = Math.round(totalConsumedFat);

  const remainingCalories = Math.max(0, calculation.targetCalories - totalConsumedCalories);
  const isOverTarget = totalConsumedCalories > calculation.targetCalories;

  // Calorie progress percentage
  const calorieProgressPercent = Math.min(
    100,
    Math.round((totalConsumedCalories / calculation.targetCalories) * 100)
  );

  // Circular progress SVG values
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calorieProgressPercent / 100) * circumference;

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            مرحبًا بك، {profile.name} 👋
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            جاهز لتحقيق هدفك الغذائي والرياضي اليوم؟
          </p>
        </div>
        <button
          onClick={onOpenDetails}
          className="text-xs text-[#16A085] bg-[#16A085]/10 hover:bg-[#16A085]/20 font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
        >
          <Info className="w-3.5 h-3.5" />
          <span>تفاصيل الحساب</span>
        </button>
      </div>

      {/* Main Calorie Ring Card */}
      <div className="bg-[#0B132B] text-white p-6 rounded-3xl shadow-xl relative overflow-hidden border border-[#16A085]/30">
        <div className="absolute top-0 left-0 w-32 h-32 bg-[#22D3EE]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#16A085]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Circular Progress Ring */}
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#1E293B"
                strokeWidth="12"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={isOverTarget ? '#EF4444' : '#16A085'}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black tracking-tight text-white">
                {totalConsumedCalories.toLocaleString('ar-EG')}
              </span>
              <span className="text-[11px] text-slate-400 font-semibold">
                من {calculation.targetCalories.toLocaleString('ar-EG')} سعرة
              </span>
              <span className="text-[10px] text-[#22D3EE] font-bold mt-0.5">
                {calorieProgressPercent}% مكتمل
              </span>
            </div>
          </div>

          {/* Calorie Stats Text */}
          <div className="flex-1 space-y-3 text-center sm:text-right">
            <div>
              <span className="text-xs font-semibold text-slate-400 block mb-1">
                سعرات اليوم المستهدفة
              </span>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <Flame className="w-6 h-6 text-[#F5B942]" />
                <span className="text-3xl font-extrabold text-[#F5B942]">
                  {calculation.targetCalories.toLocaleString('ar-EG')}
                </span>
                <span className="text-xs text-slate-400">سعرةحرارية</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-around sm:justify-start sm:gap-6">
              <div>
                <span className="text-[11px] text-slate-400 block">المستهلك</span>
                <span className="text-base font-bold text-white">
                  {totalConsumedCalories} <span className="text-[10px] text-slate-400">kcal</span>
                </span>
              </div>
              <div className="h-7 w-px bg-slate-800" />
              <div>
                <span className="text-[11px] text-slate-400 block">المتبقي</span>
                <span
                  className={`text-base font-bold ${
                    isOverTarget ? 'text-red-400' : 'text-[#22D3EE]'
                  }`}
                >
                  {isOverTarget ? `زائد ${totalConsumedCalories - calculation.targetCalories}` : remainingCalories}{' '}
                  <span className="text-[10px] text-slate-400">kcal</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Macronutrients Dashboard */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-bold text-slate-800">الملخص الغذائي (الماكروز)</h3>
          <span className="text-xs text-[#16A085] font-semibold">تأثير LBM على البروتين</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {/* Protein */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#16A085]">البروتين</span>
              <span className="text-[10px] font-semibold text-slate-400">
                {Math.round((totalConsumedProtein / calculation.proteinGrams) * 100)}%
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {totalConsumedProtein} <span className="text-xs font-normal text-slate-500">/ {calculation.proteinGrams}g</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#16A085] h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (totalConsumedProtein / calculation.proteinGrams) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Carbs */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#22D3EE]">الكربوهيدرات</span>
              <span className="text-[10px] font-semibold text-slate-400">
                {Math.round((totalConsumedCarbs / calculation.carbGrams) * 100)}%
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {totalConsumedCarbs} <span className="text-xs font-normal text-slate-500">/ {calculation.carbGrams}g</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#22D3EE] h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (totalConsumedCarbs / calculation.carbGrams) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Fat */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F5B942]">الدهون</span>
              <span className="text-[10px] font-semibold text-slate-400">
                {Math.round((totalConsumedFat / calculation.fatGrams) * 100)}%
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {totalConsumedFat} <span className="text-xs font-normal text-slate-500">/ {calculation.fatGrams}g</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#F5B942] h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (totalConsumedFat / calculation.fatGrams) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Today's 5 Meals Overview */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">توزيع وجبات اليوم (5 وجبات)</h3>
          <button
            onClick={() => onNavigateToTab('meals')}
            className="text-xs text-[#16A085] font-bold hover:underline flex items-center gap-1"
          >
            <span>إدارة الوجبات</span>
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
          </button>
        </div>

        <div className="space-y-2.5">
          {calculation.mealTargets.map((meal: MealTarget) => {
            const consumed = mealConsumedMap[meal.id] || { calories: 0, protein: 0, carbs: 0, fat: 0 };
            const mPercent = Math.min(100, Math.round((consumed.calories / meal.calorieTarget) * 100));
            const isCompleted = consumed.calories >= meal.calorieTarget * 0.9;

            return (
              <div
                key={meal.id}
                className="bg-slate-50/80 hover:bg-slate-100/80 p-3 rounded-2xl border border-slate-200/60 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isCompleted
                        ? 'bg-[#16A085] text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : meal.id}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{meal.nameAr}</div>
                    <div className="text-[11px] text-slate-500">
                      {consumed.calories} / {meal.calorieTarget} kcal
                      <span className="text-slate-400 font-normal mr-2">
                        (بروتين: {consumed.protein}/{meal.proteinTarget}g)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-16 hidden sm:block">
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#16A085] h-full rounded-full"
                        style={{ width: `${mPercent}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectMealForAddFood(meal.id)}
                    className="bg-white hover:bg-[#16A085] hover:text-white text-[#16A085] border border-[#16A085]/30 font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Water & Exercise Hydration Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Daily Water */}
        <div className="bg-gradient-to-br from-[#0B132B] to-slate-900 text-white p-4 rounded-3xl border border-cyan-500/20 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#22D3EE]/20 flex items-center justify-center text-[#22D3EE]">
                <Droplets className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold">احتياج الماء اليومي</h3>
            </div>
            <span className="text-xs text-[#22D3EE] font-bold">
              {(dailyTracking.waterConsumedMl / 1000).toFixed(2)} / {(calculation.waterMl / 1000).toFixed(2)} لتر
            </span>
          </div>

          {/* Water Progress */}
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#22D3EE] to-[#16A085] h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, (dailyTracking.waterConsumedMl / calculation.waterMl) * 100)}%`,
              }}
            />
          </div>

          {/* Quick Water Add Buttons */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              onClick={() => onAddWater(250)}
              className="bg-slate-800 hover:bg-slate-700 text-[#22D3EE] text-xs font-bold py-1.5 px-2 rounded-xl border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95"
            >
              <Plus className="w-2.5 h-2.5 shrink-0" />
              <span>250 مل</span>
            </button>
            <button
              onClick={() => onAddWater(500)}
              className="bg-slate-800 hover:bg-slate-700 text-[#22D3EE] text-xs font-bold py-1.5 px-2 rounded-xl border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95"
            >
              <Plus className="w-2.5 h-2.5 shrink-0" />
              <span>500 مل</span>
            </button>
            <button
              onClick={() => onAddWater(750)}
              className="bg-slate-800 hover:bg-slate-700 text-[#22D3EE] text-xs font-bold py-1.5 px-2 rounded-xl border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95"
            >
              <Plus className="w-2.5 h-2.5 shrink-0" />
              <span>750 مل</span>
            </button>
          </div>
        </div>

        {/* Exercise Hydration Card */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#F5B942]/20 flex items-center justify-center text-[#F5B942]">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">الماء أثناء التمرين</h3>
                <p className="text-[10px] text-slate-500">حساب السوائل المخصصة لفترة التدريب</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#F5B942]">750 مل / ساعة</span>
          </div>

          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 leading-relaxed">
            وفقاً لـ Workbook حسابات(1)، يُنصح باستهلاك 750 مل من الماء عن كل ساعة تمرين رياضي لتعويض السوائل والحفاظ على الأداء البدني العالي.
          </p>
        </div>
      </div>
      {/* About Power Meal - SEO / Visitor Info */}
<div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
  <div>
    <h2 className="text-base font-black text-[#0B132B]">
      ما هو Power Meal؟
    </h2>

    <p className="text-xs text-slate-600 leading-7 mt-2">
      Power Meal هو أداة تساعدك على تنظيم التغذية اليومية ومتابعة
      السعرات والماكروز والوجبات والمياه والنشاط الرياضي في مكان واحد.
    </p>
  </div>

  <div className="grid grid-cols-2 gap-2">
    <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
      <div className="text-lg mb-1">🍽️</div>
      <div className="text-xs font-black text-slate-800">
        تخطيط الوجبات
      </div>
      <p className="text-[10px] text-slate-500 mt-1 leading-5">
        نظم وجباتك وتابع ما تناولته خلال اليوم.
      </p>
    </div>

    <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
      <div className="text-lg mb-1">🔥</div>
      <div className="text-xs font-black text-slate-800">
        حساب السعرات
      </div>
      <p className="text-[10px] text-slate-500 mt-1 leading-5">
        تابع السعرات والقيم الغذائية اليومية.
      </p>
    </div>

    <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
      <div className="text-lg mb-1">💧</div>
      <div className="text-xs font-black text-slate-800">
        متابعة المياه
      </div>
      <p className="text-[10px] text-slate-500 mt-1 leading-5">
        سجل استهلاكك اليومي من المياه بسهولة.
      </p>
    </div>

    <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
      <div className="text-lg mb-1">📈</div>
      <div className="text-xs font-black text-slate-800">
        متابعة التقدم
      </div>
      <p className="text-[10px] text-slate-500 mt-1 leading-5">
        راقب الوزن والتقدم مع مرور الوقت.
      </p>
    </div>
  </div>

  <div className="pt-2 border-t border-slate-100">
    <p className="text-[10px] text-slate-400 leading-6">
      Power Meal أداة للمساعدة في التتبع والتنظيم والحساب، ولا يُعد
      بديلًا عن الطبيب أو أخصائي التغذية أو مقدم الرعاية الصحية المؤهل.
    </p>
  </div>
</div>
    </div>
  );
};
