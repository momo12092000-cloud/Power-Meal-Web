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
  const { gender, weightKg, bodyFatPercentage, activityId, goalMode } = profile;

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

  // 1. Lean Body Mass (LBM) = Weight - (Weight * (Fat% - ReferenceFat%))
  // Male reference fat = 18%, Female reference fat = 23%
  const baseFatPercentage = gender === 'female' ? 23 : 18;
  const fatDifferencePercent = bodyFatPercentage - baseFatPercentage;
  const lbmKg = Math.max(10, weightKg - (weightKg * (fatDifferencePercent / 100)));

  // 2. AMR = LBM * 24 * GenderAdj * ActFactor
  const amrCalories = Math.round(lbmKg * 24 * genderAdj * actFactor);

  // 3. Daily Target Calories
  let targetCalories = amrCalories;
  if (goalMode === 'cutting') {
    targetCalories = Math.max(1200, amrCalories - 500);
  } else if (goalMode === 'bulking') {
    targetCalories = amrCalories + 300;
  }

  // 4. Protein Calculation = LBM * ProteinFactor
  const proteinGrams = Math.round(lbmKg * proteinFactor);
  const proteinCalories = proteinGrams * 4;

  // 5. Fat Calculation (10% for cutting, 30% for normal/bulking)
  const fatRatio = goalMode === 'cutting' ? 0.10 : 0.30;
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
  const isCutting = goalMode === 'cutting';

  const mealNames = [
    { id: 1, nameAr: 'وجبة قبل التمرين', shortNameAr: 'قبل التمرين' },
    { id: 2, nameAr: 'وجبة بعد التمرين', shortNameAr: 'بعد التمرين' },
    { id: 3, nameAr: 'الوجبة الثالثة', shortNameAr: 'الوجبة 3' },
    { id: 4, nameAr: 'الوجبة الرابعة', shortNameAr: 'الوجبة 4' },
    { id: 5, nameAr: 'الوجبة الخامسة', shortNameAr: 'الوجبة 5' },
  ];

  // Distribution Ratios [Pre, Post, M3, M4, M5]
  const carbRatios = isCutting
    ? [0.35, 0.35, 0.10, 0.10, 0.10]
    : [0.30, 0.20, 0.15, 0.20, 0.15];

  const proteinRatios = isCutting
    ? [0.20, 0.20, 0.20, 0.20, 0.20]
    : [0.20, 0.30, 0.15, 0.20, 0.15];

  const fatRatios = [0.10, 0.10, 0.25, 0.30, 0.25];

  const mealTargets: MealTarget[] = mealNames.map((m, idx) => {
    const pGrams = Math.round(proteinGrams * proteinRatios[idx]);
    const cGrams = Math.round(carbGrams * carbRatios[idx]);
    const fGrams = Math.round(fatGrams * fatRatios[idx]);
    const calTarget = Math.round((pGrams * 4) + (cGrams * 4) + (fGrams * 9));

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
