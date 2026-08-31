import { DEFAULT_SPORTS_ACTIVITIES, ACTIVITIES_DATABASE } from '../data/activityDatabase';
import { CalculationResult, UserProfile, MealTarget, SportsActivity, ActivityItem } from '../types';

/**
 * Power Meal Nutrition Calculator Engine
 * PRESERVED EXACTLY according to the official scientific methodology and Workbook formulas.
 */
export function calculateNutrition(
  profile: UserProfile,
  activitiesList?: SportsActivity[] | ActivityItem[],
  selectedActivityOverride?: SportsActivity | ActivityItem
): CalculationResult {
const {
  gender,
  weightKg,
  bodyFatPercentage,
  activityId,
  goalMode,
  goalAdjustment,
} = profile;
if (
  weightKg === '' ||
  bodyFatPercentage === '' ||
  Number(weightKg) <= 0 ||
  Number(bodyFatPercentage) <= 0
) {
  return {
    lbmKg: 0,
    genderAdj: gender === 'female' ? 0.90 : 1.00,
    actFactor: 0,
    proteinFactor: 0,
    amrCalories: 0,
    targetCalories: 0,
    proteinGrams: 0,
    proteinCalories: 0,
    carbGrams: 0,
    carbCalories: 0,
    fatGrams: 0,
    fatCalories: 0,
    waterMl: 0,
    hydrationExerciseMl: 0,
    mealTargets: [],
  };
}
  // 0. Resolve activity parameters from Dynamic Database / Override / Default Database
  let actFactor = 1.725;
  let proteinFactor = 2.0;

  if (selectedActivityOverride) {
    actFactor = 'activityFactor' in selectedActivityOverride 
      ? Number(selectedActivityOverride.activityFactor) 
      : Number((selectedActivityOverride as any).actFactor);
    proteinFactor = Number(selectedActivityOverride.proteinFactor);
  } else if (activitiesList && activitiesList.length > 0) {
    const found = activitiesList.find((a) => a.id === activityId);
    if (found) {
      actFactor = 'activityFactor' in found 
        ? Number(found.activityFactor) 
        : Number((found as any).actFactor);
      proteinFactor = Number(found.proteinFactor);
    } else {
      const fallback = activitiesList[0];
      actFactor = 'activityFactor' in fallback 
        ? Number(fallback.activityFactor) 
        : Number((fallback as any).actFactor);
      proteinFactor = Number(fallback.proteinFactor);
    }
  } else {
    const found = DEFAULT_SPORTS_ACTIVITIES.find((a) => a.id === activityId) || DEFAULT_SPORTS_ACTIVITIES[0];
    actFactor = Number(found.activityFactor);
    proteinFactor = Number(found.proteinFactor);
  }

   // Gender adjustments
  const genderAdj = gender === 'female' ? 0.90 : 1.00;

  // 1. Resolve the selected activity.
  // "تنشيف" كاسم نشاط مستقل عن "تنشيف" كهدف سعرات.
  const selectedActivity =
    selectedActivityOverride ||
    activitiesList?.find((a) => a.id === activityId) ||
    DEFAULT_SPORTS_ACTIVITIES.find((a) => a.id === activityId) ||
    DEFAULT_SPORTS_ACTIVITIES[0];

  // 2. Special LBM formula ONLY when the selected activity
  // contains the Arabic word "تنشيف".
  const activityNameAr = selectedActivity?.nameAr?.trim() || '';

const isActivityCutting =
  activityNameAr === 'تنشيف' ||
  activityNameAr === 'التنشيف';

  // Male reference fat = 18%
// Female reference fat = 23%
const baseFatPercentage = gender === 'female' ? 23 : 18;

// NEW RULE:
// Male with body fat <= 18%  -> LBM = body weight
// Female with body fat <= 23% -> LBM = body weight
const isAtOrBelowReferenceFat =
  (gender === 'male' && bodyFatPercentage <= 18) ||
  (gender === 'female' && bodyFatPercentage <= 23);

const lbmKg = isAtOrBelowReferenceFat
  ? weightKg
  : isActivityCutting
    ? Math.max(
        10,
        weightKg - (weightKg * (bodyFatPercentage / 100))
      )
    : Math.max(
        10,
        weightKg -
          (weightKg * ((bodyFatPercentage - baseFatPercentage) / 100))
      );

  // 3. AMR = LBM × 24 × GenderAdj × ActivityFactor
  const amrCalories = Math.round(
    lbmKg * 24 * genderAdj * actFactor
  );

 // 3. Daily Target Calories
// Cutting: AMR - 500 or AMR - 1000
// Normal: AMR
// Bulking: AMR + 500 or AMR + 1000
const adjustment =
  goalMode === 'normal'
    ? 0
    : goalAdjustment ?? (goalMode === 'deficit' ? -500 : 500);

const targetCalories = Math.max(1200, amrCalories + adjustment);

  // 4. Protein Calculation = LBM * ProteinFactor
  const proteinGrams = Math.round(lbmKg * proteinFactor);
  const proteinCalories = proteinGrams * 4;

  // 5. Fat Calculation (10% for cutting, 30% for normal/bulking)
  const fatRatio = isActivityCutting ? 0.10 : 0.30;
  const fatCalories = Math.round(targetCalories * fatRatio);
  const fatGrams = Math.round(fatCalories / 9);

  // 6. Carbohydrates Calculation = Remaining Calories / 4
  const remainingCalories = Math.max(0, targetCalories - proteinCalories - fatCalories);
  const carbCalories = remainingCalories;
  const carbGrams = Math.round(carbCalories / 4);

  // 7. Water Target = Weight * 40 ml
  const waterMl = Math.round(weightKg * 40);
  const hydrationExerciseMl = 750;

// 8. 5-Meal Macronutrient Distribution
// IMPORTANT:
// Meal distribution depends ONLY on the selected activity.
// The "deficit" goal must NEVER trigger the special cutting distribution.

const mealNames = [
  { id: 1, nameAr: 'وجبة قبل التمرين', shortNameAr: 'قبل التمرين' },
  { id: 2, nameAr: 'وجبة بعد التمرين', shortNameAr: 'بعد التمرين' },
  { id: 3, nameAr: 'الوجبة الثالثة', shortNameAr: 'الوجبة 3' },
  { id: 4, nameAr: 'الوجبة الرابعة', shortNameAr: 'الوجبة 4' },
  { id: 5, nameAr: 'الوجبة الخامسة', shortNameAr: 'الوجبة 5' },
];

// Special meal distribution ONLY when the selected ACTIVITY is "التنشيف"
const useCuttingMealDistribution = isActivityCutting;

// Normal distribution:
// deficit + normal + bulking = all use this distribution
const carbRatios = useCuttingMealDistribution
  ? [0.35, 0.35, 0.10, 0.10, 0.10]
  : [0.30, 0.20, 0.15, 0.20, 0.15];

const proteinRatios = useCuttingMealDistribution
  ? [0.20, 0.20, 0.20, 0.20, 0.20]
  : [0.20, 0.30, 0.15, 0.20, 0.15];

const fatRatios = [0.10, 0.10, 0.25, 0.30, 0.25];

const mealTargets: MealTarget[] = mealNames.map((m, idx) => {
  const pGrams = Math.round(proteinGrams * proteinRatios[idx]);
  const cGrams = Math.round(carbGrams * carbRatios[idx]);
  const fGrams = Math.round(fatGrams * fatRatios[idx]);

  const calTarget = Math.round(
    (pGrams * 4) +
    (cGrams * 4) +
    (fGrams * 9)
  );

  return {
    id: m.id,
    nameAr: m.nameAr,
    shortNameAr: m.shortNameAr,
    calorieTarget: calTarget,
    proteinTarget: pGrams,
    carbTarget: cGrams,
    fatTarget: fGrams,
  };
});

  return {
    lbmKg: Number(lbmKg.toFixed(1)),
    genderAdj,
    actFactor,
    proteinFactor,
    amrCalories,
    targetCalories,
    proteinGrams,
    proteinCalories,
    carbGrams,
    carbCalories,
    fatGrams,
    fatCalories,
    waterMl,
    hydrationExerciseMl,
    mealTargets,
  };
}
