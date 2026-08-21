package com.powermeal.app.data.worker

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.powermeal.app.PowerMealApplication
import com.powermeal.app.data.repository.AuthRepository
import com.powermeal.app.data.repository.SyncRepository

class SyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        val database = (applicationContext as PowerMealApplication).database
        val authRepository = AuthRepository(applicationContext, database)
        val syncRepository = SyncRepository(database, authRepository)

        val result = syncRepository.performFullSync()
        return if (result.isSuccess) {
            Result.success()
        } else {
            Result.retry()
        }
    }
}
