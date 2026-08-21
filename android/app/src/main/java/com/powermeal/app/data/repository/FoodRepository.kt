package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.FavoriteEntity
import com.powermeal.app.data.local.entity.FoodEntity
import com.powermeal.app.data.local.entity.SyncQueueEntity
import com.powermeal.app.domain.model.FoodItem
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.UUID

class FoodRepository(private val database: PowerMealDatabase) {

    fun getFoodsForUser(userId: String): Flow<List<FoodItem>> {
        val foodsFlow = database.foodDao().getFoodsForUserFlow(userId)
        val favsFlow = database.favoriteDao().getFavoriteFoodIdsFlow(userId)

        return foodsFlow.combine(favsFlow) { foods, favIds ->
            foods.map { entity ->
                FoodItem(
                    id = entity.id,
                    nameAr = entity.nameAr,
                    nameEn = entity.nameEn,
                    category = entity.category,
                    description = entity.description,
                    referenceAmountGrams = entity.referenceAmountGrams,
                    servingUnit = entity.servingUnit,
                    caloriesPerGram = entity.caloriesPerGram,
                    proteinPerGram = entity.proteinPerGram,
                    carbPerGram = entity.carbPerGram,
                    fatPerGram = entity.fatPerGram,
                    fiberPerGram = entity.fiberPerGram,
                    sugarPerGram = entity.sugarPerGram,
                    sodiumPerGram = entity.sodiumPerGram,
                    isOfficial = entity.isOfficial,
                    isActive = entity.isActive,
                    isVerified = entity.isVerified,
                    createdBy = entity.createdBy,
                    isFavorite = favIds.contains(entity.id)
                )
            }
        }
    }

    suspend fun addFood(userId: String, food: FoodItem, isOfficial: Boolean = false): FoodItem {
        val entity = FoodEntity(
            id = if (food.id.isNotBlank()) food.id else "food_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(5)}",
            nameAr = food.nameAr.trim(),
            nameEn = food.nameEn.trim(),
            category = food.category,
            description = food.description,
            referenceAmountGrams = food.referenceAmountGrams,
            servingUnit = food.servingUnit,
            caloriesPerGram = food.caloriesPerGram,
            proteinPerGram = food.proteinPerGram,
            carbPerGram = food.carbPerGram,
            fatPerGram = food.fatPerGram,
            fiberPerGram = food.fiberPerGram,
            sugarPerGram = food.sugarPerGram,
            sodiumPerGram = food.sodiumPerGram,
            isOfficial = isOfficial,
            isActive = food.isActive,
            isVerified = if (isOfficial) true else food.isVerified,
            createdBy = if (isOfficial) "system_admin" else userId,
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis(),
            syncStatus = "pending"
        )

        database.foodDao().insertFood(entity)

        if (!isOfficial) {
            val queueItem = SyncQueueEntity(
                id = UUID.randomUUID().toString(),
                userId = userId,
                action = "CREATE",
                entityType = "custom_food",
                entityId = entity.id,
                payloadJson = Json.encodeToString(food),
                timestamp = System.currentTimeMillis(),
                status = "pending"
            )
            database.syncQueueDao().enqueue(queueItem)
        }

        return food.copy(id = entity.id)
    }

    suspend fun toggleFavorite(userId: String, foodId: String, isFavorite: Boolean) {
        if (isFavorite) {
            database.favoriteDao().addFavorite(FavoriteEntity(userId = userId, foodId = foodId))
        } else {
            database.favoriteDao().removeFavorite(userId = userId, foodId = foodId)
        }

        val queueItem = SyncQueueEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            action = if (isFavorite) "CREATE" else "DELETE",
            entityType = "favorite",
            entityId = foodId,
            payloadJson = "{\"foodId\":\"$foodId\"}",
            timestamp = System.currentTimeMillis(),
            status = "pending"
        )
        database.syncQueueDao().enqueue(queueItem)
    }

    suspend fun checkDuplicate(nameAr: String, nameEn: String = ""): Boolean {
        val cleanAr = nameAr.trim().lowercase()
        val cleanEn = nameEn.trim().lowercase()
        val matches = database.foodDao().searchFoods(nameAr)
        return matches.any {
            it.nameAr.trim().lowercase() == cleanAr ||
            (cleanEn.isNotBlank() && it.nameEn.trim().lowercase() == cleanEn)
        }
    }

    suspend fun purgeUserFoods() {
        database.foodDao().purgeNonOfficialFoods()
    }
}
