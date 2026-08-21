package com.powermeal.app.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(tableName = "profiles")
data class ProfileEntity(
    @PrimaryKey
    val userId: String,
    val name: String,
    val gender: String, // 'MALE', 'FEMALE'
    val weightKg: Double,
    val bodyFatPercentage: Double,
    val activityId: String,
    val goalMode: String, // 'CUTTING', 'NORMAL', 'BULKING'
    val isOnboarded: Boolean = true,
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced" // 'pending', 'synced', 'failed'
)

@Entity(
    tableName = "foods",
    indices = [
        Index("category"),
        Index("isOfficial", "isActive"),
        Index("createdBy")
    ]
)
data class FoodEntity(
    @PrimaryKey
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
    val createdBy: String = "system_admin",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(
    tableName = "sports_activities",
    indices = [
        Index("isActive"),
        Index("sortOrder")
    ]
)
data class SportsActivityEntity(
    @PrimaryKey
    val id: String,
    val nameAr: String,
    val activityFactor: Double,
    val proteinFactor: Double,
    val isActive: Boolean = true,
    val sortOrder: Int = 0,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(
    tableName = "meals",
    indices = [
        Index("userId", "date"),
        Index("userId")
    ]
)
data class MealEntity(
    @PrimaryKey
    val id: String, // e.g. "${userId}_${date}_${mealId}"
    val userId: String,
    val date: String, // YYYY-MM-DD
    val mealId: Int, // 1..5
    val mealNameAr: String,
    val targetCalories: Int = 0,
    val actualCalories: Int = 0,
    val protein: Double = 0.0,
    val carbs: Double = 0.0,
    val fat: Double = 0.0,
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(
    tableName = "meal_items",
    indices = [
        Index("mealEntityId"),
        Index("userId")
    ]
)
data class MealItemEntity(
    @PrimaryKey
    val id: String,
    val mealEntityId: String,
    val userId: String,
    val foodId: String,
    val foodNameAr: String,
    val quantityGrams: Double,
    val calculatedProtein: Double,
    val calculatedCarbs: Double,
    val calculatedFat: Double,
    val calculatedCalories: Double,
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(
    tableName = "weight_history",
    indices = [
        Index("userId", "date"),
        Index("userId")
    ]
)
data class WeightHistoryEntity(
    @PrimaryKey
    val id: String,
    val userId: String,
    val date: String,
    val weightKg: Double,
    val bodyFatPercentage: Double? = null,
    val note: String = "",
    val updatedAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(
    tableName = "favorites",
    primaryKeys = ["userId", "foodId"],
    indices = [Index("userId")]
)
data class FavoriteEntity(
    val userId: String,
    val foodId: String,
    val createdAt: Long = System.currentTimeMillis(),
    val syncStatus: String = "synced"
)

@Entity(tableName = "user_settings")
data class UserSettingsEntity(
    @PrimaryKey
    val userId: String,
    val theme: String = "dark",
    val language: String = "ar",
    val autoSync: Boolean = true,
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(
    tableName = "sync_queue",
    indices = [
        Index("userId"),
        Index("status")
    ]
)
data class SyncQueueEntity(
    @PrimaryKey
    val id: String,
    val userId: String,
    val action: String, // 'CREATE', 'UPDATE', 'DELETE'
    val entityType: String, // 'profile', 'custom_food', 'meal', 'meal_item', 'daily_tracking', 'weight_entry', 'favorite'
    val entityId: String,
    val payloadJson: String,
    val timestamp: Long = System.currentTimeMillis(),
    val status: String = "pending", // 'pending', 'synced', 'failed'
    val errorMessage: String? = null
)
