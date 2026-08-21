package com.powermeal.app.data.local.dao

import androidx.room.*
import com.powermeal.app.data.local.entity.*
import kotlinx.coroutines.flow.Flow

@Dao
interface ProfileDao {
    @Query("SELECT * FROM profiles WHERE userId = :userId LIMIT 1")
    fun getProfileFlow(userId: String): Flow<ProfileEntity?>

    @Query("SELECT * FROM profiles WHERE userId = :userId LIMIT 1")
    suspend fun getProfile(userId: String): ProfileEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdateProfile(profile: ProfileEntity)

    @Query("DELETE FROM profiles WHERE userId = :userId")
    suspend fun deleteProfile(userId: String)
}

@Dao
interface FoodDao {
    @Query("SELECT * FROM foods WHERE isActive = 1 ORDER BY nameAr ASC")
    fun getAllActiveFoodsFlow(): Flow<List<FoodEntity>>

    @Query("SELECT * FROM foods WHERE isActive = 1 AND (isOfficial = 1 OR createdBy = :userId) ORDER BY nameAr ASC")
    fun getFoodsForUserFlow(userId: String): Flow<List<FoodEntity>>

    @Query("SELECT * FROM foods WHERE id = :id LIMIT 1")
    suspend fun getFoodById(id: String): FoodEntity?

    @Query("SELECT * FROM foods WHERE category = :category AND isActive = 1 ORDER BY nameAr ASC")
    fun getFoodsByCategory(category: String): Flow<List<FoodEntity>>

    @Query("SELECT * FROM foods WHERE nameAr LIKE '%' || :query || '%' OR nameEn LIKE '%' || :query || '%'")
    suspend fun searchFoods(query: String): List<FoodEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertFood(food: FoodEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertFoods(foods: List<FoodEntity>)

    @Update
    suspend fun updateFood(food: FoodEntity)

    @Query("DELETE FROM foods WHERE id = :id")
    suspend fun deleteFoodById(id: String)

    @Query("DELETE FROM foods WHERE isOfficial = 0 AND createdBy != 'system_admin' AND createdBy != 'admin'")
    suspend fun purgeNonOfficialFoods()
}

@Dao
interface SportsActivityDao {
    @Query("SELECT * FROM sports_activities WHERE isActive = 1 ORDER BY sortOrder ASC")
    fun getAllActiveActivitiesFlow(): Flow<List<SportsActivityEntity>>

    @Query("SELECT * FROM sports_activities WHERE id = :id LIMIT 1")
    suspend fun getActivityById(id: String): SportsActivityEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertActivity(activity: SportsActivityEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertActivities(activities: List<SportsActivityEntity>)

    @Update
    suspend fun updateActivity(activity: SportsActivityEntity)

    @Query("DELETE FROM sports_activities WHERE id = :id")
    suspend fun deleteActivityById(id: String)
}

@Dao
interface MealDao {
    @Query("SELECT * FROM meals WHERE userId = :userId AND date = :date ORDER BY mealId ASC")
    fun getMealsForDateFlow(userId: String, date: String): Flow<List<MealEntity>>

    @Query("SELECT * FROM meals WHERE userId = :userId AND date IN (:dates)")
    suspend fun getMealsForDates(userId: String, dates: List<String>): List<MealEntity>

    @Query("SELECT * FROM meals WHERE id = :id LIMIT 1")
    suspend fun getMealById(id: String): MealEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdateMeal(meal: MealEntity)

    @Query("DELETE FROM meals WHERE userId = :userId")
    suspend fun deleteMealsForUser(userId: String)
}

@Dao
interface MealItemDao {
    @Query("SELECT * FROM meal_items WHERE mealEntityId = :mealEntityId")
    fun getMealItemsForMealFlow(mealEntityId: String): Flow<List<MealItemEntity>>

    @Query("SELECT * FROM meal_items WHERE userId = :userId")
    suspend fun getAllMealItemsForUser(userId: String): List<MealItemEntity>

    @Query("""
        SELECT SUM(item.calculatedCalories)
        FROM meal_items item
        INNER JOIN meals m ON item.mealEntityId = m.id
        WHERE m.userId = :userId AND m.date = :date
    """)
    suspend fun getTotalCaloriesForDate(userId: String, date: String): Double?

    @Query("""
        SELECT item.*
        FROM meal_items item
        INNER JOIN meals m ON item.mealEntityId = m.id
        WHERE m.userId = :userId AND m.date = :date
    """)
    suspend fun getMealItemsForDate(userId: String, date: String): List<MealItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMealItem(item: MealItemEntity)

    @Query("DELETE FROM meal_items WHERE id = :id")
    suspend fun deleteMealItem(id: String)

    @Query("DELETE FROM meal_items WHERE userId = :userId")
    suspend fun deleteMealItemsForUser(userId: String)
}

@Dao
interface WeightHistoryDao {
    @Query("SELECT * FROM weight_history WHERE userId = :userId ORDER BY date DESC")
    fun getWeightHistoryFlow(userId: String): Flow<List<WeightHistoryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertWeightEntry(entry: WeightHistoryEntity)

    @Query("DELETE FROM weight_history WHERE id = :id")
    suspend fun deleteWeightEntry(id: String)

    @Query("DELETE FROM weight_history WHERE userId = :userId")
    suspend fun deleteWeightHistoryForUser(userId: String)
}

@Dao
interface FavoriteDao {
    @Query("SELECT foodId FROM favorites WHERE userId = :userId")
    fun getFavoriteFoodIdsFlow(userId: String): Flow<List<String>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun addFavorite(fav: FavoriteEntity)

    @Query("DELETE FROM favorites WHERE userId = :userId AND foodId = :foodId")
    suspend fun removeFavorite(userId: String, foodId: String)

    @Query("DELETE FROM favorites WHERE userId = :userId")
    suspend fun clearFavoritesForUser(userId: String)
}

@Dao
interface UserSettingsDao {
    @Query("SELECT * FROM user_settings WHERE userId = :userId LIMIT 1")
    suspend fun getSettings(userId: String): UserSettingsEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveSettings(settings: UserSettingsEntity)
}

@Dao
interface SyncQueueDao {
    @Query("SELECT * FROM sync_queue WHERE userId = :userId AND status = 'pending' ORDER BY timestamp ASC")
    suspend fun getPendingSyncItems(userId: String): List<SyncQueueEntity>

    @Query("SELECT COUNT(*) FROM sync_queue WHERE userId = :userId AND status = 'pending'")
    fun getPendingCountFlow(userId: String): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun enqueue(item: SyncQueueEntity)

    @Update
    suspend fun updateQueueItem(item: SyncQueueEntity)

    @Query("DELETE FROM sync_queue WHERE id = :id")
    suspend fun deleteQueueItem(id: String)

    @Query("DELETE FROM sync_queue WHERE userId = :userId")
    suspend fun clearQueueForUser(userId: String)
}
