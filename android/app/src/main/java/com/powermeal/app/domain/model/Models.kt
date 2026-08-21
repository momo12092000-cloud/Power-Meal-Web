package com.powermeal.app.domain.model

import kotlinx.serialization.Serializable

@Serializable
enum class Gender {
    MALE, FEMALE
}

@Serializable
enum class GoalMode {
    CUTTING, NORMAL, BULKING
}

@Serializable
data class UserProfile(
    val name: String,
    val gender: Gender,
    val weightKg: Double,
    val bodyFatPercentage: Double,
    val activityId: String,
    val goalMode: GoalMode,
    val isOnboarded: Boolean = true
)

@Serializable
data class SportsActivity(
    val id: String,
    val nameAr: String,
    val activityFactor: Double,
    val proteinFactor: Double,
    val isActive: Boolean = true,
    val sortOrder: Int = 0
)

@Serializable
data class FoodItem(
    val id: String,
    val nameAr: String,
    val nameEn: String = "",
    val category: String = "other",
    val description: String = "",
    val referenceAmountGrams: Double = 100.0,
    val servingUnit: String = "جرام",
    val caloriesPerGram: Double = 0.0,
    val proteinPerGram: Double = 0.0,
    val carbPerGram: Double = 0.0,
    val fatPerGram: Double = 0.0,
    val fiberPerGram: Double = 0.0,
    val sugarPerGram: Double = 0.0,
    val sodiumPerGram: Double = 0.0,
    val isOfficial: Boolean = false,
    val isActive: Boolean = true,
    val isVerified: Boolean = true,
    val createdBy: String = "user",
    val isFavorite: Boolean = false
)

@Serializable
data class MealFoodLog(
    val id: String,
    val foodId: String,
    val foodNameAr: String,
    val quantityGrams: Double,
    val calculatedProtein: Double,
    val calculatedCarbs: Double,
    val calculatedFat: Double,
    val calculatedCalories: Double
)

@Serializable
data class MealTarget(
    val id: Int,
    val nameAr: String,
    val shortNameAr: String,
    val calorieTarget: Int,
    val proteinTarget: Int,
    val carbTarget: Int,
    val fatTarget: Int
)

@Serializable
data class CalculationResult(
    val lbmKg: Double,
    val genderAdj: Double,
    val actFactor: Double,
    val proteinFactor: Double,
    val amrCalories: Int,
    val targetCalories: Int,
    val proteinGrams: Int,
    val proteinCalories: Int,
    val carbGrams: Int,
    val carbCalories: Int,
    val fatGrams: Int,
    val fatCalories: Int,
    val waterMl: Int,
    val hydrationExerciseMl: Int,
    val mealTargets: List<MealTarget>
)

@Serializable
data class WeightEntry(
    val id: String,
    val date: String,
    val weightKg: Double,
    val note: String = ""
)

@Serializable
data class DailyTracking(
    val date: String,
    val waterConsumedMl: Int = 0,
    val workoutDurationMinutes: Int = 0,
    val workoutHydrationConsumedMl: Int = 0,
    val meals: Map<Int, List<MealFoodLog>> = emptyMap()
)
