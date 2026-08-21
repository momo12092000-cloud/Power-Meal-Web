import React from 'react';
import { UserProfile, CalculationResult } from '../types';
import { Calculator, User } from 'lucide-react';
import { PowerMealLogo } from './PowerMealLogo';

interface HeaderProps {
  profile: UserProfile;
  calculation: CalculationResult;
  onOpenDetails: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  calculation,
  onOpenDetails,
  onOpenProfile,
}) => {
  const todayFormatted = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <header className="bg-[#0B132B] text-white px-4 pt-3.5 pb-4 rounded-b-2xl shadow-md border-b border-[#84CC16]/20 sticky top-0 z-30">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* App Logo & Title */}
        <div className="flex items-center gap-2.5">
          <PowerMealLogo variant="header" />
          <div className="hidden xs:block border-r border-slate-700 pr-2.5 mr-1">
            <span className="text-[10px] bg-[#84CC16]/20 text-[#84CC16] px-2 py-0.5 rounded-full font-bold border border-[#84CC16]/30">
              {profile.goalMode === 'cutting' ? 'تنشيف' : profile.goalMode === 'bulking' ? 'تضخيم' : 'محافظة'}
            </span>
            <p className="text-[10px] text-slate-300 capitalize mt-0.5">{todayFormatted}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenDetails}
            className="flex items-center gap-1.5 bg-[#84CC16]/15 hover:bg-[#84CC16]/25 text-[#84CC16] text-xs font-bold px-2.5 py-1.5 rounded-xl border border-[#84CC16]/30 transition-all active:scale-95"
            title="تفاصيل الحساب"
          >
            <Calculator className="w-4 h-4" />
            <span className="hidden sm:inline">تفاصيل الحساب</span>
          </button>

          <button
            onClick={onOpenProfile}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 border border-slate-700 transition-all active:scale-95"
            title="حسابي"
          >
            <User className="w-5 h-5 text-[#84CC16]" />
          </button>
        </div>
      </div>
    </header>
  );
};
