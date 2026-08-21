import React, { useState } from 'react';
import { UserProfile, CalculationResult, SportsActivity } from '../types';
import { DEFAULT_SPORTS_ACTIVITIES } from '../data/activityDatabase';
import { User, Edit3, Flame, Scale, Activity, ShieldCheck, RefreshCw, ChevronLeft, Droplets, Info, Dumbbell } from 'lucide-react';

interface ProfileViewProps {
  profile: UserProfile;
  calculation: CalculationResult;
  onEditProfile: () => void;
  onResetData: () => void;
  onOpenAuthModal?: () => void;
  activitiesList?: SportsActivity[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  calculation,
  onEditProfile,
  onResetData,
  onOpenAuthModal,
  activitiesList,
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const allActivities = activitiesList && activitiesList.length > 0 ? activitiesList : DEFAULT_SPORTS_ACTIVITIES;
  const activity = allActivities.find((a) => a.id === profile.activityId) || allActivities[0];

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Header Profile Card */}
      <div className="bg-[#0B132B] text-white p-6 rounded-3xl border border-[#16A085]/30 shadow-xl space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#16A085] to-[#22D3EE] p-0.5 shadow-lg">
              <div className="w-full h-full bg-[#0B132B] rounded-[14px] flex items-center justify-center">
                <User className="w-7 h-7 text-[#22D3EE]" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-[#16A085]/20 text-[#22D3EE] px-2.5 py-0.5 rounded-full font-bold border border-[#22D3EE]/20">
                  {profile.gender === 'male' ? 'ذكر' : 'أنثى'}
                </span>
                <span className="text-xs text-slate-300 font-semibold">
                  {profile.goalMode === 'cutting' ? 'تنشيف (Cutting)' : profile.goalMode === 'bulking' ? 'تضخيم' : 'محافظة'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onEditProfile}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-[#22D3EE] rounded-xl border border-slate-700 transition-all active:scale-95"
            title="تعديل البيانات"
          >
            <Edit3 className="w-5 h-5" />
          </button>
        </div>

        {/* User Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-xs">
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">الوزن</span>
            <span className="text-sm font-extrabold text-white mt-0.5">{profile.weightKg} كجم</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">نسبة الدهون</span>
            <span className="text-sm font-extrabold text-[#22D3EE] mt-0.5">{profile.bodyFatPercentage}%</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">LBM الصافية</span>
            <span className="text-sm font-extrabold text-[#16A085] mt-0.5">{calculation.lbmKg} كجم</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">هدف السعرات</span>
            <span className="text-sm font-extrabold text-[#F5B942] mt-0.5">{calculation.targetCalories} kcal</span>
          </div>
        </div>
      </div>

      {/* Target & Activity Summary */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">ملخص نشاطك واحتياج الماء</h3>

        <div className="space-y-2 text-xs">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#16A085]" />
              <span className="font-semibold text-slate-800">الرياضة المسجلة:</span>
            </div>
            <span className="font-bold text-slate-900">{activity?.nameAr}</span>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#22D3EE]" />
              <span className="font-semibold text-slate-800">احتياج الماء اليومي:</span>
            </div>
            <span className="font-bold text-[#22D3EE]">{(calculation.waterMl / 1000).toFixed(2)} لتر</span>
          </div>
        </div>
      </div>

      {/* Menu Actions */}
      <div className="bg-white p-2 rounded-3xl border border-slate-100 shadow-sm divide-y divide-slate-100">
        {onOpenAuthModal && (
          <button
            onClick={onOpenAuthModal}
            className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-right"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#16A085]">
                <ShieldCheck className="w-4 h-4 text-[#16A085]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">المزامنة والحساب السحابي (Cloud Backup)</div>
                <div className="text-[10px] text-slate-400">حفظ واصطحاب بياناتك بين أجهزتك المحمولة</div>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </button>
        )}

        <button
          onClick={onEditProfile}
          className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-right"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">تعديل البيانات الأساسية</div>
              <div className="text-[10px] text-slate-400">الوزن، نسبة الدهون، والجنس</div>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </button>

        <button
          onClick={onEditProfile}
          className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-right"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Flame className="w-4 h-4 text-[#F5B942]" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">تغيير الهدف والنظام الغذائي</div>
              <div className="text-[10px] text-slate-400">تنشيف، محافظة، أو تضخيم</div>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </button>

        <button
          onClick={() => setShowResetConfirm(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-red-50 transition-colors text-right text-red-600"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold">إعادة ضبط التطبيق بالكامل</div>
              <div className="text-[10px] text-red-400">مسح البيانات الشخصية مع الإبقاء على الأطعمة المدخلة من المسؤول</div>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-red-400" />
        </button>
      </div>

      {/* Product Disclaimer Note (Critical Spec Item 67) */}
      <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-[#16A085]" />
          <span>تنبيه وإخلاء مسؤولية طبي</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm mx-auto">
          "النتائج تقديرية وليست بديلاً عن استشارة أخصائي تغذية أو طبيب."
        </p>
      </div>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">هل أنت تأكد من إعادة الضبط؟</h3>
              <p className="text-xs text-slate-500 mt-1">سيتم مسح الوجبات والماء والوزن والأطعمة الشخصية مع الإبقاء على كافة الأطعمة المدخلة من المسؤول (Admin).</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetData();
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
              >
                تأكيد المسح
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
