import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDatabase, LocalSyncQueueItem } from '../lib/db';
import { AuthService } from './authService';

export interface SyncEngineStatus {
  isOnline: boolean;
  syncState: 'idle' | 'syncing' | 'synced' | 'error' | 'offline';
  pendingCount: number;
  lastSyncedAt?: string;
  errorMessage?: string;
}

export class SyncEngineService {
  private static status: SyncEngineStatus = {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    syncState: typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle',
    pendingCount: 0,
  };

  private static listeners: Array<(status: SyncEngineStatus) => void> = [];
  private static isSyncingInProgress = false;

  static init() {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', () => {
      this.updateStatus({ isOnline: true, syncState: 'idle' });
      this.triggerSync();
    });

    window.addEventListener('offline', () => {
      this.updateStatus({ isOnline: false, syncState: 'offline' });
    });

    // Check initial pending queue count
    this.refreshPendingCount();

    // Periodic sync trigger when online (every 45 seconds)
    setInterval(() => {
      if (this.status.isOnline && !this.isSyncingInProgress) {
        this.triggerSync();
      }
    }, 45000);
  }

  static getStatus(): SyncEngineStatus {
    return { ...this.status };
  }

  static onStatusChange(callback: (status: SyncEngineStatus) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((fn) => fn !== callback);
    };
  }

  private static updateStatus(partial: Partial<SyncEngineStatus>) {
    this.status = { ...this.status, ...partial };
    this.listeners.forEach((fn) => fn(this.status));
  }

  static async refreshPendingCount(): Promise<number> {
    try {
      const user = AuthService.getCurrentUser();
      const db = await getDatabase();
      const index = db.transaction('sync_queue').store.index('by-user');
      const items = await index.getAll(user.id);
      const pending = items.filter((i) => i.status === 'pending').length;

      this.updateStatus({ pendingCount: pending });
      return pending;
    } catch (e) {
      console.warn('Error refreshing pending count:', e);
      return 0;
    }
  }

  // Trigger manual or automatic background sync
  static async triggerSync(): Promise<void> {
    if (!this.status.isOnline || this.isSyncingInProgress) return;
    if (!isSupabaseConfigured || !supabase) {
      this.updateStatus({ syncState: 'idle', errorMessage: 'Supabase غير مرتبط' });
      return;
    }

    const user = AuthService.getCurrentUser();

    this.isSyncingInProgress = true;
    this.updateStatus({ syncState: 'syncing', errorMessage: undefined });

    try {
      // 1. Download official foods & sports activities updates from Supabase
      await this.syncOfficialFoods();
      await this.syncOfficialActivities();

      // 2. Process user offline queue (if authenticated user)
      if (!user.isAnonymous) {
        await this.processUserSyncQueue(user.id);
      }

      const pending = await this.refreshPendingCount();
      const now = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

      this.updateStatus({
        syncState: pending > 0 ? 'error' : 'synced',
        lastSyncedAt: now,
      });
    } catch (e: any) {
      console.warn('Sync failed:', e);
      this.updateStatus({
        syncState: 'error',
        errorMessage: e.message || 'فشلت المزامنة، سيتم المتابعة عند توفر الاتصال',
      });
    } finally {
      this.isSyncingInProgress = false;
    }
  }

  // Sync Official Foods into local IndexedDB
  private static async syncOfficialFoods(): Promise<void> {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('foods')
        .select('*')
        .eq('is_official', true)
        .eq('is_active', true);

      if (error) {
        console.warn('Failed to fetch official foods from Supabase:', error);
        return;
      }

      if (data && data.length > 0) {
        const db = await getDatabase();
        const tx = db.transaction('foods', 'readwrite');

        for (const item of data) {
          await tx.store.put({
            id: item.id,
            nameAr: item.name_ar,
            nameEn: item.name_en || '',
            category: item.category || 'other',
            referenceAmountGrams: item.reference_amount_grams || 100,
            servingUnit: item.serving_unit || 'جرام',
            caloriesPerGram: Number(item.calories_per_gram || 0),
            proteinPerGram: Number(item.protein_per_gram || 0),
            carbPerGram: Number(item.carb_per_gram || 0),
            fatPerGram: Number(item.fat_per_gram || 0),
            fiberPerGram: Number(item.fiber_per_gram || 0),
            isOfficial: true,
            isActive: true,
            isVerified: item.is_verified ?? true,
            createdBy: 'admin',
            syncStatus: 'synced',
          });
        }
        await tx.done;
      }
    } catch (e) {
      console.warn('Official food sync error:', e);
    }
  }

  // Sync Official Sports Activities into local IndexedDB
  private static async syncOfficialActivities(): Promise<void> {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('sports_activities')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('Failed to fetch sports activities from Supabase:', error);
        return;
      }

      if (data && data.length > 0) {
        const db = await getDatabase();
        const tx = db.transaction('sports_activities', 'readwrite');

        for (const item of data) {
          await tx.store.put({
            id: String(item.id),
            nameAr: String(item.name_ar || '').trim(),
            activityFactor: Number(item.activity_factor || 1.725),
            proteinFactor: Number(item.protein_factor || 2.0),
            isActive: item.is_active !== undefined ? Boolean(item.is_active) : true,
            sortOrder: Number(item.sort_order || 0),
            createdAt: item.created_at || new Date().toISOString(),
            updatedAt: item.updated_at || new Date().toISOString(),
            syncStatus: 'synced',
          });
        }
        await tx.done;
      }
    } catch (e) {
      console.warn('Official sports activities sync error:', e);
    }
  }

  // Process user's pending sync items sequentially
  private static async processUserSyncQueue(userId: string): Promise<void> {
    if (!supabase) return;

    const db = await getDatabase();
    const index = db.transaction('sync_queue').store.index('by-user');
    const items = await index.getAll(userId);

    const pendingItems = items
      .filter((i) => i.status === 'pending')
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    for (const item of pendingItems) {
      try {
        await this.syncItemToCloud(item);
        item.status = 'synced';
        await db.put('sync_queue', item);
      } catch (e: any) {
        console.warn(`Failed to sync queue item ${item.id}:`, e);
        item.status = 'failed';
        item.errorMessage = e.message || 'Error uploading';
        await db.put('sync_queue', item);
      }
    }
  }

  // Individual queue item cloud synchronization
  private static async syncItemToCloud(item: LocalSyncQueueItem): Promise<void> {
    if (!supabase) return;

    const { entityType, action, payload, userId, entityId } = item;

    if (entityType === 'profile') {
      await supabase.from('profiles').upsert({
        user_id: userId,
        name: payload.name,
        gender: payload.gender,
        weight_kg: payload.weightKg,
        body_fat_percentage: payload.bodyFatPercentage,
        activity_id: payload.activityId,
        goal_mode: payload.goalMode,
        updated_at: new Date().toISOString(),
      });
    } else if (entityType === 'daily_tracking') {
      await supabase.from('daily_nutrition').upsert({
        id: entityId,
        user_id: userId,
        date: payload.date,
        water_consumed_ml: payload.waterConsumedMl,
        workout_duration_minutes: payload.workoutDurationMinutes,
        workout_hydration_consumed_ml: payload.workoutHydrationConsumedMl,
        updated_at: new Date().toISOString(),
      });
    } else if (entityType === 'meal_item') {
      if (action === 'DELETE') {
        await supabase.from('meal_items').delete().eq('id', entityId).eq('user_id', userId);
      } else {
        await supabase.from('meal_items').upsert({
          id: entityId,
          user_id: userId,
          food_id: payload.foodId,
          food_name_ar: payload.foodNameAr,
          quantity_grams: payload.quantityGrams,
          calculated_protein: payload.calculatedProtein,
          calculated_carbs: payload.calculatedCarbs,
          calculated_fat: payload.calculatedFat,
          calculated_calories: payload.calculatedCalories,
          updated_at: new Date().toISOString(),
        });
      }
    } else if (entityType === 'weight_entry') {
      if (action === 'DELETE') {
        await supabase.from('weight_history').delete().eq('id', entityId).eq('user_id', userId);
      } else {
        await supabase.from('weight_history').upsert({
          id: entityId,
          user_id: userId,
          date: payload.date,
          weight_kg: payload.weightKg,
          note: payload.note || '',
          updated_at: new Date().toISOString(),
        });
      }
    } else if (entityType === 'favorite') {
      if (action === 'DELETE') {
        await supabase.from('favorites').delete().eq('user_id', userId).eq('food_id', payload.foodId);
      } else {
        await supabase.from('favorites').upsert({
          user_id: userId,
          food_id: payload.foodId,
          created_at: payload.createdAt || new Date().toISOString(),
        });
      }
    }
  }
}
