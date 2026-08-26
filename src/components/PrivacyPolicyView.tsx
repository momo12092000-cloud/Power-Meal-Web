import React from 'react';

export const PrivacyPolicyView: React.FC = () => {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F7F9FC] text-[#111827] font-['Tajawal',sans-serif]"
    >
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B132B]">
              سياسة الخصوصية — Power Meal
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              آخر تحديث: 27 أغسطس 2026
            </p>
          </div>

          <div className="space-y-8 text-sm leading-8 text-slate-700">
            <section>
              <p>
                توضح سياسة الخصوصية هذه كيفية تعامل <strong>Power Meal</strong>{' '}
                مع المعلومات عند استخدام موقع الويب أو تطبيق الهاتف المحمول
                والخدمات المرتبطة به.
              </p>

              <p className="mt-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-900">
                <strong>مهم:</strong> هذه السياسة تصف آليات وخدمات Power Meal
                كما هي مستخدمة أو مخططة حاليًا، وليست استشارة قانونية.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                1. من نحن
              </h2>

              <p>
                Power Meal هو تطبيق وموقع يساعد المستخدمين على متابعة التغذية،
                الأطعمة، الوجبات، المياه، النشاط الرياضي، والتقدم الشخصي.
              </p>

              <p className="mt-3">
                للتواصل معنا:
                <br />
                <strong>support@powermeal.app</strong>
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                2. المعلومات التي قد نعالجها
              </h2>

              <ul className="list-disc pr-6 space-y-2">
                <li>البريد الإلكتروني ومعرّف الحساب عند استخدام الحساب السحابي.</li>
                <li>بيانات الملف الشخصي واللياقة التي يدخلها المستخدم.</li>
                <li>الأطعمة والوجبات وكميات الطعام والسعرات والقيم الغذائية.</li>
                <li>المياه والأنشطة الرياضية وسجل الأوزان والتقدم.</li>
                <li>الأطعمة الخاصة التي ينشئها المستخدم لنفسه.</li>
                <li>
                  معلومات تقنية ضرورية لتشغيل الموقع والخدمات، بحسب الخدمات
                  الخارجية المستخدمة.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                3. كيف نستخدم المعلومات
              </h2>

              <ul className="list-disc pr-6 space-y-2">
                <li>تشغيل ميزات Power Meal وتخصيصها للمستخدم.</li>
                <li>حساب وعرض القيم الغذائية ونتائج التتبع.</li>
                <li>حفظ البيانات وتشغيل المزامنة والنسخ الاحتياطي عند توفرها.</li>
                <li>تحسين الأداء والأمان واكتشاف الأخطاء ومنع إساءة الاستخدام.</li>
                <li>تقديم الدعم والرد على الاستفسارات.</li>
                <li>تشغيل الإعلانات وقياس أدائها عند تفعيل الخدمات الإعلانية.</li>
              </ul>

              <p className="mt-3">
                لا يُقصد من Power Meal تقديم تشخيص طبي أو أن يحل محل الاستشارة
                الطبية المتخصصة.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                4. التخزين المحلي
              </h2>

              <p>
                قد يستخدم Power Meal تقنيات مثل Local Storage وIndexedDB في
                الويب، أو قاعدة بيانات محلية في التطبيق، لتخزين بعض البيانات
                على جهاز المستخدم.
              </p>

              <p className="mt-3">
                يمكن أن تشمل البيانات المحلية الإعدادات، بعض بيانات التتبع،
                المفضلة، والأطعمة الخاصة التي أنشأها المستخدم.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                5. المزامنة السحابية وSupabase
              </h2>

              <p>
                عند استخدام ميزات الحساب والمزامنة السحابية، قد يتم نقل البيانات
                اللازمة إلى البنية السحابية المستخدمة بواسطة Power Meal، بما في
                ذلك Supabase.
              </p>

              <p className="mt-3">
                قد تستخدم Power Meal سياسات Row Level Security (RLS) لتقييد
                الوصول إلى البيانات بحسب المستخدم عند تطبيقها.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                6. الأطعمة الرسمية والأطعمة الخاصة
              </h2>

              <p>
                الأطعمة الرسمية هي الأطعمة المركزية التي يديرها Power Meal وقد
                تُحفظ في قاعدة البيانات الرسمية.
              </p>

              <p className="mt-3">
                الأطعمة الخاصة هي الأطعمة التي ينشئها المستخدم لنفسه. في نسخة
                الويب الحالية، تُحفظ هذه الأطعمة محليًا وألا تُضاف تلقائيًا إلى
                قاعدة الأطعمة الرسمية.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                7. الإعلانات وGoogle AdSense
              </h2>

              <p>
                قد يستخدم Power Meal Google AdSense أو خدمات إعلانية أخرى لعرض
                الإعلانات على الموقع.
              </p>

              <p className="mt-3">
                قد تستخدم خدمات الإعلانات ملفات تعريف الارتباط (Cookies) أو
                تقنيات تخزين أو معرفات مشابهة لعرض الإعلانات وقياس الأداء ومنع
                الاحتيال، بحسب إعدادات الخدمة والخيارات المتاحة للمستخدم.
              </p>

              <p className="mt-3">
                قد تكون الإعلانات مخصصة أو غير مخصصة بحسب إعدادات Google،
                والمنطقة الجغرافية، وخيارات الموافقة، وإعدادات الحساب والمتصفح.
              </p>

              <p className="mt-3">
                إعدادات الإعلانات من Google:
                <br />
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#16A085] underline font-bold"
                >
                  adssettings.google.com
                </a>
              </p>

              <p className="mt-3">
                معلومات Google حول استخدام البيانات في مواقع الشركاء:
                <br />
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#16A085] underline font-bold"
                >
                  Google Partner Sites
                </a>
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                8. الموافقة على الإعلانات والخصوصية
              </h2>

              <p>
                في المناطق التي تتطلب موافقة على استخدام ملفات تعريف الارتباط
                أو تقنيات التخزين أو معالجة البيانات لأغراض الإعلانات، قد يعرض
                Power Meal رسالة موافقة أو يستخدم منصة لإدارة الموافقة (CMP)
                مناسبة.
              </p>

              <p className="mt-3">
                قد تنطبق متطلبات إضافية عند استخدام Google AdSense مع مستخدمين
                في المنطقة الاقتصادية الأوروبية أو المملكة المتحدة أو سويسرا.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                9. الأطراف الثالثة
              </h2>

              <ul className="list-disc pr-6 space-y-2">
                <li>Supabase للمصادقة وقاعدة البيانات والمزامنة السحابية.</li>
                <li>Google AdSense أو خدمات إعلانية أخرى عند تفعيلها.</li>
                <li>مزودو الاستضافة والبنية التحتية والخدمات التقنية.</li>
              </ul>

              <p className="mt-3">
                قد تعالج هذه الجهات معلومات وفق سياساتها وشروطها الخاصة.
              </p>

              <p className="mt-3">
                لا يبيع Power Meal بيانات المستخدم الشخصية كمنتج مستقل.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                10. البيانات الحساسة
              </h2>

              <p>
                قد يتعامل Power Meal مع معلومات متعلقة بالوزن والتغذية واللياقة.
                ننصح المستخدم بعدم إدخال معلومات طبية شديدة الحساسية إذا لم تكن
                مطلوبة لاستخدام الميزة.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                11. الاحتفاظ بالبيانات
              </h2>

              <p>
                قد نحتفظ بالبيانات بالقدر اللازم لتقديم الخدمة والأمان ومنع
                الاحتيال وتنفيذ الميزات التي يطلبها المستخدم أو للامتثال
                للالتزامات القانونية.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                12. حذف الحساب والبيانات
              </h2>

              <p>
                عند توفر ميزة حذف الحساب، يمكن للمستخدم طلب حذف حسابه والبيانات
                المرتبطة به وفق آلية الحذف المتاحة داخل Power Meal.
              </p>

              <p className="mt-3">
                قد يشمل الحذف بيانات الحساب والبيانات السحابية المرتبطة به
                والبيانات المحلية عندما يتم تنفيذ مسح البيانات المحلي.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                13. أمان البيانات
              </h2>

              <p>
                نتخذ إجراءات تقنية وتنظيمية معقولة لحماية البيانات، لكن لا يمكن
                ضمان أمان أي خدمة عبر الإنترنت بنسبة 100%.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                14. حقوق المستخدم
              </h2>

              <p>
                بحسب القوانين المطبقة، قد يتمتع المستخدم بحقوق تتعلق بالوصول إلى
                بياناته أو تصحيحها أو حذفها أو تقييد بعض عمليات معالجتها.
              </p>

              <p className="mt-3">
                للتواصل بشأن الخصوصية:
                <br />
                <strong>support@powermeal.app</strong>
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                15. الأطفال
              </h2>

              <p>
                Power Meal ليس موجّهًا للأطفال دون السن الذي تسمح به القوانين
                المحلية باستخدام الخدمات الرقمية دون موافقة ولي الأمر.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                16. الروابط الخارجية
              </h2>

              <p>
                قد يحتوي الموقع أو التطبيق على روابط إلى مواقع وخدمات خارجية،
                وتخضع هذه الجهات لسياسات الخصوصية الخاصة بها.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                17. التغييرات على سياسة الخصوصية
              </h2>

              <p>
                قد نحدّث هذه السياسة عند إضافة ميزات جديدة أو تغيير طريقة معالجة
                البيانات أو عند الحاجة للامتثال لمتطلبات قانونية أو تقنية.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black text-[#0B132B] mb-3">
                18. التواصل
              </h2>

              <p>
                البريد الإلكتروني:
                <br />
                <strong>support@powermeal.app</strong>
              </p>
            </section>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 text-center">
            <a
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B132B] text-white text-sm font-bold hover:opacity-90"
            >
              العودة إلى Power Meal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};