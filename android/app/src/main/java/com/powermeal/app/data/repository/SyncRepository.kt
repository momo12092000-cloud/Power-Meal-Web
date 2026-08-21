package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.*
import com.powermeal.app.data.remote.*
import io.github.jan.supabase.postgrest.postgrest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

class SyncRepository(
    private val database: PowerMealDatabase,
    private val authRepository: AuthRepository
) {

    suspend fun performFullSync(): Result<Unit> = withContext(Dispatchers.IO) {
        val client = SupabaseClientProvider.getClient()
            ?: return@withContext Result.failure(Exception("لم يتم ضبط اتصال Supabase"))

        val currentUser = authRepository.getCurrentUser()

        try {
            // 1. Download official sports activities (System wide)
            val activities = client.postgrest["sports_activities"].select {
                filter { eq("is_active", true) }
            }.decodeList<SupabaseSportsActivityDto>()

            if (activities.isNotEmpty()) {
                val activityEntities = activities.map {
                    SportsActivityEntity(
                        id = it.id,
                        nameAr = it.name_ar,
                        activityFactor = it.activity_factor,
                        proteinFactor = it.protein_factor,
                        isActive = it.is_active,
                        sortOrder = it.sort_order,
                        syncStatus = "synced"
                    )
                }
                database.sportsActivityDao().insertActivities(activityEntities)
            }

            // 2. Download official foods
            val officialFoods = client.postgrest["foods"].select {
                filter {
                    eq("is_official", true)
                    eq("is_active", true)
                }
            }.decodeList<SupabaseFoodDto>()

            if (officialFoods.isNotEmpty()) {
                val foodEntities = officialFoods.map {
                    FoodEntity(
                        id = it.id,
                        nameAr = it.name_ar,
                        nameEn = it.name_en ?: "",
                        category = it.category,
                        description = it.description ?: "",
                        referenceAmountGrams = it.reference_amount_grams,
                        servingUnit = it.serving_unit,
                        caloriesPerGram = it.calories_per_gram,
                        proteinPerGram = it.protein_per_gram,
                        carbPerGram = it.carb_per_gram,
                        fatPerGram = it.fat_per_gram,
                        fiberPerGram = it.fiber_per_gram,
                        sugarPerGram = it.sugar_per_gram,
                        sodiumPerGram = it.sodium_per_gram,
                        isOfficial = true,
                        isActive = it.is_active,
                        isVerified = it.is_verified,
                        createdBy = it.created_by,
                        syncStatus = "synced"
                    )
                }
                database.foodDao().insertFoods(foodEntities)
            }

            // 3. User-Specific Cloud Synchronization (Only for authenticated cloud users)
            if (!currentUser.isAnonymous) {
                val userId = currentUser.userId

                // Download user custom foods
                val customFoods = client.postgrest["foods"].select {
                    filter {
                        eq("created_by", userId)
                        eq("is_official", false)
                    }
                }.decodeList<SupabaseFoodDto>()

                if (customFoods.isNotEmpty()) {
                    val customEntities = customFoods.map {
                        FoodEntity(
                            id = it.id,
                            nameAr = it.name_ar,
                            nameEn = it.name_en ?: "",
                            category = it.category,
                            description = it.description ?: "",
                            referenceAmountGrams = it.reference_amount_grams,
                            servingUnit = it.serving_unit,
                            caloriesPerGram = it.calories_per_gram,
                            proteinPerGram = it.protein_per_gram,
                            carbPerGram = it.carb_per_gram,
                            fatPerGram = it.fat_per_gram,
                            fiberPerGram = it.fiber_per_gram,
                            sugarPerGram = it.sugar_per_gram,
                            sodiumPerGram = it.sodium_per_gram,
                            isOfficial = false,
                            isActive = it.is_active,
                            isVerified = it.is_verified,
                            createdBy = userId,
                            syncStatus = "synced"
                        )
                    }
                    database.foodDao().insertFoods(customEntities)
                }

                // Download user favorites
                val cloudFavorites = client.postgrest["favorites"].select {
                    filter { eq("user_id", userId) }
                }.decodeList<SupabaseFavoriteDto>()

                cloudFavorites.forEach { fav ->
                    database.favoriteDao().addFavorite(FavoriteEntity(userId = userId, foodId = fav.food_id))
                }

                // Process local pending queue with retry logic
                val pendingItems = database.syncQueueDao().getPendingSyncItems(userId)
                for (item in pendingItems) {
                    try {
                        processQueueItem(item, userId)
                        database.syncQueueDao().deleteQueueItem(item.id)
                    } catch (e: Exception) {
                        database.syncQueueDao().updateQueueItem(
                            item.copy(status = "failed", errorMessage = e.message)
                        )
                    }
                }
            }

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private suspend fun processQueueItem(item: SyncQueueEntity, userId: String) {
        val client = SupabaseClientProvider.getClient() ?: throw Exception("No client")

        when (item.entityType) {
            "profile" -> {
                val profile = database.profileDao().getProfile(userId)
                if (profile != null) {
                    val dto = SupabaseProfileDto(
                        user_id = userId,
                        name = profile.name,
                        gender = profile.gender,
                        weight_kg = profile.weightKg,
                        body_fat_percentage = profile.bodyFatPercentage,
                        activity_id = profile.activityId,
                        goal_mode = profile.goalMode,
                        is_onboarded = profile.isOnboarded
                    )
                    client.postgrest["profiles"].upsert(dto)
                }
            }

            "custom_food" -> {
                if (item.action == "DELETE") {
                    client.postgrest["foods"].delete {
                        filter {
                            eq("id", item.entityId)
                            eq("created_by", userId)
                        }
                    }
                } else {
                    val food = database.foodDao().getFoodById(item.entityId)
                    if (food != null) {
                        val dto = SupabaseFoodDto(
                            id = food.id,
                            name_ar = food.nameAr,
                            name_en = food.nameEn,
                            category = food.category,
                            description = food.description,
                            reference_amount_grams = food.referenceAmountGrams,
                            serving_unit = food.servingUnit,
                            calories_per_gram = food.caloriesPerGram,
                            protein_per_gram = food.proteinPerGram,
                            carb_per_gram = food.carbPerGram,
                            fat_per_gram = food.fatPerGram,
                            fiber_per_gram = food.fiberPerGram,
                            sugar_per_gram = food.sugarPerGram,
                            sodium_per_gram = food.sodiumPerGram,
                            is_official = false,
                            is_active = food.isActive,
                            isVerified = food.isVerified,
                            created_by = userId
                        )
                        client.postgrest["foods"].upsert(dto)
                    }
                }
            }

            "meal" -> {
                if (item.action == "DELETE") {
                    client.postgrest["meals"].delete {
                        filter {
                            eq("id", item.entityId)
                            eq("user_id", userId)
                        }
                    }
                } else {
                    val meal = database.mealDao().getMealById(item.entityId)
                    if (meal != null) {
                        val dto = SupabaseMealDto(
                            id = meal.id,
                            user_id = userId,
                            date = meal.date,
                            meal_id = meal.mealId,
                            meal_name_ar = meal.mealNameAr,
                            target_calories = meal.targetCalories,
                            actual_calories = meal.actualCalories,
                            protein = meal.protein,
                            carbs = meal.carbs,
                            fat = meal.fat
                        )
                        client.postgrest["meals"].upsert(dto)
                    }
                }
            }

            "meal_item" -> {
                if (item.action == "DELETE") {
                    client.postgrest["meal_items"].delete {
                        filter {
                            eq("id", item.entityId)
                            eq("user_id", userId)
                        }
                    }
                } else {
                    // Look up meal item from room
                    val allItems = database.mealItemDao().getAllMealItemsForUser(userId)
                    val targetItem = allItems.find { it.id == item.entityId }
                    if (targetItem != null) {
                        val dto = SupabaseMealItemDto(
                            id = targetItem.id,
                            meal_entity_id = targetItem.mealEntityId,
                            user_id = userId,
                            food_id = targetItem.foodId,
                            food_name_ar = targetItem.foodNameAr,
                            quantity_grams = targetItem.quantityGrams,
                            calculated_protein = targetItem.calculatedProtein,
                            calculated_carbs = targetItem.calculatedCarbs,
                            calculated_fat = targetItem.calculatedFat,
                            calculated_calories = targetItem.calculatedCalories
                        )
                        client.postgrest["meal_items"].upsert(dto)
                    }
                }
            }

            "weight_history" -> {
                if (item.action == "DELETE") {
                    client.postgrest["weight_history"].delete {
                        filter {
                            eq("id", item.entityId)
                            eq("user_id", userId)
                        }
                    }
                } else {
                    val json = Json.parseToJsonElement(item.payloadJson).jsonObject
                    val weight = json["weightKg"]?.jsonPrimitive?.content?.toDoubleOrNull() ?: 0.0
                    val date = json["date"]?.jsonPrimitive?.content ?: ""
                    val note = json["note"]?.jsonPrimitive?.content
                    val dto = SupabaseWeightHistoryDto(
                        id = item.entityId,
                        user_id = userId,
                        date = date,
                        weight_kg = weight,
                        note = note
                    )
                    client.postgrest["weight_history"].upsert(dto)
                }
            }

            "favorite" -> {
                val json = Json.parseToJsonElement(item.payloadJson).jsonObject
                val foodId = json["foodId"]?.jsonPrimitive?.content ?: return
                if (item.action == "DELETE") {
                    client.postgrest["favorites"].delete {
                        filter {
                            eq("user_id", userId)
                            eq("food_id", foodId)
                        }
                    }
                } else {
                    val dto = SupabaseFavoriteDto(user_id = userId, food_id = foodId)
                    client.postgrest["favorites"].upsert(dto)
                }
            }
        }
    }
}
