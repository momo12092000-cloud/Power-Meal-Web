import React, { useState, useEffect } from 'react';
import { UserProfile, Gender, GoalMode, GoalAdjustment, SportsActivity } from '../types';
import { DEFAULT_SPORTS_ACTIVITIES } from '../data/activityDatabase';
import { ActivityRepositoryService } from '../services/activityRepository';
import { Scale, Percent, Activity, Check, Search, UserCheck, Flame, Dumbbell } from 'lucide-react';

interface ProfileSetupModalProps {
  currentProfile: UserProfile;
  onSave: (updated: UserProfile) => void;
  onClose?: () => void;
  isInitialSetup?: boolean;
  activitiesList?: SportsActivity[];
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  currentProfile,
  onSave,
  onClose,
  isInitialSetup = false,
  activitiesList: propActivities,
}) => {
 const [name, setName] = useState(currentProfile.name || '');
const [weightKg, setWeightKg] = useState<number | ''>(
  currentProfile.weightKg || ''
);
const [bodyFatPercentage, setBodyFatPercentage] = useState<number | ''>(
  currentProfile.bodyFatPercentage || ''
);
  const [gender, setGender] = useState<Gender>(currentProfile.gender || 'male');
  const [activityId, setActivityId] = useState<string>(
    currentProfile.activityId || 'activity_bodybuilding'
  );
  const [goalMode, setGoalMode] = useState<GoalMode>(currentProfile.goalMode || 'cutting');
  const [goalAdjustment, setGoalAdjustment] = useState<GoalAdjustment>(
  currentProfile.goalAdjustment ?? -500
);
const showGoalAdjustment =
  goalMode === 'cutting' || goalMode === 'bulking';
  const [activitySearch, setActivitySearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loadedActivities, setLoadedActivities] = useState<SportsActivity[]>(
    propActivities && propActivities.length > 0 ? propActivities : DEFAULT_SPORTS_ACTIVITIES
  );

  useEffect(() => {
    if (propActivities && propActivities.length > 0) {
      setLoadedActivities(propActivities);
    } else {
      ActivityRepositoryService.getActiveActivities().then((acts) => {
        if (acts && acts.length > 0) {
          setLoadedActivities(acts);
        }
      });
    }
  }, [propActivities]);

  // Handle Gender change default body fat
  const handleGenderSelect = (selectedGender: Gender) => {
    setGender(selectedGender);
    if (selectedGender === 'male' && bodyFatPercentage === 23) {
      setBodyFatPercentage(18);
    } else if (selectedGender === 'female' && bodyFatPercentage === 18) {
      setBodyFatPercentage(23);
    }
  };

  const filteredActivities = loadedActivities.filter((act) => {
    if (!activitySearch.trim()) return true;
    return act.nameAr.toLowerCase().includes(activitySearch.trim().toLowerCase());
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!weightKg || Number(weightKg) <= 0 || Number(weightKg) > 300) {
      setErrorMsg('يرجى إدخال وزن صحيح بين 30 و 300 كجم');
      return;
    }

    if (bodyFatPercentage === '' || Number(bodyFatPercentage) < 3 || Number(bodyFatPercentage) > 60) {
      setErrorMsg('يرجى إدخال نسبة دهون صحيحة بين 3% و 60%');
      return;
    }

    if (!gender) {
      setErrorMsg('يرجى اختيار الجنس');
      return;
    }

    if (!activityId) {
      setErrorMsg('يرجى اختيار النشاط الرياضي');
      return;
    }
onSave({
  name: name.trim(),
  weightKg: Number(weightKg),
  bodyFatPercentage: Number(bodyFatPercentage),
  gender,
  activityId,
  goalMode,
  goalAdjustment,
  isOnboarded: true,
});
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 my-auto text-right">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-6 relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center text-white shadow-lg">
              <UserCheck className="w-6 h-6 text-[#84CC16]" />
            </div>
            <div>
              <h2 className="text-xl font-bold">بياناتك الأساسية</h2>
              <p className="text-slate-300 text-xs mt-0.5">
                أدخل معلوماتك لحساب السعرات والماكروز وفق معادلة LBM و AMR
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-semibold p-3 rounded-xl flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Name & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم / اللقب</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#84CC16] transition-colors font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">الجنس</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleGenderSelect('male')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    gender === 'male'
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>ذكر</span>
                  {gender === 'male' && <Check className="w-3.5 h-3.5 text-[#84CC16]" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleGenderSelect('female')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    gender === 'female'
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>أنثى</span>
                  {gender === 'female' && <Check className="w-3.5 h-3.5 text-[#84CC16]" />}
                </button>
              </div>
            </div>
          </div>

          {/* Weight & Body Fat */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>الوزن الحالي</span>
                <span className="text-[11px] text-[#84CC16] font-semibold">كجم</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="82"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2.5 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#84CC16]"
                />
                <Scale className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>نسبة الدهون</span>
                <span className="text-[11px] text-[#84CC16] font-semibold">%</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={bodyFatPercentage}
                  onChange={(e) =>
                    setBodyFatPercentage(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="18"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2.5 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#84CC16]"
                />
                <Percent className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>
            </div>
          </div>

          {/* Goal Mode Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">الهدف الرياضي (النظام)</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setGoalMode('cutting')}
                className={`p-2.5 rounded-xl text-center border text-xs font-bold transition-all ${
                  goalMode === 'cutting'
                    ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-md'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <Flame className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>تنشيف (Cutting)</span>
                </div>
                <span className="text-[10px] text-slate-300 block font-normal">AMR - 500 kcal</span>
              </button>

              <button
                type="button"
                onClick={() => setGoalMode('normal')}
                className={`p-2.5 rounded-xl text-center border text-xs font-bold transition-all ${
                  goalMode === 'normal'
                    ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-md'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <span>محافظة (Normal)</span>
                </div>
                <span className="text-[10px] text-slate-300 block font-normal">احتياج AMR الكامل</span>
              </button>

              <button
                type="button"
                onClick={() => setGoalMode('bulking')}
                className={`p-2.5 rounded-xl text-center border text-xs font-bold transition-all ${
                  goalMode === 'bulking'
                    ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-md'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <span>تضخيم (Bulking)</span>
                </div>
                <span className="text-[10px] text-slate-300 block font-normal">AMR + 300 kcal</span>
              </button>
            </div>
          </div>
{showGoalAdjustment && (
  <div className="mt-3">
    <label className="block text-xs font-bold text-slate-700 mb-1.5">
      تعديل السعرات عن AMR
    </label>

    <div className="grid grid-cols-2 gap-2">
      {goalMode === 'cutting' ? (
        <>
          <button
            type="button"
            onClick={() => setGoalAdjustment(-500)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
              goalAdjustment === -500
                ? 'bg-[#84CC16] text-[#0B132B] border-[#84CC16] shadow-md'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            AMR - 500 kcal
            {goalAdjustment === -500 && (
              <Check className="inline-block w-3.5 h-3.5 mr-1" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setGoalAdjustment(-1000)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
              goalAdjustment === -1000
                ? 'bg-[#84CC16] text-[#0B132B] border-[#84CC16] shadow-md'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            AMR - 1000 kcal
            {goalAdjustment === -1000 && (
              <Check className="inline-block w-3.5 h-3.5 mr-1" />
            )}
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setGoalAdjustment(500)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
              goalAdjustment === 500
                ? 'bg-[#84CC16] text-[#0B132B] border-[#84CC16] shadow-md'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            AMR + 500 kcal
            {goalAdjustment === 500 && (
              <Check className="inline-block w-3.5 h-3.5 mr-1" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setGoalAdjustment(1000)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
              goalAdjustment === 1000
                ? 'bg-[#84CC16] text-[#0B132B] border-[#84CC16] shadow-md'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            AMR + 1000 kcal
            {goalAdjustment === 1000 && (
              <Check className="inline-block w-3.5 h-3.5 mr-1" />
            )}
          </button>
        </>
      )}
    </div>
  </div>
)}
          {/* Activity / Sport Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>نوع النشاط الرياضي</span>
              <span className="text-[11px] text-[#84CC16] font-bold">قاعدة الأنشطة الرياضية</span>
            </label>

            <div className="relative mb-2">
              <input
                type="text"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="ابحث عن النشاط الرياضي بالعربية..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs focus:outline-none focus:border-[#84CC16]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
            </div>

            <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-2xl divide-y divide-slate-100 bg-slate-50">
              {filteredActivities.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  لا يوجد نشاط رياضي بهذا الاسم
                </div>
              ) : (
                filteredActivities.map((act) => {
                  const isSelected = activityId === act.id || activityId === (act as any).nameAr;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setActivityId(act.id)}
                      className={`w-full p-2.5 text-right text-xs flex items-center justify-between transition-colors ${
                        isSelected
                          ? 'bg-[#84CC16]/20 font-black text-[#0B132B]'
                          : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Dumbbell className="w-3.5 h-3.5 text-[#84CC16]" />
                        <span className="font-bold text-slate-900">{act.nameAr}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="bg-white text-[#0B132B] font-mono px-2 py-0.5 rounded-lg border border-slate-200 text-[10px]">
                          معامل: {act.activityFactor}
                        </span>
                        <span className="bg-white text-[#0B132B] font-mono px-2 py-0.5 rounded-lg border border-slate-200 text-[10px]">
                          بروتين: {act.proteinFactor}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#0B132B]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex items-center gap-3">
            {!isInitialSetup && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                إلغاء
              </button>
            )}

            <button
              type="submit"
              className="flex-1 bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-black py-3 px-6 rounded-2xl shadow-lg shadow-[#84CC16]/20 text-xs transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4" />
              <span>{isInitialSetup ? 'حساب النتائج وتطبيق الهدف' : 'حفظ التحديثات'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
