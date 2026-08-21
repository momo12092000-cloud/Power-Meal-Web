import { getDatabase, LocalMealEntity, LocalMealItemEntity, LocalSyncQueueItem, LocalFavoriteEntity } from '../lib/db';
import { UserProfile, DailyTracking, MealFoodLog, WeightEntry, FoodItem } from '../types';

export class UserRepositoryService {
  // ------------------------------------------------------------------
  // 1. USER PROFILE (ISOLATED BY USER ID)
  // ------------------------------------------------------------------
  static async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const db = await getDatabase();
      const record = await db.get('profiles', userId);
      if (record) {
        const { userId: _, updatedAt: __, syncStatus: ___, ...profileData } = record;
        return profileData as UserProfile;
      }
    } catch (e) {
      console.warn('Error reading profile from IndexedDB:', e);
    }
    return null;
  }

  static async saveProfile(userId: string, profile: UserProfile): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const record = {
      ...profile,
      userId,
      updatedAt: now,
      syncStatus: 'pending' as const,
    };

    await db.put('profiles', record);

    // Queue for sync
    await this.enqueueSync(userId, 'UPDATE', 'profile', userId, profile);
  }

  // ------------------------------------------------------------------
  // 2. DAILY NUTRITION & WATER TRACKING (ISOLATED BY USER ID + DATE)
  // ------------------------------------------------------------------
  static async getDailyTracking(userId: string, date: string): Promise<DailyTracking> {
    const defaultTracking: DailyTracking = {
      date,
      waterConsumedMl: 0,
      workoutDurationMinutes: 0,
      workoutHydrationConsumedMl: 0,
      meals: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    };

    try {
      const db = await getDatabase();
      const id = `${userId}_${date}`;
      const record = await db.get('daily_tracking', id);

      // Fetch meal items for this date & user
      const mealsMap = await this.getMealLogsForDate(userId, date);

      if (record) {
        return {
          date: record.date,
          waterConsumedMl: record.waterConsumedMl || 0,
          workoutDurationMinutes: record.workoutDurationMinutes || 0,
          workoutHydrationConsumedMl: record.workoutHydrationConsumedMl || 0,
          meals: mealsMap,
        };
      } else {
        return {
          ...defaultTracking,
          meals: mealsMap,
        };
      }
    } catch (e) {
      console.warn('Error reading daily tracking:', e);
      return defaultTracking;
    }
  }

  static async saveDailyTracking(
    userId: string,
    date: string,
    updates: Partial<DailyTracking>
  ): Promise<void> {
    const db = await getDatabase();
    const id = `${userId}_${date}`;
    const now = new Date().toISOString();

    const current = await this.getDailyTracking(userId, date);
    const updated: DailyTracking = {
      ...current,
      ...updates,
      date,
    };

    const record = {
      id,
      userId,
      date,
      waterConsumedMl: updated.waterConsumedMl,
      workoutDurationMinutes: updated.workoutDurationMinutes,
      workoutHydrationConsumedMl: updated.workoutHydrationConsumedMl,
      meals: {}, // Meal items handled separately in meal_items store
      updatedAt: now,
      syncStatus: 'pending' as const,
    };

    await db.put('daily_tracking', record as any);
    await this.enqueueSync(userId, 'UPDATE', 'daily_tracking', id, {
      date,
      waterConsumedMl: updated.waterConsumedMl,
      workoutDurationMinutes: updated.workoutDurationMinutes,
      workoutHydrationConsumedMl: updated.workoutHydrationConsumedMl,
    });
  }

  // ------------------------------------------------------------------
  // 3. MEALS & MEAL ITEMS LOGS (ISOLATED BY USER ID)
  // ------------------------------------------------------------------
  static async getMealLogsForDate(
    userId: string,
    date: string
  ): Promise<{ [mealId: number]: MealFoodLog[] }> {
    const result: { [mealId: number]: MealFoodLog[] } = {
      1: [], 2: [], 3: [], 4: [], 5: [],
    };

    try {
      const db = await getDatabase();
      const index = db.transaction('meal_items').store.index('by-user');
      let cursor = await index.openCursor(userId);

      while (cursor) {
        const item = cursor.value;
        if (item.id.startsWith(`${userId}_${date}_`) && item.syncStatus !== 'deleted') {
          // Extract mealId from mealEntityId (e.g. `${userId}_${date}_${mealId}`)
          const parts = item.mealEntityId.split('_');
          const mealId = Number(parts[parts.length - 1]) || 1;

          if (result[mealId]) {
            result[mealId].push({
              id: item.id,
              foodId: item.foodId,
              foodNameAr: item.foodNameAr,
              quantityGrams: item.quantityGrams,
              calculatedProtein: item.calculatedProtein,
              calculatedCarbs: item.calculatedCarbs,
              calculatedFat: item.calculatedFat,
              calculatedCalories: item.calculatedCalories,
            });
          }
        }
        cursor = await cursor.continue();
      }
    } catch (e) {
      console.warn('Error reading meal logs:', e);
    }

    return result;
  }

  static async getCalorieHistoryForDates(
    userId: string,
    dates: string[]
  ): Promise<{ [date: string]: { totalCalories: number; count: number } }> {
    const result: { [date: string]: { totalCalories: number; count: number } } = {};
    dates.forEach((d) => {
      result[d] = { totalCalories: 0, count: 0 };
    });

    try {
      const db = await getDatabase();
      const index = db.transaction('meal_items').store.index('by-user');
      let cursor = await index.openCursor(userId);
      const targetDatesSet = new Set(dates);

      while (cursor) {
        const item = cursor.value;
        if (item.syncStatus !== 'deleted') {
          const match = item.mealEntityId.match(/(\d{4}-\d{2}-\d{2})/);
          if (match && targetDatesSet.has(match[1])) {
            const d = match[1];
            result[d].totalCalories += item.calculatedCalories || 0;
            result[d].count += 1;
          }
        }
        cursor = await cursor.continue();
      }
    } catch (e) {
      console.warn('Error reading calorie history for dates:', e);
    }

    return result;
  }

  static async saveMealFoodLog(
    userId: string,
    date: string,
    mealId: number,
    logItem: MealFoodLog
  ): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const mealEntityId = `${userId}_${date}_${mealId}`;

    // Ensure parent Meal Entity exists
    const mealEntity: LocalMealEntity = {
      id: mealEntityId,
      userId,
      date,
      mealId,
      mealNameAr: `الوجبة ${mealId}`,
      targetCalories: 0,
      actualCalories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.put('meals', mealEntity);

    // Save Meal Item Entity
    const itemEntity: LocalMealItemEntity = {
      id: logItem.id,
      mealEntityId,
      userId,
      foodId: logItem.foodId,
      foodNameAr: logItem.foodNameAr,
      quantityGrams: logItem.quantityGrams,
      calculatedProtein: logItem.calculatedProtein,
      calculatedCarbs: logItem.calculatedCarbs,
      calculatedFat: logItem.calculatedFat,
      calculatedCalories: logItem.calculatedCalories,
      updatedAt: now,
      syncStatus: 'pending',
    };

    await db.put('meal_items', itemEntity);

    // Queue for Sync
    await this.enqueueSync(userId, 'CREATE', 'meal_item', logItem.id, {
      ...itemEntity,
      date,
      mealId,
    });
  }

  static async deleteMealFoodLog(
    userId: string,
    date: string,
    mealId: number,
    logId: string
  ): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const existing = await db.get('meal_items', logId);
    if (existing && existing.userId === userId) {
      existing.syncStatus = 'deleted';
      existing.updatedAt = now;
      await db.put('meal_items', existing);

      await this.enqueueSync(userId, 'DELETE', 'meal_item', logId, { logId, userId });
    }
  }

  // ------------------------------------------------------------------
  // 4. WEIGHT HISTORY LOGS (ISOLATED BY USER ID)
  // ------------------------------------------------------------------
  static async getWeightHistory(userId: string): Promise<WeightEntry[]> {
    try {
      const db = await getDatabase();
      const index = db.transaction('weight_history').store.index('by-user');
      const items = await index.getAll(userId);

      return items
        .filter((i) => i.syncStatus !== 'deleted')
        .map(({ userId: _, syncStatus: __, ...entry }) => entry)
        .sort((a, b) => b.date.localeCompare(a.date));
    } catch (e) {
      console.warn('Error reading weight history:', e);
      return [];
    }
  }

  static async addWeightEntry(
    userId: string,
    entryData: Omit<WeightEntry, 'id'>
  ): Promise<WeightEntry> {
    const db = await getDatabase();
    const id = `weight_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const entry: WeightEntry & { userId: string; updatedAt: string; syncStatus: 'pending' } = {
      ...entryData,
      id,
      userId,
      updatedAt: now,
      syncStatus: 'pending',
    };

    await db.put('weight_history', entry);
    await this.enqueueSync(userId, 'CREATE', 'weight_entry', id, entry);

    return {
      id: entry.id,
      date: entry.date,
      weightKg: entry.weightKg,
      note: entry.note,
    };
  }

  static async deleteWeightEntry(userId: string, entryId: string): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const item = await db.get('weight_history', entryId);
    if (item && item.userId === userId) {
      item.syncStatus = 'deleted';
      item.updatedAt = now;
      await db.put('weight_history', item);

      await this.enqueueSync(userId, 'DELETE', 'weight_entry', entryId, { entryId, userId });
    }
  }

  // ------------------------------------------------------------------
  // 5. FAVORITES (ISOLATED BY USER ID)
  // ------------------------------------------------------------------
  static async getFavorites(userId: string): Promise<string[]> {
    try {
      const db = await getDatabase();
      const index = db.transaction('favorites').store.index('by-user');
      const items = await index.getAll(userId);

      return items
        .filter((i) => i.syncStatus !== 'deleted')
        .map((i) => i.foodId);
    } catch (e) {
      console.warn('Error fetching favorites:', e);
      return [];
    }
  }

  static async toggleFavorite(userId: string, foodId: string): Promise<string[]> {
    const db = await getDatabase();
    const favId = `${userId}_${foodId}`;
    const now = new Date().toISOString();

    const existing = await db.get('favorites', favId);

    if (existing && existing.syncStatus !== 'deleted') {
      // Mark as deleted
      existing.syncStatus = 'deleted';
      await db.put('favorites', existing);
      await this.enqueueSync(userId, 'DELETE', 'favorite', favId, { userId, foodId });
    } else {
      // Add favorite
      const record: LocalFavoriteEntity = {
        id: favId,
        userId,
        foodId,
        createdAt: now,
        syncStatus: 'pending',
      };
      await db.put('favorites', record);
      await this.enqueueSync(userId, 'CREATE', 'favorite', favId, record);
    }

    return this.getFavorites(userId);
  }

  // Helper: Enqueue Operation into local sync_queue store
  private static async enqueueSync(
    userId: string,
    action: 'CREATE' | 'UPDATE' | 'DELETE',
    entityType: LocalSyncQueueItem['entityType'],
    entityId: string,
    payload: any
  ): Promise<void> {
    try {
      const db = await getDatabase();
      const syncItem: LocalSyncQueueItem = {
        id: `sync_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId,
        action,
        entityType,
        entityId,
        payload,
        timestamp: new Date().toISOString(),
        status: 'pending',
      };
      await db.put('sync_queue', syncItem);
    } catch (e) {
      console.warn('Failed to enqueue sync operation:', e);
    }
  }
}
