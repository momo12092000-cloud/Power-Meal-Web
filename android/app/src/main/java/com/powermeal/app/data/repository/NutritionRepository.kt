package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.ProfileEntity
import com.powermeal.app.data.local.entity.SyncQueueEntity
import com.powermeal.app.domain.calculator.NutritionCalculatorEngine
import com.powermeal.app.domain.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.UUID

class NutritionRepository(private val database: PowerMealDatabase) {

    fun getProfileFlow(userId: String): Flow<UserProfile?> {
        return database.profileDao().getProfileFlow(userId).map { entity ->
            entity?.let {
                UserProfile(
                    name = it.name,
                    gender = if (it.gender == "FEMALE") Gender.FEMALE else Gender.MALE,
                    weightKg = it.weightKg,
                    bodyFatPercentage = it.bodyFatPercentage,
                    activityId = it.activityId,
                    goalMode = when (it.goalMode) {
                        "CUTTING" -> GoalMode.CUTTING
                        "BULKING" -> GoalMode.BULKING
                        else -> GoalMode.NORMAL
                    },
                    isOnboarded = it.isOnboarded
                )
            }
        }
    }

    suspend fun saveProfile(userId: String, profile: UserProfile) {
        val entity = ProfileEntity(
            userId = userId,
            name = profile.name,
            gender = profile.gender.name,
            weightKg = profile.weightKg,
            bodyFatPercentage = profile.bodyFatPercentage,
            activityId = profile.activityId,
            goalMode = profile.goalMode.name,
            isOnboarded = profile.isOnboarded,
            updatedAt = System.currentTimeMillis(),
            syncStatus = "pending"
        )
        database.profileDao().insertOrUpdateProfile(entity)

        // Queue for background cloud sync
        val queueItem = SyncQueueEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            action = "UPDATE",
            entityType = "profile",
            entityId = userId,
            payloadJson = Json.encodeToString(profile),
            timestamp = System.currentTimeMillis(),
            status = "pending"
        )
        database.syncQueueDao().enqueue(queueItem)
    }

    suspend fun calculateForUser(userId: String): CalculationResult? {
        val profileEntity = database.profileDao().getProfile(userId) ?: return null
        val profile = UserProfile(
            name = profileEntity.name,
            gender = if (profileEntity.gender == "FEMALE") Gender.FEMALE else Gender.MALE,
            weightKg = profileEntity.weightKg,
            bodyFatPercentage = profileEntity.bodyFatPercentage,
            activityId = profileEntity.activityId,
            goalMode = when (profileEntity.goalMode) {
                "CUTTING" -> GoalMode.CUTTING
                "BULKING" -> GoalMode.BULKING
                else -> GoalMode.NORMAL
            },
            isOnboarded = profileEntity.isOnboarded
        )
        val activities = database.sportsActivityDao().getActivityById(profile.activityId)?.let {
            listOf(SportsActivity(it.id, it.nameAr, it.activityFactor, it.proteinFactor, it.isActive, it.sortOrder))
        } ?: NutritionCalculatorEngine.DEFAULT_SPORTS_ACTIVITIES

        return NutritionCalculatorEngine.calculate(profile, activities)
    }
}
