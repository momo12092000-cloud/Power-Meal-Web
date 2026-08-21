-- ==============================================================================
-- POWER MEAL ANDROID — CANONICAL PRODUCTION SUPABASE SCHEMA & SECURITY POLICIES
-- ==============================================================================
-- File: /supabase-schema.sql
-- Status: CANONICAL PRODUCTION SCHEMA (Apply this file to your Supabase project)
--
-- Security Model:
--  1. Server-Enforced Administration: Admin privileges are granted via Supabase
--     JWT app_metadata ('role': 'admin' OR 'is_admin': true) OR via public.admin_users.
--  2. User Isolation: Profiles, Meals, Meal Items, Weight History, and Favorites
--     are strictly isolated per user (auth.uid() = user_id) via Row Level Security (RLS).
--  3. Data Integrity: Custom foods created by users cannot set 'is_official = true'.
--     Only real administrators can modify official foods and sports activities.
--  4. Cascading Deletion: Deleting a user in auth.users cascades to all user-owned data.
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. ADMIN USERS TABLE & SECURITY FUNCTION
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Admins and service_role can view the admin registry
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users
    FOR SELECT
    USING (
        auth.uid() = user_id 
        OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        OR (auth.jwt() -> 'app_metadata' ->> 'is_admin')::boolean = true
    );

-- Canonical Server-Side Helper Function to Check Admin Privileges
CREATE OR REPLACE FUNCTION public.is_admin(user_uid UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT (
        COALESCE((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin'
        OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'is_admin')::boolean, false) = true
        OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = user_uid)
    );
$$;

