import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { PowerMealLogo } from './PowerMealLogo';

interface SplashProps {
  onFinish: () => void;
}

export const Splash: React.FC<SplashProps> = ({ onFinish }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#0B132B] flex flex-col items-center justify-between p-8 text-white select-none">
      <div className="w-full flex justify-end">
        <div className="flex items-center gap-1.5 text-xs text-[#84CC16] bg-[#84CC16]/10 px-3 py-1 rounded-full border border-[#84CC16]/20 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>تغذية رياضية دقيقة</span>
        </div>
      </div>

      {/* Main Branding */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="flex flex-col items-center text-center my-auto"
      >
        <PowerMealLogo variant="full" size={120} className="mb-6" />

        <p className="text-slate-300 font-medium text-sm mb-4">احسب، خطط، وتابع تقدمك الرياضي</p>

        <p className="text-slate-400 text-xs max-w-xs leading-relaxed">
          الحاسبة الرياضية الاحترافية للرياضيين بناءً على كتلة الجسم الخالية من الدهون وتوزيع الوجبات والماكروز
        </p>
      </motion.div>

      {/* Action Button */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="w-full max-w-xs"
      >
        <button
          onClick={onFinish}
          className="w-full bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-extrabold text-lg py-3.5 px-6 rounded-2xl shadow-xl shadow-[#84CC16]/25 transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <span>ابدأ الآن</span>
        </button>
      </motion.div>
    </div>
  );
};
