package com.powermeal.app.data.repository

import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.local.entity.SyncQueueEntity
import com.powermeal.app.data.local.entity.WeightHistoryEntity
import com.powermeal.app.domain.model.WeightEntry
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.util.UUID

class WeightRepository(private val database: PowerMealDatabase) {

    fun getWeightHistory(userId: String): Flow<List<WeightEntry>> {
        return database.weightHistoryDao().getWeightHistoryFlow(userId).map { list ->
            list.map {
                WeightEntry(
                    id = it.id,
                    date = it.date,
                    weightKg = it.weightKg,
                    note = it.note
                )
            }
        }
    }

    suspend fun addWeightEntry(userId: String, date: String, weightKg: Double, note: String = "") {
        val entryId = "w_${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(6)}"
        val entity = WeightHistoryEntity(
            id = entryId,
            userId = userId,
            date = date,
            weightKg = weightKg,
            note = note,
            updatedAt = System.currentTimeMillis()
        )
        database.weightHistoryDao().insertWeightEntry(entity)

        // Queue for background cloud sync
        val queueItem = SyncQueueEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            action = "CREATE",
            entityType = "weight_history",
            entityId = entryId,
            payloadJson = "{\"date\":\"$date\",\"weightKg\":$weightKg,\"note\":\"$note\"}",
            timestamp = System.currentTimeMillis(),
            status = "pending"
        )
        database.syncQueueDao().enqueue(queueItem)
    }

    suspend fun deleteWeightEntry(userId: String, entryId: String) {
        database.weightHistoryDao().deleteWeightEntry(entryId)

        val queueItem = SyncQueueEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            action = "DELETE",
            entityType = "weight_history",
            entityId = entryId,
            payloadJson = "{}",
            timestamp = System.currentTimeMillis(),
            status = "pending"
        )
        database.syncQueueDao().enqueue(queueItem)
    }
}
