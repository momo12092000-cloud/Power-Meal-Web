package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.MealEntity
import com.powermeal.app.data.local.entity.MealItemEntity
import com.powermeal.app.data.local.entity.SyncQueueEntity
import com.powermeal.app.domain.model.FoodItem
import com.powermeal.app.domain.model.MealFoodLog
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.text.SimpleDateFormat
import java.util.*

class MealRepository(private val database: PowerMealDatabase) {

    private val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.US)

    fun getTodayDateString(): String = dateFormat.format(Date())

    fun getMealsForDate(userId: String, date: String = getTodayDateString()): Flow<Map<Int, List<MealFoodLog>>> {
        return database.mealDao().getMealsForDateFlow(userId, date).map { meals ->
            val result = mutableMapOf<Int, MutableList<MealFoodLog>>()
            for (i in 1..5) {
                result[i] = mutableListOf()
            }
            meals.forEach { meal ->
                // items will be observed per mealEntityId
            }
            result
        }
    }

    suspend fun getMealLogsForMeal(userId: String, date: String, mealId: Int): List<MealFoodLog> {
        val mealEntityId = "${userId}_${date}_$mealId"
        val allItems = database.mealItemDao().getAllMealItemsForUser(userId)
        return allItems.filter { it.mealEntityId == mealEntityId }.map {
            MealFoodLog(
                id = it.id,
                foodId = it.foodId,
                foodNameAr = it.foodNameAr,
                quantityGrams = it.quantityGrams,
                calculatedProtein = it.calculatedProtein,
                calculatedCarbs = it.calculatedCarbs,
                calculatedFat = it.calculatedFat,
                calculatedCalories = it.calculatedCalories
            )
        }
    }

    suspend fun addFoodToMeal(
        userId: String,
        date: String,
        mealId: Int,
        mealNameAr: String,
        food: FoodItem,
        quantityGrams: Double
    ) {
        val mealEntityId = "${userId}_${date}_$mealId"

        // Ensure parent MealEntity exists
        var meal = database.mealDao().getMealById(mealEntityId)
        if (meal == null) {
            meal = MealEntity(
                id = mealEntityId,
                userId = userId,
                date = date,
                mealId = mealId,
                mealNameAr = mealNameAr,
                updatedAt = System.currentTimeMillis()
            )
            database.mealDao().insertOrUpdateMeal(meal)

            // Queue meal creation for sync
            database.syncQueueDao().enqueue(
                SyncQueueEntity(
                    id = UUID.randomUUID().toString(),
                    userId = userId,
                    action = "CREATE",
                    entityType = "meal",
                    entityId = mealEntityId,
                    payloadJson = "{}"
                )
            )
        }

        // Nutrient calculation
        val calcProt = Math.round(food.proteinPerGram * quantityGrams * 10.0) / 10.0
        val calcCarb = Math.round(food.carbPerGram * quantityGrams * 10.0) / 10.0
        val calcFat = Math.round(food.fatPerGram * quantityGrams * 10.0) / 10.0
        val rawCalories = (calcProt * 4.0) + (calcCarb * 4.0) + (calcFat * 9.0)
        val calcCal = Math.round(rawCalories * 10.0) / 10.0

        val itemEntityId = "item_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
        val itemEntity = MealItemEntity(
            id = itemEntityId,
            mealEntityId = mealEntityId,
            userId = userId,
            foodId = food.id,
            foodNameAr = food.nameAr,
            quantityGrams = quantityGrams,
            calculatedProtein = calcProt,
            calculatedCarbs = calcCarb,
            calculatedFat = calcFat,
            calculatedCalories = calcCal,
            updatedAt = System.currentTimeMillis()
        )
        database.mealItemDao().insertMealItem(itemEntity)

        // Queue meal_item creation for sync
        database.syncQueueDao().enqueue(
            SyncQueueEntity(
                id = UUID.randomUUID().toString(),
                userId = userId,
                action = "CREATE",
                entityType = "meal_item",
                entityId = itemEntityId,
                payloadJson = "{}"
            )
        )
    }

    suspend fun removeFoodFromMeal(userId: String, itemId: String) {
        database.mealItemDao().deleteMealItem(itemId)

        database.syncQueueDao().enqueue(
            SyncQueueEntity(
                id = UUID.randomUUID().toString(),
                userId = userId,
                action = "DELETE",
                entityType = "meal_item",
                entityId = itemId,
                payloadJson = "{}"
            )
        )
    }

    suspend fun getCalorieHistoryForDates(userId: String, dates: List<String>): Map<String, Double> {
        val result = mutableMapOf<String, Double>()

        dates.forEach { date ->
            // Use relational query joining meal_items to meals by date & userId
            val totalForDate = database.mealItemDao().getTotalCaloriesForDate(userId, date)
            result[date] = if (totalForDate != null && totalForDate > 0.0) {
                Math.round(totalForDate * 10.0) / 10.0
            } else {
                0.0
            }
        }
        return result
    }
}
