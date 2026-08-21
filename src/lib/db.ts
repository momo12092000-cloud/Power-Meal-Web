import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { UserProfile, FoodItem, MealFoodLog, WeightEntry, DailyTracking, SportsActivity } from '../types';

export interface LocalSyncQueueItem {
  id: string;
  userId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  entityType: 'profile' | 'custom_food' | 'meal' | 'meal_item' | 'daily_tracking' | 'weight_entry' | 'favorite';
  entityId: string;
  payload: any;
  timestamp: string;
  status: 'pending' | 'synced' | 'failed';
  errorMessage?: string;
}

export interface LocalMealEntity {
  id: string; // e.g. `${userId}_${date}_${mealId}`
  userId: string;
  date: string;
  mealId: number; // 1..5
  mealNameAr: string;
  targetCalories: number;
  actualCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  updatedAt: string;
  syncStatus: 'pending' | 'synced' | 'failed' | 'deleted';
}

export interface LocalMealItemEntity {
  id: string;
  mealEntityId: string;
  userId: string;
  foodId: string;
  foodNameAr: string;
  quantityGrams: number;
  calculatedProtein: number;
  calculatedCarbs: number;
  calculatedFat: number;
  calculatedCalories: number;
  updatedAt: string;
  syncStatus: 'pending' | 'synced' | 'failed' | 'deleted';
}

export interface LocalFavoriteEntity {
  id: string; // `${userId}_${foodId}`
  userId: string;
  foodId: string;
  createdAt: string;
  syncStatus: 'pending' | 'synced' | 'deleted';
}

export interface LocalUserSettingsEntity {
  userId: string;
  theme: 'dark' | 'light';
  language: 'ar' | 'en';
  autoSync: boolean;
  updatedAt: string;
}

interface PowerMealDBSchema extends DBSchema {
  profiles: {
    key: string; // userId
    value: UserProfile & { userId: string; updatedAt: string; syncStatus: 'pending' | 'synced' };
  };
  foods: {
    key: string; // food id
    value: FoodItem & { syncStatus?: 'pending' | 'synced' };
    indexes: {
      'by-category': string;
      'by-user': string;
      'by-official': number; // 0 or 1
    };
  };
  meals: {
    key: string;
    value: LocalMealEntity;
    indexes: {
      'by-user-date': [string, string];
      'by-user': string;
    };
  };
  meal_items: {
    key: string;
    value: LocalMealItemEntity;
    indexes: {
      'by-meal': string;
      'by-user': string;
    };
  };
  daily_tracking: {
    key: string; // `${userId}_${date}`
    value: DailyTracking & { userId: string; updatedAt: string; syncStatus: 'pending' | 'synced' };
    indexes: {
      'by-user': string;
      'by-user-date': [string, string];
    };
  };
  weight_history: {
    key: string;
    value: WeightEntry & { userId: string; bodyFatPercentage?: number; updatedAt: string; syncStatus: 'pending' | 'synced' | 'deleted' };
    indexes: {
      'by-user': string;
    };
  };
  sports_activities: {
    key: string; // activity id
    value: SportsActivity & { syncStatus?: 'pending' | 'synced' };
    indexes: {
      'by-active': number; // 0 or 1
      'by-sort': number;
    };
  };
  favorites: {
    key: string; // `${userId}_${foodId}`
    value: LocalFavoriteEntity;
    indexes: {
      'by-user': string;
    };
  };
  user_settings: {
    key: string; // userId
    value: LocalUserSettingsEntity;
  };
  sync_queue: {
    key: string; // item id
    value: LocalSyncQueueItem;
    indexes: {
      'by-user': string;
      'by-status': string;
    };
  };
}

const DB_NAME = 'power_meal_android_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PowerMealDBSchema>> | null = null;

export function getDatabase(): Promise<IDBPDatabase<PowerMealDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<PowerMealDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Profiles
        if (!db.objectStoreNames.contains('profiles')) {
          db.createObjectStore('profiles', { keyPath: 'userId' });
        }

        // Foods
        if (!db.objectStoreNames.contains('foods')) {
          const foodStore = db.createObjectStore('foods', { keyPath: 'id' });
          foodStore.createIndex('by-category', 'category');
          foodStore.createIndex('by-user', 'createdBy');
          foodStore.createIndex('by-official', 'isOfficial');
        }

        // Meals
        if (!db.objectStoreNames.contains('meals')) {
          const mealStore = db.createObjectStore('meals', { keyPath: 'id' });
          mealStore.createIndex('by-user-date', ['userId', 'date']);
          mealStore.createIndex('by-user', 'userId');
        }

        // Meal Items
        if (!db.objectStoreNames.contains('meal_items')) {
          const mealItemStore = db.createObjectStore('meal_items', { keyPath: 'id' });
          mealItemStore.createIndex('by-meal', 'mealEntityId');
          mealItemStore.createIndex('by-user', 'userId');
        }

        // Daily Tracking
        if (!db.objectStoreNames.contains('daily_tracking')) {
          const dailyStore = db.createObjectStore('daily_tracking', { keyPath: 'id' });
          dailyStore.createIndex('by-user', 'userId');
          dailyStore.createIndex('by-user-date', ['userId', 'date']);
        }

        // Weight History
        if (!db.objectStoreNames.contains('weight_history')) {
          const weightStore = db.createObjectStore('weight_history', { keyPath: 'id' });
          weightStore.createIndex('by-user', 'userId');
        }

        // Favorites
        if (!db.objectStoreNames.contains('favorites')) {
          const favStore = db.createObjectStore('favorites', { keyPath: 'id' });
          favStore.createIndex('by-user', 'userId');
        }

        // Sports Activities
        if (!db.objectStoreNames.contains('sports_activities')) {
          const actStore = db.createObjectStore('sports_activities', { keyPath: 'id' });
          actStore.createIndex('by-active', 'isActive');
          actStore.createIndex('by-sort', 'sortOrder');
        }

        // User Settings
        if (!db.objectStoreNames.contains('user_settings')) {
          db.createObjectStore('user_settings', { keyPath: 'userId' });
        }

        // Sync Queue
        if (!db.objectStoreNames.contains('sync_queue')) {
          const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id' });
          syncStore.createIndex('by-user', 'userId');
          syncStore.createIndex('by-status', 'status');
        }
      },
    });
  }
  return dbPromise;
}
