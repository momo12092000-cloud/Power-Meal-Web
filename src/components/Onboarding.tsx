import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, PieChart, Utensils, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'احسب احتياجك من السعرات',
      desc: 'احسب احتياجك اليومي بدقة بناءً على وزنك، نسبة الدهون، ومستوى نشاطك الرياضي وفقاً لمنهجية العلوم الرياضية.',
      icon: Calculator,
      badge: 'الخطوة 1 من 4',
      highlights: ['الكتلة الخالية من الدهون (LBM)', 'معدل الأيض النشط (AMR)', 'معامل النشاط والجنس'],
      color: '#16A085',
    },
    {
      title: 'اعرف احتياجك الغذائي',
      desc: 'احصل على التقسيم الدقيق للماكروز اليومية للوصول إلى هدفك سواء التنشيف، المحافظة، أو التضخيم.',
      icon: PieChart,
      badge: 'الخطوة 2 من 4',
      highlights: ['بروتين عالي الجودة للكتلة العضلية', 'كربوهيدرات لإمداد الطاقة', 'دهون صحية للتوازن الهرموني'],
      color: '#22D3EE',
    },
    {
      title: 'وزّع وجباتك بذكاء',
      desc: 'قسّم احتياجك من البروتين والكربوهيدرات والدهون على 5 وجبات يومية تشمل وجبات قبل وبعد التمرين.',
      icon: Utensils,
      badge: 'الخطوة 3 من 4',
      highlights: ['وجبة قبل التمرين', 'وجبة بعد التمرين', '3 وجبات أساسية متوازنة'],
      color: '#F5B942',
    },
    {
      title: 'تابع يومك بسهولة',
      desc: 'سجل أطعمتك من قاعدة البيانات، وتابع السعرات المتبقية والمستنزفة، واستهلاك الماء والنشاط اليومي.',
      icon: CheckCircle,
      badge: 'الخطوة 4 من 4',
      highlights: ['تتبع السعرات المستهلكة والمتبقية', 'قاعدة بيانات أطعمة شاملة', 'تتبع الماء والوزن اليومي'],
      color: '#16A085',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = steps[currentStep];
  const IconComponent = step.icon;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B132B] flex flex-col justify-between p-6 text-white select-none">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs font-semibold px-3 py-1 bg-[#16A085]/20 text-[#22D3EE] rounded-full border border-[#22D3EE]/20">
          {step.badge}
        </span>
        <button
          onClick={onComplete}
          className="text-xs text-slate-400 hover:text-white transition-colors"
        >
          تخطي
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="my-auto max-w-sm mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center text-center"
          >
            {/* Visual Icon Header */}
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6 shadow-xl relative"
              style={{ backgroundColor: `${step.color}20`, border: `1px solid ${step.color}40` }}
            >
              <IconComponent className="w-12 h-12" style={{ color: step.color }} />
            </div>

            <h2 className="text-2xl font-bold text-white mb-3">{step.title}</h2>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">{step.desc}</p>

            {/* Highlights list */}
            <div className="w-full bg-slate-900/60 rounded-2xl p-4 border border-slate-800 text-right space-y-2.5 mb-2">
              {step.highlights.map((highlight, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: step.color }} />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="max-w-sm mx-auto w-full space-y-5">
        {/* Step Indicators */}
        <div className="flex justify-center items-center gap-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentStep ? 'w-8 bg-[#22D3EE]' : 'w-2 bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          {currentStep > 0 && (
            <button
              onClick={handlePrev}
              className="p-3.5 rounded-2xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={handleNext}
            className="flex-1 bg-gradient-to-r from-[#16A085] to-[#22D3EE] hover:opacity-95 text-[#0B132B] font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2"
          >
            <span>{currentStep === steps.length - 1 ? 'ابدأ الآن' : 'التالي'}</span>
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
