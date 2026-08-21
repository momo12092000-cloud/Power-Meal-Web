import React from 'react';
import { UserProfile, CalculationResult, SportsActivity } from '../types';
import { DEFAULT_SPORTS_ACTIVITIES } from '../data/activityDatabase';
import { Calculator, X, ArrowDown, HelpCircle, ShieldCheck, Flame, Droplets } from 'lucide-react';

interface CalculationDetailsModalProps {
  profile: UserProfile;
  calculation: CalculationResult;
  onClose: () => void;
  activitiesList?: SportsActivity[];
}

export const CalculationDetailsModal: React.FC<CalculationDetailsModalProps> = ({
  profile,
  calculation,
  onClose,
  activitiesList,
}) => {
  const allActivities = activitiesList && activitiesList.length > 0 ? activitiesList : DEFAULT_SPORTS_ACTIVITIES;
  const activity = allActivities.find((a) => a.id === profile.activityId) || allActivities[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0B132B] text-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-[#84CC16]/30 my-auto">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#84CC16]/20 text-[#84CC16] flex items-center justify-center border border-[#84CC16]/30">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">كيف تم حساب السعرات والماكروز؟</h2>
              <p className="text-slate-400 text-xs">تفاصيل معادلة ملف الحسابات المعتمدة</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-right">
          {/* Step 1: LBM */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#84CC16]">الخطوة 1: الكتلة الخالية من الدهون (LBM)</span>
              <span className="text-sm font-extrabold text-white">{calculation.lbmKg} كجم</span>
            </div>
            <p className="text-xs text-slate-300">
              الكتلة الخالية من الدهون = الوزن - (الوزن × (نسبة الدهون - {profile.gender === 'female' ? '23%' : '18%'}))
            </p>
            <div className="text-[11px] bg-slate-950 p-2.5 rounded-xl font-mono text-slate-300 border border-slate-800">
              {profile.weightKg} كجم - ({profile.weightKg} × ({profile.bodyFatPercentage}% - {profile.gender === 'female' ? '23%' : '18%'})) = {calculation.lbmKg} كجم
            </div>
          </div>

          <div className="flex justify-center text-[#84CC16]">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Step 2: Activity Factor & Protein Factor */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#84CC16]">الخطوة 2: المعاملات من قاعدة الأنشطة الرياضية</span>
              <span className="text-xs font-bold text-white bg-slate-800 px-2 py-0.5 rounded-lg">
                {activity?.nameAr || 'النشاط المختار'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">معامل النشاط (Act.F)</div>
                <div className="text-sm font-bold text-[#84CC16] font-mono">{calculation.actFactor}</div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px]">معامل البروتين (Ptn.F)</div>
                <div className="text-sm font-bold text-[#84CC16] font-mono">{calculation.proteinFactor} g/kg</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center text-[#84CC16]">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Step 3: AMR */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#84CC16]">الخطوة 3: الاحتياج اليومي للنشاط (AMR)</span>
              <span className="text-sm font-extrabold text-white">{calculation.amrCalories} سعرة</span>
            </div>
            <p className="text-xs text-slate-300">
              AMR = الكتلة الخالية من الدهون × 24 × معامل الجنس ({calculation.genderAdj}) × معامل النشاط ({calculation.actFactor})
            </p>
            <div className="text-[11px] bg-slate-950 p-2.5 rounded-xl font-mono text-slate-300 border border-slate-800">
              {calculation.lbmKg} × 24 × {calculation.genderAdj} × {calculation.actFactor} = {calculation.amrCalories} سعرة حرارية
            </div>
          </div>

          <div className="flex justify-center text-[#84CC16]">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* Step 4: Daily Target Calories */}
          <div className="bg-[#84CC16]/20 rounded-2xl p-4 border border-[#84CC16]/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#84CC16]" />
                <span>هدف السعرات اليومي ({profile.goalMode === 'cutting' ? 'تنشيف' : 'محافظة'})</span>
              </span>
              <span className="text-base font-extrabold text-[#84CC16]">{calculation.targetCalories} سعرة</span>
            </div>
            <p className="text-xs text-slate-200">
              {profile.goalMode === 'cutting'
                ? 'نظام التنشيف بالمظلة: AMR - 500 سعرة حرارية لخسارة الدهون مع الحفاظ على الكتلة العضلية.'
                : 'نظام المحافظة على الوزن: مساوي لاحتياج الطاقة النشطة AMR.'}
            </p>
          </div>

          {/* Step 5: Macros Breakdown */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-[#84CC16] block">الخطوة 5: توزيع الماكروز الأساسية</span>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-[#84CC16] font-bold">البروتين</div>
                <div className="text-sm font-extrabold text-white mt-0.5">{calculation.proteinGrams}g</div>
                <div className="text-[10px] text-slate-400 font-mono">LBM × {calculation.proteinFactor}</div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-cyan-400 font-bold">الكربوهيدرات</div>
                <div className="text-sm font-extrabold text-white mt-0.5">{calculation.carbGrams}g</div>
                <div className="text-[10px] text-slate-400 font-mono">المتبقي ÷ 4</div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-amber-400 font-bold">الدهون</div>
                <div className="text-sm font-extrabold text-white mt-0.5">{calculation.fatGrams}g</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {profile.goalMode === 'cutting' ? '10%' : '30%'} من الهدف
                </div>
              </div>
            </div>
          </div>

          {/* Step 6: Water Calculation */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#84CC16] flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-[#84CC16]" />
                <span>احتياج الماء اليومي والتمرين</span>
              </span>
              <span className="text-sm font-extrabold text-white">
                {(calculation.waterMl / 1000).toFixed(2)} لتر
              </span>
            </div>
            <p className="text-xs text-slate-300">
              الماء اليومي = الوزن ({profile.weightKg} كجم) × 40 مل = {calculation.waterMl} مل.
              إضافة إلى 750 مل / ساعة أثناء التمرين الرياضي.
            </p>
          </div>

          {/* Disclaimer */}
          <div className="pt-2 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>النتائج تقديرية وليست بديلاً عن استشارة أخصائي تغذية أو طبيب.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
