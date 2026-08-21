package com.powermeal.app.domain.calculator

import com.powermeal.app.domain.model.*
import kotlin.math.max
import kotlin.math.roundToInt

object NutritionCalculatorEngine {

    val DEFAULT_SPORTS_ACTIVITIES = listOf(
        SportsActivity("bodybuilding_intense", "كمال أجسام متقدم (تدريب شاق + كارديو)", 1.725, 2.2, true, 1),
        SportsActivity("bodybuilding_moderate", "كمال أجسام متوسط (3 - 5 أيام أسبوعياً)", 1.55, 2.0, true, 2),
        SportsActivity("crossfit", "كروس فيت / تدريب وظيفي عالي الكثافة", 1.725, 2.0, true, 3),
        SportsActivity("football", "كرة قدم / رياضات جماعية ومجهود دوري", 1.65, 1.8, true, 4),
        SportsActivity("running", "جري وماراثون وتدريبات تحمل", 1.8, 1.6, true, 5),
        SportsActivity("swimming", "سباحة ورياضات مائية متقدمة", 1.7, 1.7, true, 6),
        SportsActivity("combat_sports", "فنون قتالية وملاكمة ومصارعة", 1.75, 2.0, true, 7),
        SportsActivity("cycling", "دراجات هوائية لمسافات طويلة", 1.7, 1.6, true, 8),
        SportsActivity("fitness_light", "لياقة بدنية عامة وتدريب منزلي خفيف", 1.375, 1.6, true, 9),
        SportsActivity("sedentary", "خامل / قليل الحركة بدون تمارين", 1.2, 1.4, true, 10)
    )

    /**
     * Power Meal Nutrition Calculator Engine
     * PRESERVED EXACTLY according to the official scientific methodology and Workbook formulas.
     */
    fun calculate(
        profile: UserProfile,
        activitiesList: List<SportsActivity> = DEFAULT_SPORTS_ACTIVITIES,
        selectedActivityOverride: SportsActivity? = null
    ): CalculationResult {
        val gender = profile.gender
        val weightKg = profile.weightKg
        val bodyFatPercentage = profile.bodyFatPercentage
        val activityId = profile.activityId
        val goalMode = profile.goalMode

        // 0. Resolve activity parameters
        var actFactor = 1.725
        var proteinFactor = 2.0

        if (selectedActivityOverride != null) {
            actFactor = selectedActivityOverride.activityFactor
            proteinFactor = selectedActivityOverride.proteinFactor
        } else {
            val found = activitiesList.find { it.id == activityId } ?: activitiesList.firstOrNull() ?: DEFAULT_SPORTS_ACTIVITIES[0]
            actFactor = found.activityFactor
            proteinFactor = found.proteinFactor
        }

        // Gender adjustments (Male = 1.00, Female = 0.90)
        val genderAdj = if (gender == Gender.FEMALE) 0.90 else 1.00

        // 1. Lean Body Mass (LBM) = Weight - (Weight * (Fat% - ReferenceFat%))
        // Male reference fat = 18%, Female reference fat = 23%
        val baseFatPercentage = if (gender == Gender.FEMALE) 23.0 else 18.0
        val fatDifferencePercent = bodyFatPercentage - baseFatPercentage
        val rawLbmKg = weightKg - (weightKg * (fatDifferencePercent / 100.0))
        val lbmKg = max(10.0, rawLbmKg)

        // 2. AMR = LBM * 24 * GenderAdj * ActFactor
        val amrCalories = (lbmKg * 24.0 * genderAdj * actFactor).roundToInt()

        // 3. Daily Target Calories
        var targetCalories = amrCalories
        when (goalMode) {
            GoalMode.CUTTING -> targetCalories = max(1200, amrCalories - 500)
            GoalMode.BULKING -> targetCalories = amrCalories + 300
            GoalMode.NORMAL -> targetCalories = amrCalories
        }

        // 4. Protein Calculation = LBM * ProteinFactor
        val proteinGrams = (lbmKg * proteinFactor).roundToInt()
        val proteinCalories = proteinGrams * 4

        // 5. Fat Calculation (10% for cutting, 30% for normal/bulking)
        val fatRatio = if (goalMode == GoalMode.CUTTING) 0.10 else 0.30
        val fatCalories = (targetCalories * fatRatio).roundToInt()
        val fatGrams = (fatCalories / 9.0).roundToInt()

        // 6. Carbohydrates Calculation = Remaining Calories / 4
        val remainingCalories = max(0, targetCalories - proteinCalories - fatCalories)
        val carbCalories = remainingCalories
        val carbGrams = (carbCalories / 4.0).roundToInt()

        // 7. Water Target = Weight * 40 ml
        val waterMl = (weightKg * 40.0).roundToInt()
        val hydrationExerciseMl = 750

        // 8. 5-Meal Macronutrient Distribution
        val isCutting = goalMode == GoalMode.CUTTING

        val mealNames = listOf(
            Triple(1, "وجبة قبل التمرين", "قبل التمرين"),
            Triple(2, "وجبة بعد التمرين", "بعد التمرين"),
            Triple(3, "الوجبة الثالثة", "الوجبة 3"),
            Triple(4, "الوجبة الرابعة", "الوجبة 4"),
            Triple(5, "الوجبة الخامسة", "الوجبة 5")
        )

        // Distribution Ratios [Pre, Post, M3, M4, M5]
        val carbRatios = if (isCutting) {
            doubleArrayOf(0.35, 0.35, 0.10, 0.10, 0.10)
        } else {
            doubleArrayOf(0.30, 0.20, 0.15, 0.20, 0.15)
        }

        val proteinRatios = if (isCutting) {
            doubleArrayOf(0.20, 0.20, 0.20, 0.20, 0.20)
        } else {
            doubleArrayOf(0.20, 0.30, 0.15, 0.20, 0.15)
        }

        val fatRatios = doubleArrayOf(0.10, 0.10, 0.25, 0.30, 0.25)

        val mealTargets = mealNames.mapIndexed { idx, item ->
            val pGrams = (proteinGrams * proteinRatios[idx]).roundToInt()
            val cGrams = (carbGrams * carbRatios[idx]).roundToInt()
            val fGrams = (fatGrams * fatRatios[idx]).roundToInt()
            val calTarget = (pGrams * 4) + (cGrams * 4) + (fGrams * 9)

            MealTarget(
                id = item.first,
                nameAr = item.second,
                shortNameAr = item.third,
                calorieTarget = calTarget,
                proteinTarget = pGrams,
                carbTarget = cGrams,
                fatTarget = fGrams
            )
        }

        return CalculationResult(
            lbmKg = (lbmKg * 10.0).roundToInt() / 10.0,
            genderAdj = genderAdj,
            actFactor = actFactor,
            proteinFactor = proteinFactor,
            amrCalories = amrCalories,
            targetCalories = targetCalories,
            proteinGrams = proteinGrams,
            proteinCalories = proteinCalories,
            carbGrams = carbGrams,
            carbCalories = carbCalories,
            fatGrams = fatGrams,
            fatCalories = fatCalories,
            waterMl = waterMl,
            hydrationExerciseMl = hydrationExerciseMl,
            mealTargets = mealTargets
        )
    }
}
