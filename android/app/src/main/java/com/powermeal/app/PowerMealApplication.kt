package com.powermeal.app

import android.app.Application
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.remote.SupabaseClientProvider
import com.powermeal.app.data.worker.SyncWorker
import java.util.concurrent.TimeUnit

class PowerMealApplication : Application() {

    lateinit var database: PowerMealDatabase
        private set

    override fun onCreate() {
        super.onCreate()
        instance = this

        // Initialize Room Database
        database = PowerMealDatabase.getDatabase(this)

        // Initialize Supabase Client
        SupabaseClientProvider.initialize(
            supabaseUrl = BuildConfig.SUPABASE_URL,
            supabaseKey = BuildConfig.SUPABASE_ANON_KEY
        )

        // Schedule Background Synchronization with WorkManager
        setupPeriodicSync()
    }

    private fun setupPeriodicSync() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val syncRequest = PeriodicWorkRequestBuilder<SyncWorker>(15, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "PowerMealSyncWorker",
            ExistingPeriodicWorkPolicy.KEEP,
            syncRequest
        )
    }

    companion object {
        lateinit var instance: PowerMealApplication
            private set
    }
}