-- ------------------------------------------------------------------------------
-- 3. PROFILES TABLE (USER ISOLATED - NO CLIENT-MUTABLE ADMIN COLUMN)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'male', 'female')),
    weight_kg NUMERIC(6,2) NOT NULL CHECK (weight_kg > 0 AND weight_kg <= 400),
    body_fat_percentage NUMERIC(5,2) NOT NULL CHECK (body_fat_percentage >= 2 AND body_fat_percentage <= 70),
    activity_id TEXT NOT NULL,
    goal_mode TEXT NOT NULL CHECK (goal_mode IN ('CUTTING', 'NORMAL', 'BULKING', 'cutting', 'normal', 'bulking')),
    is_onboarded BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile or admin read all"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile or admin delete"
    ON public.profiles FOR DELETE
    USING (auth.uid() = user_id OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. SPORTS ACTIVITIES TABLE (SYSTEM CONTROLLED)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sports_activities (
    id TEXT PRIMARY KEY,
    name_ar TEXT NOT NULL,
    activity_factor NUMERIC(6,3) NOT NULL,
    protein_factor NUMERIC(5,2) NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    sort_order INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.sports_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active sports activities"
    ON public.sports_activities FOR SELECT
    USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins insert sports activities"
    ON public.sports_activities FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Admins update sports activities"
    ON public.sports_activities FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Admins delete sports activities"
    ON public.sports_activities FOR DELETE
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. CENTRAL FOODS DATABASE (OFFICIAL SYSTEM FOODS & USER CUSTOM FOODS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.foods (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name_ar TEXT NOT NULL,
    name_en TEXT DEFAULT '',
    category TEXT NOT NULL DEFAULT 'other',
    description TEXT DEFAULT '',
    reference_amount_grams NUMERIC(7,2) NOT NULL DEFAULT 100.0,
    serving_unit TEXT NOT NULL DEFAULT 'جرام',
    calories_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    protein_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    carb_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    fat_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    fiber_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    sugar_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    sodium_per_gram NUMERIC(7,4) NOT NULL DEFAULT 0.0,
    is_official BOOLEAN DEFAULT false NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    is_verified BOOLEAN DEFAULT true NOT NULL,
    created_by TEXT NOT NULL DEFAULT 'system_admin',
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;

-- 1. Read: Public read active official foods OR users read their own custom foods OR Admins read all
CREATE POLICY "Foods select policy"
    ON public.foods FOR SELECT
    USING (
        (is_official = true AND is_active = true)
        OR (auth.uid() IS NOT NULL AND created_by = auth.uid()::text)
        OR public.is_admin()
    );

-- 2. Insert: Normal users can ONLY insert custom foods (is_official = FALSE AND created_by = auth.uid())
-- Admins can insert official foods (is_official = TRUE)
CREATE POLICY "Foods insert policy"
    ON public.foods FOR INSERT
    WITH CHECK (
        (auth.uid() IS NOT NULL AND created_by = auth.uid()::text AND is_official = false)
        OR public.is_admin()
    );

-- 3. Update: Users update ONLY own custom foods. Admins update official or all foods.
CREATE POLICY "Foods update policy"
    ON public.foods FOR UPDATE
    USING (
        (auth.uid() IS NOT NULL AND created_by = auth.uid()::text AND is_official = false)
        OR public.is_admin()
    )
    WITH CHECK (
        (auth.uid() IS NOT NULL AND created_by = auth.uid()::text AND is_official = false)
        OR public.is_admin()
    );

-- 4. Delete: Users delete ONLY own custom foods. Admins can delete official foods.
CREATE POLICY "Foods delete policy"
    ON public.foods FOR DELETE
    USING (
        (auth.uid() IS NOT NULL AND created_by = auth.uid()::text AND is_official = false)
        OR public.is_admin()
    );

-- ------------------------------------------------------------------------------
-- 6. MEALS & MEAL ITEMS (USER ISOLATED)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.meals (
    id TEXT PRIMARY KEY, -- Formatted: "${user_id}_${date}_${meal_id}"
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    meal_id INT NOT NULL CHECK (meal_id BETWEEN 1 AND 5),
    meal_name_ar TEXT NOT NULL,
    target_calories INT DEFAULT 0,
    actual_calories INT DEFAULT 0,
    protein NUMERIC(7,2) DEFAULT 0.0,
    carbs NUMERIC(7,2) DEFAULT 0.0,
    fat NUMERIC(7,2) DEFAULT 0.0,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL,
    CONSTRAINT unique_user_date_meal UNIQUE (user_id, date, meal_id)
);

ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own meals"
    ON public.meals FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.meal_items (
    id TEXT PRIMARY KEY,
    meal_entity_id TEXT NOT NULL REFERENCES public.meals(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    food_id TEXT NOT NULL,
    food_name_ar TEXT NOT NULL,
    quantity_grams NUMERIC(7,2) NOT NULL CHECK (quantity_grams > 0),
    calculated_protein NUMERIC(7,2) NOT NULL DEFAULT 0.0,
    calculated_carbs NUMERIC(7,2) NOT NULL DEFAULT 0.0,
    calculated_fat NUMERIC(7,2) NOT NULL DEFAULT 0.0,
    calculated_calories NUMERIC(7,2) NOT NULL DEFAULT 0.0,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.meal_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own meal items"
    ON public.meal_items FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 7. WEIGHT HISTORY (USER ISOLATED)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.weight_history (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight_kg NUMERIC(6,2) NOT NULL CHECK (weight_kg > 0),
    body_fat_percentage NUMERIC(5,2),
    note TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.weight_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own weight history"
    ON public.weight_history FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 8. FAVORITES TABLE (USER ISOLATED)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favorites (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    food_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now()) NOT NULL,
    PRIMARY KEY (user_id, food_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own favorites"
    ON public.favorites FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 9. PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_foods_official_active ON public.foods(is_official, is_active);
CREATE INDEX IF NOT EXISTS idx_foods_created_by ON public.foods(created_by);
CREATE INDEX IF NOT EXISTS idx_meals_user_date ON public.meals(user_id, date);
CREATE INDEX IF NOT EXISTS idx_meal_items_meal ON public.meal_items(meal_entity_id);
CREATE INDEX IF NOT EXISTS idx_meal_items_user ON public.meal_items(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_user_date ON public.weight_history(user_id, date DESC);

-- ------------------------------------------------------------------------------
-- 10. SEED OFFICIAL SPORTS ACTIVITIES
-- ------------------------------------------------------------------------------
INSERT INTO public.sports_activities (id, name_ar, activity_factor, protein_factor, is_active, sort_order) VALUES
('sedentary', 'خامل (بدون تمارين / عمل مكتبي)', 1.200, 1.60, true, 1),
('light', 'نشاط خفيف (تمارين 1-3 أيام أسبوعياً)', 1.375, 1.80, true, 2),
('moderate', 'نشاط متوسط (تمارين 3-5 أيام أسبوعياً)', 1.550, 2.00, true, 3),
('high', 'نشاط عالي (تمارين 6-7 أيام أسبوعياً)', 1.725, 2.20, true, 4),
('athlete', 'نشاط فائق (رياضي محترف / تدريب شاق)', 1.900, 2.40, true, 5)
ON CONFLICT (id) DO UPDATE SET 
    name_ar = EXCLUDED.name_ar,
    activity_factor = EXCLUDED.activity_factor,
    protein_factor = EXCLUDED.protein_factor,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

-- ------------------------------------------------------------------------------
-- 11. SEED OFFICIAL FOODS (100g Reference Serving)
-- ------------------------------------------------------------------------------
INSERT INTO public.foods (id, name_ar, name_en, category, description, reference_amount_grams, serving_unit, calories_per_gram, protein_per_gram, carb_per_gram, fat_per_gram, fiber_per_gram, sugar_per_gram, sodium_per_gram, is_official, is_active, is_verified, created_by) VALUES
('food_official_01', 'صدر دجاج مشوي بدون جلد', 'Grilled Chicken Breast', 'protein', 'مصدر بروتين عالي ونقي جداً', 100.0, 'جرام', 1.6500, 0.3100, 0.0000, 0.0360, 0.0000, 0.0000, 0.7400, true, true, true, 'system_admin'),
('food_official_02', 'لحم بقر مفروم صافي (90/10)', 'Lean Ground Beef', 'protein', 'لحم بقري صافي قليل الدهن غني بالزنك والحديد', 100.0, 'جرام', 2.1500, 0.2600, 0.0000, 0.1000, 0.0000, 0.0000, 0.6800, true, true, true, 'system_admin'),
('food_official_03', 'سمك فيليه أبيض مشوي', 'Grilled White Fish Fillet', 'protein', 'بروتين بحري خفيف وسريع الامتصاص', 100.0, 'جرام', 1.0500, 0.2300, 0.0000, 0.0120, 0.0000, 0.0000, 0.8500, true, true, true, 'system_admin'),
('food_official_04', 'سمك سلمون مشوي', 'Grilled Salmon', 'protein', 'غني بالأوميغا 3 والدهون الصحية والبروتين', 100.0, 'جرام', 2.0600, 0.2200, 0.0000, 0.1200, 0.0000, 0.0000, 0.6000, true, true, true, 'system_admin'),
('food_official_05', 'تونة بالماء مصفاة', 'Canned Tuna in Water', 'protein', 'تونة معلبة بالماء خالية من الزيوت المضافة', 100.0, 'جرام', 1.1600, 0.2600, 0.0000, 0.0100, 0.0000, 0.0000, 3.3000, true, true, true, 'system_admin'),
('food_official_06', 'بيض مسلوق كامل (حبة متوسطة)', 'Whole Boiled Egg', 'protein', 'بيضة كاملة تحتوي على كافة الأحماض الأمينية', 50.0, 'حبة', 1.5500, 0.1300, 0.0110, 0.1000, 0.0000, 0.0110, 1.2400, true, true, true, 'system_admin'),
('food_official_07', 'بياض بيض مسلوق', 'Egg White', 'protein', 'بروتين ألبومين صافي خالي تماماً من الدهون', 100.0, 'جرام', 0.5200, 0.1100, 0.0070, 0.0020, 0.0000, 0.0070, 1.6600, true, true, true, 'system_admin'),
('food_official_08', 'جبن قريش خالي الدسم', 'Fat-Free Cottage Cheese', 'protein', 'مصدر كازين بطيء الامتصاص ممتاز قبل النوم', 100.0, 'جرام', 0.7200, 0.1240, 0.0270, 0.0010, 0.0000, 0.0270, 4.0600, true, true, true, 'system_admin'),
('food_official_09', 'زبادي يوناني خالي الدسم', 'Non-Fat Greek Yogurt', 'protein', 'زبادي يوناني طبيعي مصفى غني بالبروتين والبروبيوتيك', 100.0, 'جرام', 0.5900, 0.1000, 0.0360, 0.0040, 0.0000, 0.0320, 0.3600, true, true, true, 'system_admin'),
('food_official_10', 'مسحوق واي بروتين (سكوب)', 'Whey Protein Powder', 'supplements', 'مكمل مصل اللبن سريع الامتصاص بعد التمرين', 30.0, 'سكوب', 4.0000, 0.8000, 0.0800, 0.0500, 0.0160, 0.0330, 4.6000, true, true, true, 'system_admin'),
('food_official_11', 'أرز أبيض مطبوخ', 'Cooked White Rice', 'carbs', 'كربوهيدرات نقية سهلة الهضم للطاقة والتدريب', 100.0, 'جرام', 1.3000, 0.0270, 0.2820, 0.0030, 0.0040, 0.0010, 0.0100, true, true, true, 'system_admin'),
('food_official_12', 'أرز بني مطبوخ', 'Cooked Brown Rice', 'carbs', 'كربوهيدرات معقدة ذات مؤشر جلايسيمي منخفض مع الألياف', 100.0, 'جرام', 1.1100, 0.0260, 0.2300, 0.0090, 0.0180, 0.0040, 0.0200, true, true, true, 'system_admin'),
('food_official_13', 'شوفان كامل جاف', 'Raw Whole Rolled Oats', 'grains', 'غني بالبيتاجلوكان والألياف المعقدة للطاقة الصباحية', 100.0, 'جرام', 3.8900, 0.1690, 0.6630, 0.0690, 0.1060, 0.0100, 0.0200, true, true, true, 'system_admin'),
('food_official_14', 'بطاطس مسلوقة', 'Boiled Potato', 'carbs', 'أعلى الأطعمة إشباعاً مع مؤشر شبع استثنائي', 100.0, 'جرام', 0.8700, 0.0190, 0.2010, 0.0010, 0.0180, 0.0080, 0.0600, true, true, true, 'system_admin'),
('food_official_15', 'بطاطا حلوة مشوية', 'Baked Sweet Potato', 'carbs', 'غنية بفيتامين أ والكربوهيدرات المعقدة طويلة المدى', 100.0, 'جرام', 0.9000, 0.0200, 0.2070, 0.0015, 0.0330, 0.0420, 0.3600, true, true, true, 'system_admin'),
('food_official_16', 'زيت زيتون بكر ممتاز', 'Extra Virgin Olive Oil', 'fat', 'دهون أحادية غير مشبعة مع مضادات أكسدة قوية', 10.0, 'ملعقة', 8.8400, 0.0000, 0.0000, 1.0000, 0.0000, 0.0000, 0.0000, true, true, true, 'system_admin'),
('food_official_17', 'زبدة الفول السوداني الطبيعية', 'Natural Peanut Butter', 'fat', 'فول سوداني طبيعي 100% بدون سكر أو زيوت مهدرجة', 100.0, 'جرام', 5.8800, 0.2500, 0.2000, 0.5000, 0.0600, 0.0300, 0.1000, true, true, true, 'system_admin'),
('food_official_18', 'لوز نيء غير مملح', 'Raw Unsalted Almonds', 'nuts', 'غني بالمغنيسيوم وفيتامين E والدهون الصحية', 100.0, 'جرام', 5.7900, 0.2100, 0.2200, 0.4900, 0.1250, 0.0430, 0.0100, true, true, true, 'system_admin'),
('food_official_19', 'أفوكادو طازج', 'Fresh Avocado', 'fat', 'دهون صحية طبيعية غنية بالبوتاسيوم والألياف', 100.0, 'جرام', 1.6000, 0.0200, 0.0850, 0.1470, 0.0670, 0.0070, 0.0700, true, true, true, 'system_admin')
ON CONFLICT (id) DO UPDATE SET
    name_ar = EXCLUDED.name_ar,
    name_en = EXCLUDED.name_en,
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    reference_amount_grams = EXCLUDED.reference_amount_grams,
    serving_unit = EXCLUDED.serving_unit,
    calories_per_gram = EXCLUDED.calories_per_gram,
    protein_per_gram = EXCLUDED.protein_per_gram,
    carb_per_gram = EXCLUDED.carb_per_gram,
    fat_per_gram = EXCLUDED.fat_per_gram,
    fiber_per_gram = EXCLUDED.fiber_per_gram,
    sugar_per_gram = EXCLUDED.sugar_per_gram,
    sodium_per_gram = EXCLUDED.sodium_per_gram,
    is_official = EXCLUDED.is_official,
    is_active = EXCLUDED.is_active,
    is_verified = EXCLUDED.is_verified,
    created_by = EXCLUDED.created_by;
