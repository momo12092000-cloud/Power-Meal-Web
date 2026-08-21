package com.powermeal.app.data.local

import com.powermeal.app.data.local.entity.FoodEntity
import com.powermeal.app.data.local.entity.SportsActivityEntity

object OfficialSeedData {

    val OFFICIAL_SPORTS_ACTIVITIES = listOf(
        SportsActivityEntity("activity_bodybuilding", "كمال الأجسام", 1.725, 2.0, true, 1),
        SportsActivityEntity("activity_football", "كرة القدم", 1.725, 1.8, true, 2),
        SportsActivityEntity("activity_running", "الجري", 1.550, 1.6, true, 3),
        SportsActivityEntity("activity_swimming", "السباحة", 1.550, 1.8, true, 4),
        SportsActivityEntity("activity_cycling", "ركوب الدراجات", 1.550, 1.6, true, 5),
        SportsActivityEntity("activity_boxing", "الملاكمة", 1.800, 2.0, true, 6),
        SportsActivityEntity("activity_tennis", "التنس", 1.500, 1.6, true, 7),
        SportsActivityEntity("activity_basketball", "كرة السلة", 1.650, 1.8, true, 8),
        SportsActivityEntity("activity_walking", "المشي", 1.380, 1.4, true, 9),
        SportsActivityEntity("activity_resistance", "تمارين المقاومة", 1.550, 1.8, true, 10),
        SportsActivityEntity("activity_crossfit", "كروس فيت", 1.800, 2.0, true, 11),
        SportsActivityEntity("activity_hiit", "تمارين الهيت (HIIT)", 1.725, 1.8, true, 12),
        SportsActivityEntity("activity_padel", "البادل", 1.550, 1.6, true, 13),
        SportsActivityEntity("activity_martial_arts", "الفنون القتالية", 1.725, 1.8, true, 14),
        SportsActivityEntity("activity_calisthenics", "الكاليستنكس", 1.650, 1.8, true, 15)
    )

