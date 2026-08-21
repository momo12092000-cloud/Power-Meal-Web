package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.SportsActivityEntity
import com.powermeal.app.domain.model.SportsActivity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class ActivityRepository(private val database: PowerMealDatabase) {

    fun getActivitiesFlow(): Flow<List<SportsActivity>> {
        return database.sportsActivityDao().getAllActiveActivitiesFlow().map { list ->
            list.map {
                SportsActivity(
                    id = it.id,
                    nameAr = it.nameAr,
                    activityFactor = it.activityFactor,
                    proteinFactor = it.proteinFactor,
                    isActive = it.isActive,
                    sortOrder = it.sortOrder
                )
            }
        }
    }

    suspend fun addActivity(activity: SportsActivity) {
        val entity = SportsActivityEntity(
            id = activity.id,
            nameAr = activity.nameAr,
            activityFactor = activity.activityFactor,
            proteinFactor = activity.proteinFactor,
            isActive = activity.isActive,
            sortOrder = activity.sortOrder,
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis()
        )
        database.sportsActivityDao().insertActivity(entity)
    }
}
