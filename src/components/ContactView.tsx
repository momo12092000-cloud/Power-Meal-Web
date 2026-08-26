import React from 'react';
import { Mail, MessageCircle, ArrowRight } from 'lucide-react';

export const ContactView: React.FC = () => {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F7F9FC] text-[#111827] font-['Tajawal',sans-serif]"
    >
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#84CC16]/15 border border-[#84CC16]/30 mb-4">
              <MessageCircle className="w-8 h-8 text-[#16A085]" />
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-[#0B132B]">
              تواصل معنا
            </h1>

            <p className="text-sm sm:text-base text-slate-500 mt-3 leading-7">
              عندك سؤال أو ملاحظة أو اقتراح؟ يسعدنا التواصل معك.
            </p>
          </div>

          {/* Contact Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 shrink-0 rounded-2xl bg-[#0B132B] flex items-center justify-center">
                <Mail className="w-6 h-6 text-[#84CC16]" />
              </div>

              <div>
                <h2 className="text-lg font-black text-[#0B132B]">
                  البريد الإلكتروني
                </h2>

                <p className="text-sm text-slate-500 mt-1 leading-6">
                  يمكنك مراسلتنا مباشرة عبر البريد التالي، وسنحاول الرد في أقرب
                  وقت ممكن.
                </p>

                <a
                  href="mailto:support@powermeal.app"
                  className="inline-flex items-center gap-2 mt-4 text-[#16A085] font-black hover:underline"
                >
                  <span>support@powermeal.app</span>
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </a>
              </div>
            </div>
          </div>

          {/* Topics */}
          <div className="mt-8">
            <h2 className="text-xl font-black text-[#0B132B] mb-4">
              يمكننا مساعدتك في
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-black text-[#0B132B]">
                  الدعم الفني
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-6">
                  مشاكل الاستخدام أو الأخطاء أو أي مشكلة تواجهك داخل Power Meal.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-black text-[#0B132B]">
                  الاقتراحات
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-6">
                  نرحب بأفكارك واقتراحاتك لتحسين الموقع والتطبيق.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-black text-[#0B132B]">
                  الخصوصية والبيانات
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-6">
                  للاستفسارات المتعلقة بالبيانات أو طلبات الخصوصية أو حذف الحساب.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-black text-[#0B132B]">
                  الشراكات والتعاون
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-6">
                  للتواصل بشأن فرص التعاون أو الشراكات مع Power Meal.
                </p>
              </div>
            </div>
          </div>

          {/* Important Note */}
          <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <h2 className="text-base font-black text-amber-900 mb-2">
              ملاحظة
            </h2>

            <p className="text-sm leading-7 text-amber-900/80">
              Power Meal أداة للمساعدة في التتبع والتنظيم والحساب، ولا يُعد
              بديلًا عن الطبيب أو أخصائي التغذية أو مقدم الرعاية الصحية المؤهل.
            </p>
          </div>

          {/* Links */}
          <div className="mt-10 pt-6 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <a
                href="/"
                className="px-4 py-2 rounded-xl bg-[#0B132B] text-white font-bold hover:opacity-90"
              >
                العودة إلى Power Meal
              </a>

              <a
                href="/about"
                className="px-4 py-2 rounded-xl bg-slate-100 text-[#16A085] font-bold hover:bg-slate-200"
              >
                عن Power Meal
              </a>

              <a
                href="/privacy-policy"
                className="px-4 py-2 rounded-xl bg-slate-100 text-[#16A085] font-bold hover:bg-slate-200"
              >
                سياسة الخصوصية
              </a>

              <a
                href="/terms"
                className="px-4 py-2 rounded-xl bg-slate-100 text-[#16A085] font-bold hover:bg-slate-200"
              >
                الشروط والأحكام
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};