    val OFFICIAL_FOODS = listOf(
        FoodEntity("f1", "صدر دجاج مشوي بدون جلد", "Grilled Chicken Breast", "protein", "صدر دجاج مشوي عالي البروتين ومنخفض الدهون", 100.0, "جرام", 1.65, 0.31, 0.0, 0.036, 0.0, 0.0, 0.0007, true, true, true, "system_admin"),
        FoodEntity("f2", "لحم بقر مفروم صافي (90/10)", "Lean Ground Beef", "protein", "لحم أحمر صافي غني بالحديد والكرياتين والزنك", 100.0, "جرام", 2.15, 0.26, 0.0, 0.10, 0.0, 0.0, 0.0007, true, true, true, "system_admin"),
        FoodEntity("f3", "سمك فيليه أبيض مشوي", "Grilled White Fish Fillet", "protein", "سمك فيليه خفيف وسريع الهضم", 100.0, "جرام", 1.05, 0.23, 0.0, 0.012, 0.0, 0.0, 0.0008, true, true, true, "system_admin"),
        FoodEntity("f4", "سمك سلمون مشوي", "Grilled Salmon", "protein", "سلمون غني بأحماض أوميجا 3 الصحية", 100.0, "جرام", 2.06, 0.22, 0.0, 0.12, 0.0, 0.0, 0.0006, true, true, true, "system_admin"),
        FoodEntity("f5", "تونة بالماء مصفاة", "Canned Tuna in Water", "protein", "تونة معلبة بالماء بروتين نقي بدون دهون", 100.0, "جرام", 1.16, 0.26, 0.0, 0.01, 0.0, 0.0, 0.0035, true, true, true, "system_admin"),
        FoodEntity("f6", "بياض بيض مطبوخ", "Cooked Egg Whites", "protein", "بياض بيض نقي بدون كوليسترول أو دهون", 100.0, "جرام", 0.52, 0.11, 0.007, 0.002, 0.0, 0.007, 0.0016, true, true, true, "system_admin"),
        FoodEntity("f7", "بيض كامل مسلوق", "Boiled Whole Egg", "protein", "بيضة كاملة تحتوي على بروتين ودهون صحية وكولين", 50.0, "حبة متوسطة", 1.43, 0.126, 0.007, 0.095, 0.0, 0.004, 0.0012, true, true, true, "system_admin"),
        FoodEntity("f8", "جبن قريش قليل الدسم", "Low Fat Cottage Cheese", "protein", "جبن قريش غني ببروتين الكازين بطيء الامتصاص", 100.0, "جرام", 0.85, 0.12, 0.035, 0.02, 0.0, 0.027, 0.004, true, true, true, "system_admin"),
        FoodEntity("f9", "سكوب واي بروتين معزول (Whey Isolate)", "Whey Protein Isolate", "supplements", "مكمل بروتين سريع الامتصاص بعد التمرين", 30.0, "سكوب (30g)", 3.70, 0.88, 0.02, 0.01, 0.0, 0.01, 0.0015, true, true, true, "system_admin"),
        FoodEntity("f10", "زبادي يوناني خالي الدسم", "Non-fat Greek Yogurt", "protein", "زبادي يوناني كثيف بالبروتين والكالسيوم", 100.0, "جرام", 0.59, 0.10, 0.036, 0.004, 0.0, 0.032, 0.0004, true, true, true, "system_admin"),
        FoodEntity("f11", "أرز بسمتي أبيض مطبوخ", "Cooked Basmati Rice", "carbs", "كربوهيدرات نظيفة سهلة الهضم للطاقة", 100.0, "جرام", 1.30, 0.027, 0.28, 0.003, 0.004, 0.0, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f12", "أرز بني مطبوخ", "Cooked Brown Rice", "carbs", "أرز بني غني بالألياف والمعادن", 100.0, "جرام", 1.11, 0.026, 0.23, 0.009, 0.018, 0.004, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f13", "شوفان كامل الحبة (Oats)", "Rolled Oats", "carbs", "شوفان معقد بطيء الهضم وغني بالألياف", 100.0, "جرام", 3.89, 0.169, 0.663, 0.069, 0.106, 0.0, 0.00002, true, true, true, "system_admin"),
        FoodEntity("f14", "بطاطس مسلوقة", "Boiled Potato", "carbs", "بطاطس طبيعية عالية الشبع والبوتاسيوم", 100.0, "جرام", 0.77, 0.02, 0.17, 0.001, 0.022, 0.008, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f15", "بطاطا حلوة مشوية", "Baked Sweet Potato", "carbs", "بطاطا حلوة غنية بفيتامين A والكارب المعقد", 100.0, "جرام", 0.90, 0.016, 0.21, 0.001, 0.03, 0.042, 0.0004, true, true, true, "system_admin"),
        FoodEntity("f16", "خبز بلدي مصري", "Baladi Bread", "carbs", "خبز ردة غني بالألياف", 100.0, "رغيف (100g)", 2.55, 0.09, 0.52, 0.012, 0.045, 0.02, 0.0045, true, true, true, "system_admin"),
        FoodEntity("f17", "معكرونة مسلوقة", "Boiled Pasta", "carbs", "مكرونة مسلوقة وجبة كارب كلاسيكية", 100.0, "جرام", 1.31, 0.05, 0.25, 0.009, 0.015, 0.006, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f18", "زيت زيتون بكر ممتاز", "Extra Virgin Olive Oil", "fat", "دهون غير مشبعة صحية للقلب والهرمونات", 10.0, "ملعقة طعام (10g)", 8.84, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, true, true, true, "system_admin"),
        FoodEntity("f19", "زبدة الفول السوداني الطبيعية", "Peanut Butter", "fat", "زبدة فول سوداني نقية 100%", 100.0, "جرام", 5.88, 0.25, 0.20, 0.50, 0.06, 0.09, 0.0002, true, true, true, "system_admin"),
        FoodEntity("f20", "لوز نيئ", "Raw Almonds", "fat", "مكسرات غنية بفيتامين E والماغنيسيوم والدهون المفيدة", 100.0, "جرام", 5.79, 0.21, 0.22, 0.49, 0.125, 0.044, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f21", "أفوكادو طازج", "Fresh Avocado", "fat", "أفوكادو طازج دهون نباتية صحية", 100.0, "جرام", 1.60, 0.02, 0.09, 0.15, 0.07, 0.007, 0.0001, true, true, true, "system_admin"),
        FoodEntity("f22", "خيار طازج", "Fresh Cucumber", "vegetables", "خضار مرطب منخفض السعرات", 100.0, "جرام", 0.15, 0.007, 0.036, 0.001, 0.005, 0.017, 0.00002, true, true, true, "system_admin"),
        FoodEntity("f23", "طماطم طازجة", "Fresh Tomato", "vegetables", "غنية بالليكوبين والفيتامينات", 100.0, "جرام", 0.18, 0.009, 0.039, 0.002, 0.012, 0.026, 0.00005, true, true, true, "system_admin"),
        FoodEntity("f24", "بروكلي مسلوق", "Steamed Broccoli", "vegetables", "خضار صليبي يدعم التوازن الهرموني", 100.0, "جرام", 0.35, 0.024, 0.072, 0.004, 0.033, 0.014, 0.0003, true, true, true, "system_admin"),
        FoodEntity("f25", "موز طازج", "Fresh Banana", "fruits", "فاكهة ممتازة قبل التمرين وسريعة الطاقة", 100.0, "حبة متوسطة", 0.89, 0.011, 0.228, 0.003, 0.026, 0.122, 0.00001, true, true, true, "system_admin"),
        FoodEntity("f26", "تفاح طازج", "Fresh Apple", "fruits", "غني بالألياف ومضادات الأكسدة", 100.0, "حبة متوسطة", 0.52, 0.003, 0.138, 0.002, 0.024, 0.104, 0.00001, true, true, true, "system_admin"),
        FoodEntity("f27", "تمر سكري / مجدول", "Dates", "fruits", "مصدر طاقة سريع وممتاز قبل التمرين", 100.0, "3 حبات (60g)", 2.77, 0.018, 0.75, 0.002, 0.067, 0.66, 0.00001, true, true, true, "system_admin")
    )
}
