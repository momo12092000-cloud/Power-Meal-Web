import React from 'react';
import logoImage from '../assets/images/power_meal_logo_1786745157874.jpg';

interface PowerMealLogoProps {
  variant?: 'full' | 'icon' | 'header' | 'badge';
  size?: number;
  className?: string;
}

export const PowerMealLogo: React.FC<PowerMealLogoProps> = ({
  variant = 'full',
  size = 120,
  className = '',
}) => {
  const LogoGraphic = (
    <img
      src={logoImage}
      alt="Power Meal Logo"
      className="w-full h-full object-contain rounded-full select-none"
      referrerPolicy="no-referrer"
    />
  );

  if (variant === 'icon') {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
        {LogoGraphic}
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="w-10 h-10 rounded-xl bg-black border border-[#84CC16]/40 p-0.5 overflow-hidden flex items-center justify-center shadow-lg shadow-[#84CC16]/10">
          {LogoGraphic}
        </div>
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 leading-none" dir="ltr">
            <span className="text-base font-black tracking-wider text-white font-sans">POWER</span>
            <span className="text-base font-black tracking-wider text-[#84CC16] font-sans">MEAL</span>
          </div>
          <span className="text-[9px] text-[#84CC16] font-serif tracking-normal mt-0.5" dir="ltr">
            Fuel Your Performance
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div className={`relative flex flex-col items-center justify-center bg-black rounded-3xl p-6 border-2 border-[#84CC16]/40 shadow-2xl ${className}`} style={{ width: size * 1.6, height: size * 1.8 }}>
        <div style={{ width: size, height: size }} className="mb-2 overflow-hidden rounded-full">
          {LogoGraphic}
        </div>
        <div className="flex items-center justify-center gap-2 text-xl font-black tracking-wider" dir="ltr">
          <span className="text-white font-sans">POWER</span>
          <span className="text-[#84CC16] font-sans">MEAL</span>
        </div>
        <span className="text-[11px] text-[#84CC16] font-serif tracking-normal mt-1" dir="ltr">
          Fuel Your Performance
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div
        className="rounded-full bg-black border-2 border-[#84CC16]/50 p-1 overflow-hidden shadow-2xl shadow-[#84CC16]/20 flex items-center justify-center mb-4"
        style={{ width: size, height: size }}
      >
        {LogoGraphic}
      </div>
      <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-black tracking-wider" dir="ltr">
        <span className="text-white font-sans">POWER</span>
        <span className="text-[#84CC16] font-sans">MEAL</span>
      </div>
      <span className="text-xs sm:text-sm text-[#84CC16] font-serif tracking-normal mt-1.5" dir="ltr">
        Fuel Your Performance
      </span>
    </div>
  );
};

