package com.powermeal.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.powermeal.app.data.local.dao.*
import com.powermeal.app.data.local.entity.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        ProfileEntity::class,
        FoodEntity::class,
        SportsActivityEntity::class,
        MealEntity::class,
        MealItemEntity::class,
        WeightHistoryEntity::class,
        FavoriteEntity::class,
        UserSettingsEntity::class,
        SyncQueueEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class PowerMealDatabase : RoomDatabase() {

    abstract fun profileDao(): ProfileDao
    abstract fun foodDao(): FoodDao
    abstract fun sportsActivityDao(): SportsActivityDao
    abstract fun mealDao(): MealDao
    abstract fun mealItemDao(): MealItemDao
    abstract fun weightHistoryDao(): WeightHistoryDao
    abstract fun favoriteDao(): FavoriteDao
    abstract fun userSettingsDao(): UserSettingsDao
    abstract fun syncQueueDao(): SyncQueueDao

    companion object {
        @Volatile
        private var INSTANCE: PowerMealDatabase? = null

        // Explicit, non-destructive Room Migration from v1 to v2
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                // Ensure all indexes and columns are consistent without dropping tables
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_meals_userId_date` ON `meals` (`userId`, `date`)")
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_meal_items_mealEntityId` ON `meal_items` (`mealEntityId`)")
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_sync_queue_userId` ON `sync_queue` (`userId`)")
            }
        }

        fun getDatabase(context: Context): PowerMealDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    PowerMealDatabase::class.java,
                    "power_meal_room_db"
                )
                .addMigrations(MIGRATION_1_2)
                .addCallback(DatabaseCallback())
                .build()
                INSTANCE = instance
                instance
            }
        }

        private class DatabaseCallback : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                // Bootstrap official dataset on very first creation
                INSTANCE?.let { database ->
                    CoroutineScope(Dispatchers.IO).launch {
                        database.sportsActivityDao().insertActivities(OfficialSeedData.OFFICIAL_SPORTS_ACTIVITIES)
                        database.foodDao().insertFoods(OfficialSeedData.OFFICIAL_FOODS)
                    }
                }
            }
        }
    }
}
