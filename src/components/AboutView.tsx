import React from 'react';
import logo from '../assets/power-meal-logo.png';

export const AboutView: React.FC = () => {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F7F9FC] text-[#111827] font-['Tajawal',sans-serif]"
    >
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-10">
          {/* Header */}
          <div className="text-center mb-10">
           <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl overflow-hidden bg-[#0B132B] border border-[#84CC16]/30 mb-4 shadow-md">
  <img
    src={logo}
    alt="Power Meal"
    className="w-full h-full object-cover"
  />
</div>

            <h1 className="text-3xl sm:text-4xl font-black text-[#0B132B]">
              عن Power Meal
            </h1>

            <p className="text-sm sm:text-base text-slate-500 mt-3 leading-7">
              أدوات بسيطة وذكية تساعدك على فهم تغذيتك وتنظيم وجباتك ومتابعة
              تقدمك.
            </p>
          </div>

          <div className="space-y-8 text-sm leading-8 text-slate-700">
            {/* About */}
            <section>
              <h2 className="text-xl font-black text-[#0B132B] mb-3">
                ما هو Power Meal؟
              </h2>

              <p>
                Power Meal هو موقع وتطبيق مصمم لمساعدة المستخدمين على متابعة
                التغذية اليومية بطريقة بسيطة ومنظمة. يجمع بين قاعدة الأطعمة،
                حساب القيم الغذائية، تخطيط الوجبات، متابعة المياه والنشاط
                الرياضي، وتتبع التقدم الشخصي في مكان واحد.
              </p>
            </section>

            {/* What we offer */}
            <section>
              <h2 className="text-xl font-black text-[#0B132B] mb-4">
                ماذا يقدم Power Meal؟
              </h2>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="text-2xl mb-2">🍎</div>
                  <h3 className="font-black text-[#0B132B] mb-1">
                    قاعدة الأطعمة
                  </h3>
                  <p className="text-xs text-slate-500">
                    الوصول إلى قاعدة أطعمة منظمة مع القيم الغذائية المتاحة.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="text-2xl mb-2">🍽️</div>
                  <h3 className="font-black text-[#0B132B] mb-1">
                    تخطيط الوجبات
                  </h3>
                  <p className="text-xs text-slate-500">
                    تنظيم الوجبات ومتابعة ما تم تناوله خلال اليوم.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="text-2xl mb-2">💧</div>
                  <h3 className="font-black text-[#0B132B] mb-1">
                    متابعة المياه
                  </h3>
                  <p className="text-xs text-slate-500">
                    تسجيل استهلاك المياه ضمن المتابعة اليومية.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="text-2xl mb-2">📈</div>
                  <h3 className="font-black text-[#0B132B] mb-1">
                    متابعة التقدم
                  </h3>
                  <p className="text-xs text-slate-500">
                    متابعة الوزن وبعض بيانات التقدم مع مرور الوقت.
                  </p>
                </div>
              </div>
            </section>

            {/* Custom foods */}
            <section>
              <h2 className="text-xl font-black text-[#0B132B] mb-3">
                أطعمتك الخاصة
              </h2>

              <p>
                يتيح Power Meal للمستخدم إنشاء أطعمة خاصة به وإضافة القيم
                الغذائية المناسبة لها، مع إبقائها منفصلة عن قاعدة الأطعمة
                الرسمية.
              </p>
            </section>

            {/* Philosophy */}
            <section>
              <h2 className="text-xl font-black text-[#0B132B] mb-3">
                هدفنا
              </h2>

              <p>
                نهدف إلى جعل متابعة التغذية أكثر وضوحًا وسهولة، بحيث يستطيع
                المستخدم معرفة ما يتناوله وتنظيم وجباته ومتابعة تقدمه بدون
                تعقيد غير ضروري.
              </p>
            </section>

            {/* Disclaimer */}
            <section>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <h2 className="text-lg font-black text-amber-900 mb-2">
                  تنبيه مهم
                </h2>

                <p className="text-amber-900/80">
                  Power Meal أداة للمساعدة في التتبع والتنظيم والحساب، ولا يُعد
                  بديلًا عن الطبيب أو أخصائي التغذية أو مقدم الرعاية الصحية
                  المؤهل. النتائج والحسابات تعتمد على البيانات التي يدخلها
                  المستخدم.
                </p>
              </div>
            </section>

            {/* Contact */}
            <section>
              <h2 className="text-xl font-black text-[#0B132B] mb-3">
                تواصل معنا
              </h2>

              <p>
                يسعدنا استقبال الاستفسارات والملاحظات والاقتراحات عبر:
              </p>

              <a
                href="mailto:support@powermeal.app"
                className="inline-block mt-2 text-[#16A085] font-black hover:underline"
              >
                support@powermeal.app
              </a>
            </section>
          </div>

          {/* Bottom links */}
          <div className="mt-10 pt-6 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <a
                href="/"
                className="px-4 py-2 rounded-xl bg-[#0B132B] text-white font-bold hover:opacity-90"
              >
                العودة إلى Power Meal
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