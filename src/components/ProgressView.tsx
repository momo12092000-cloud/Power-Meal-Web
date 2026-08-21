import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserProfile, CalculationResult, WeightEntry, DailyTracking, MealFoodLog } from '../types';
import { UserRepositoryService } from '../services/userRepository';
import { TrendingUp, Scale, Calendar, Plus, Activity, Check, X, Dumbbell } from 'lucide-react';

interface ProgressViewProps {
  profile: UserProfile;
  calculation: CalculationResult;
  weightHistory: WeightEntry[];
  onAddWeightEntry: (newWeight: number, note?: string) => void;
  userId?: string;
  dailyTracking?: DailyTracking;
}

const ARABIC_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const formatLocalDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  calculation,
  weightHistory,
  onAddWeightEntry,
  userId,
  dailyTracking,
}) => {
  const [isLogWeightOpen, setIsLogWeightOpen] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState<number | ''>(profile.weightKg);
  const [noteInput, setNoteInput] = useState('');
  const [weeklyHistory, setWeeklyHistory] = useState<{ [date: string]: { totalCalories: number; count: number } }>({});

  // Dynamic 7 calendar days relative to the current date
  const sevenDays = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatLocalDate(d);
      const dayAr = ARABIC_DAYS[d.getDay()];
      const isToday = i === 0;
      days.push({
        dateStr,
        dayAr: isToday ? `${dayAr} (اليوم)` : dayAr,
        isToday,
      });
    }
    return days;
  }, []);

  const loadWeeklyData = useCallback(async () => {
    if (!userId) return;
    try {
      const dates = sevenDays.map((d) => d.dateStr);
      const history = await UserRepositoryService.getCalorieHistoryForDates(userId, dates);
      setWeeklyHistory(history);
    } catch (e) {
      console.warn('Error loading weekly calorie data:', e);
    }
  }, [userId, sevenDays]);

  useEffect(() => {
    loadWeeklyData();
  }, [loadWeeklyData, dailyTracking]);

  // Aggregate real 7-day calorie data from recorded meals
  const daysOfWeek = useMemo(() => {
    return sevenDays.map((day) => {
      let totalCal = 0;
      let count = 0;

      const hist = weeklyHistory[day.dateStr];
      if (hist) {
        totalCal = hist.totalCalories;
        count = hist.count;
      }

      // If it's today and dailyTracking has live meals in React state, use the latest from dailyTracking
      if (day.isToday && dailyTracking && dailyTracking.date === day.dateStr) {
        let liveCal = 0;
        let liveCount = 0;
        const mealsRecord = dailyTracking.meals as Record<number, MealFoodLog[] | undefined>;
        Object.values(mealsRecord).forEach((mealLogs) => {
          if (Array.isArray(mealLogs) && mealLogs.length > 0) {
            mealLogs.forEach((item) => {
              liveCal += item.calculatedCalories || 0;
              liveCount += 1;
            });
          }
        });
        if (liveCount > 0) {
          totalCal = liveCal;
          count = liveCount;
        } else if (liveCount === 0 && count === 0) {
          totalCal = 0;
          count = 0;
        }
      }

      const hasData = count > 0;

      return {
        dateStr: day.dateStr,
        dayAr: day.dayAr,
        isToday: day.isToday,
        hasData,
        cal: hasData ? Math.round(totalCal) : null,
      };
    });
  }, [sevenDays, weeklyHistory, dailyTracking]);

  // Statistical aggregates calculated ONLY from days that actually contain recorded meal data
  const daysWithData = daysOfWeek.filter((d) => d.hasData && d.cal !== null);
  const daysWithDataCount = daysWithData.length;
  const totalRecordedCalories = daysWithData.reduce((acc, d) => acc + (d.cal || 0), 0);
  const averageCalories = daysWithDataCount > 0 ? Math.round(totalRecordedCalories / daysWithDataCount) : 0;

  // Weight statistics
  const currentWeight = weightHistory[0]?.weightKg || profile.weightKg;
  const previousWeight = weightHistory[1]?.weightKg || currentWeight;
  const weightChange = Number((currentWeight - previousWeight).toFixed(1));

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeightInput || Number(newWeightInput) <= 0) return;

    onAddWeightEntry(Number(newWeightInput), noteInput);
    setIsLogWeightOpen(false);
    setNoteInput('');
  };

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Header */}
      <div className="bg-[#0B132B] text-white p-5 rounded-3xl border border-[#16A085]/30 shadow-md flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">تقدمك الرياضي والوزن</h2>
          <p className="text-xs text-slate-300 mt-1">
            متابعة السعرات الأسبوعية والتطور البدني دون رسائل حادة
          </p>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#16A085] flex items-center justify-center text-white">
          <TrendingUp className="w-5 h-5 text-[#22D3EE]" />
        </div>
      </div>

      {/* 7-Day Calorie Chart */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">مقارنة السعرات خلال 7 أيام</h3>
          <span className="text-xs text-[#16A085] font-bold">الهدف: {calculation.targetCalories} kcal</span>
        </div>

        {/* Bar Chart Visualizer */}
        <div className="h-40 flex items-end justify-between gap-2 pt-4 px-2">
          {daysOfWeek.map((day, idx) => {
            const heightPercent = day.hasData && day.cal !== null
              ? Math.min(100, Math.round((day.cal / (calculation.targetCalories * 1.2)) * 100))
              : 0;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-bold text-slate-500">
                  {day.hasData && day.cal !== null ? day.cal : '—'}
                </span>
                <div className="w-full bg-slate-100 h-28 rounded-xl overflow-hidden flex items-end p-0.5 relative">
                  {day.hasData && day.cal !== null ? (
                    <div
                      className={`w-full rounded-lg transition-all duration-500 ${
                        day.isToday ? 'bg-[#16A085]' : 'bg-[#22D3EE]'
                      }`}
                      style={{ height: `${Math.max(8, heightPercent)}%` }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <span className="text-[9px] text-slate-400 font-bold select-none">لم يسجل</span>
                    </div>
                  )}
                </div>
                <span className={`text-[10px] font-bold ${day.isToday ? 'text-[#16A085]' : 'text-slate-600'}`}>
                  {day.dayAr}
                </span>
              </div>
            );
          })}
        </div>

        {/* Real Summary Statistics or Empty State */}
        {daysWithDataCount === 0 ? (
          <div className="text-center py-2 text-xs text-slate-400 font-medium border-t border-slate-100 pt-3">
            لم يتم تسجيل وجبات خلال آخر 7 أيام
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center text-xs">
            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 block mb-0.5">أيام التسجيل</span>
              <span className="text-xs font-black text-slate-900 font-mono">{daysWithDataCount} / 7</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 block mb-0.5">متوسط السعرات</span>
              <span className="text-xs font-black text-slate-900 font-mono">{averageCalories} kcal</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 block mb-0.5">مجموع الأسبوع</span>
              <span className="text-xs font-black text-[#16A085] font-mono">{totalRecordedCalories} kcal</span>
            </div>
          </div>
        )}
      </div>

      {/* Weight Tracking Cards */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#16A085]" />
            <h3 className="text-sm font-bold text-slate-900">متابعة تغير الوزن</h3>
          </div>
          <button
            onClick={() => setIsLogWeightOpen(true)}
            className="bg-[#16A085] hover:bg-[#16A085]/90 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-all shadow-sm flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>تسجيل وزن جديد</span>
          </button>
        </div>

        {/* 3 Stats Overview */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">الوزن الحالي</span>
            <span className="text-base font-black text-slate-900">{currentWeight} كجم</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">الوزن السابق</span>
            <span className="text-base font-bold text-slate-700">{previousWeight} كجم</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">التغير</span>
            <span
              className={`text-base font-bold ${
                weightChange <= 0 ? 'text-[#16A085]' : 'text-amber-600'
              }`}
            >
              {weightChange > 0 ? `+${weightChange}` : weightChange} كجم
            </span>
          </div>
        </div>

        {/* Weight History List */}
        <div>
          <span className="text-xs font-bold text-slate-700 block mb-2">سجل القياسات الأخيرة</span>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {weightHistory.map((entry) => (
              <div
                key={entry.id}
                className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-800">{entry.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  {entry.note && <span className="text-[10px] text-slate-400">{entry.note}</span>}
                  <span className="font-black text-[#16A085]">{entry.weightKg} كجم</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Dashboard */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-[#22D3EE]" />
            <h3 className="text-sm font-bold text-slate-900">نشاطك الرياضي المستهدف</h3>
          </div>
          <span className="text-xs bg-[#22D3EE]/20 text-[#0B132B] font-bold px-2.5 py-1 rounded-full">
            معامل النشاط: {calculation.actFactor}
          </span>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-700">
            <span>سوائل التمرين الموصى بها:</span>
            <span className="font-bold text-[#16A085]">750 مل / ساعة</span>
          </div>
          <div className="flex justify-between items-center text-slate-700">
            <span>معامل غرامات البروتين لكتلة LBM:</span>
            <span className="font-bold text-[#16A085]">{calculation.proteinFactor} g/kg</span>
          </div>
        </div>
      </div>

      {/* Log Weight Modal */}
      {isLogWeightOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100">
            <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-base">تسجيل وزن جديد</h3>
              <button onClick={() => setIsLogWeightOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWeight} className="p-5 space-y-4 text-right">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الوزن الجديد (كجم)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newWeightInput}
                  onChange={(e) => setNewWeightInput(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="82.0"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-base font-bold text-slate-900 focus:outline-none focus:border-[#16A085]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ملاحظة (اختياري)</label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="مثلاً: قياس صباحي بعد الصيام"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#16A085]"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLogWeightOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#16A085] text-white font-bold text-xs py-2.5 rounded-xl hover:bg-[#16A085]/90"
                >
                  حفظ الوزن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
