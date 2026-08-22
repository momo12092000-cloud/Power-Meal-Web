export type Gender = 'male' | 'female';
export type GoalMode = 'deficit' | 'normal' | 'bulking';

export type GoalAdjustment = -1000 | -500 | 0 | 500 | 1000;
export interface UserProfile {
  name: string;
  gender: Gender;
  weightKg: number | '';
  bodyFatPercentage: number | '';
  activityId: string;
  goalMode: GoalMode;
  goalAdjustment: GoalAdjustment;
  isOnboarded: boolean;
}

export interface SportsActivity {
  id: string;
  nameAr: string;
  activityFactor: number;
  proteinFactor: number;
  isActive: boolean;
  sortOrder: number;
  usesFullBodyFatFormula?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityItem {
  id: string;
  nameAr: string;
  nameEn?: string;
  category?: 'daily' | 'sports' | 'heavy';
  actFactor: number;
  proteinFactor: number;
}

export interface ActivityCsvImportResult {
  totalProcessed: number;
  insertedCount: number;
  updatedCount: number;
  skippedDuplicatesCount: number;
  invalidRowsCount: number;
  errors: string[];
  importedActivities: SportsActivity[];
}

export type FoodCategory = 
  | 'all' 
  | 'favorites'
  | 'protein' 
  | 'carbs' 
  | 'fat' 
  | 'vegetables' 
  | 'fruits' 
  | 'dairy'
  | 'nuts'
  | 'seeds'
  | 'beverages'
  | 'grains'
  | 'legumes'
  | 'prepared'
  | 'supplements'
  | 'other';

export interface FoodCategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  icon?: string;
  sortOrder?: number;
}

export interface FoodItem {
  id: string;
  nameAr: string;
  nameEn: string;
  category: FoodCategory | string;
  description?: string;
  referenceAmountGrams: number; // Serving size, default 100
  servingUnit?: string; // Default "جرام" or "g"
  fatPerGram: number;
  proteinPerGram: number;
  carbPerGram: number;
  caloriesPerGram: number;
  fiberPerGram?: number;
  sugarPerGram?: number;
  sodiumPerGram?: number; // mg per gram
  isFavorite?: boolean;
  isOfficial?: boolean; // true = Admin Official Food, false = User Custom Food
  isActive?: boolean;   // true = active in database, false = disabled/archived
  isVerified?: boolean; // verified nutrition data
  createdBy?: string;   // 'admin' or userId
  createdAt?: string;
  updatedAt?: string;
}

export interface DuplicateCheckResult {
  hasDuplicate: boolean;
  exactMatch?: FoodItem;
  similarItems: FoodItem[];
}

export interface CsvImportResult {
  totalProcessed: number;
  insertedCount: number;
  skippedDuplicatesCount: number;
  invalidRowsCount: number;
  errors: string[];
  importedFoods: FoodItem[];
}

export interface MealFoodLog {
  id: string;
  foodId: string;
  foodNameAr: string;
  quantityGrams: number;
  calculatedProtein: number;
  calculatedCarbs: number;
  calculatedFat: number;
  calculatedCalories: number;
}

export interface MealTarget {
  id: number;
  nameAr: string;
  shortNameAr: string;
  calorieTarget: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
}

export interface MealLog {
  mealId: number; // 1 to 5
  foods: MealFoodLog[];
}

export interface CalculationResult {
  lbmKg: number;
  genderAdj: number;
  actFactor: number;
  proteinFactor: number;
  amrCalories: number;
  targetCalories: number;
  proteinGrams: number;
  proteinCalories: number;
  carbGrams: number;
  carbCalories: number;
  fatGrams: number;
  fatCalories: number;
  waterMl: number;
  hydrationExerciseMl: number;
  mealTargets: MealTarget[];
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  note?: string;
}

export interface DailyTracking {
  date: string; // YYYY-MM-DD
  waterConsumedMl: number;
  workoutDurationMinutes: number;
  workoutHydrationConsumedMl: number;
  meals: { [mealId: number]: MealFoodLog[] };
}
