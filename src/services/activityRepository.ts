import { SportsActivity, ActivityCsvImportResult } from '../types';
import { DEFAULT_SPORTS_ACTIVITIES } from '../data/activityDatabase';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDatabase } from '../lib/db';

const LOCAL_ACTIVITIES_STORAGE_KEY = 'suaratuk_sports_activities_v1';

// Mapping helper for Supabase
function mapActivityToSupabase(item: SportsActivity) {
  return {
    id: item.id,
    name_ar: item.nameAr.trim(),
    activity_factor: Number(item.activityFactor),
    protein_factor: Number(item.proteinFactor),
    is_active: item.isActive !== undefined ? item.isActive : true,
    sort_order: Number(item.sortOrder || 0),
    created_at: item.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function mapSupabaseToActivity(row: any): SportsActivity {
  return {
    id: String(row.id),
    nameAr: String(row.name_ar || '').trim(),
    activityFactor: Number(row.activity_factor || 1.725),
    proteinFactor: Number(row.protein_factor || 2.0),
    isActive: row.is_active !== undefined ? Boolean(row.is_active) : true,
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

// Normalize Arabic text for duplicate comparison
export function normalizeArabicText(text: string): string {
  if (!text) return '';
  return text
    .trim()
    .toLowerCase()
    .replace(/[ًٌٍَُِّْـ]/g, '') // remove diacritics / tashkeel & tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

export class ActivityRepositoryService {
  // Initialize Local Storage with default official database if empty
  private static initializeLocalStorage(): SportsActivity[] {
    try {
      const stored = localStorage.getItem(LOCAL_ACTIVITIES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse sports activities from localStorage, restoring defaults:', e);
    }

    const initial = [...DEFAULT_SPORTS_ACTIVITIES];
    try {
      localStorage.setItem(LOCAL_ACTIVITIES_STORAGE_KEY, JSON.stringify(initial));
    } catch (e) {
      console.warn('Failed to save default sports activities to localStorage:', e);
    }
    return initial;
  }

  // Get all sports activities (from Supabase if configured, otherwise local storage/IndexedDB)
  static async getActivities(includeInactive = true): Promise<SportsActivity[]> {
    let activities: SportsActivity[] = [];

    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from('sports_activities').select('*').order('sort_order', { ascending: true });
        if (!includeInactive) {
          query = query.eq('is_active', true);
        }
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          activities = data.map(mapSupabaseToActivity);
          // Cache to localStorage and IndexedDB
          try {
            localStorage.setItem(LOCAL_ACTIVITIES_STORAGE_KEY, JSON.stringify(activities));
            const db = await getDatabase();
            const tx = db.transaction('sports_activities', 'readwrite');
            for (const act of activities) {
              await tx.store.put(act);
            }
            await tx.done;
          } catch (storageErr) {
            console.warn('Failed to update local cache for sports activities:', storageErr);
          }
          return activities;
        }
      } catch (err) {
        console.warn('Supabase fetch failed for sports activities, falling back to local storage:', err);
      }
    }

    // Local Storage & IndexedDB Fallback
    activities = this.initializeLocalStorage();
    if (!includeInactive) {
      activities = activities.filter((a) => a.isActive !== false);
    }

    // Sort by sortOrder then nameAr
    return activities.sort((a, b) => (a.sortOrder - b.sortOrder) || a.nameAr.localeCompare(b.nameAr, 'ar'));
  }

  // Get only active activities (used by user calculation & profile screens)
  static async getActiveActivities(): Promise<SportsActivity[]> {
    return this.getActivities(false);
  }

  // Get single activity by ID
  static async getActivityById(id: string): Promise<SportsActivity | null> {
    const list = await this.getActivities(true);
    return list.find((a) => a.id === id) || null;
  }

  // Duplicate Check
  static checkDuplicateName(
    nameAr: string,
    existingList: SportsActivity[],
    excludeId?: string
  ): { hasDuplicate: boolean; existingItem?: SportsActivity } {
    const normalizedInput = normalizeArabicText(nameAr);
    const existing = existingList.find(
      (item) =>
        item.id !== excludeId &&
        normalizeArabicText(item.nameAr) === normalizedInput
    );

    return {
      hasDuplicate: Boolean(existing),
      existingItem: existing,
    };
  }

  // Add a new activity
  static async addActivity(
    data: Omit<SportsActivity, 'id'>
  ): Promise<SportsActivity> {
    const id = `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newActivity: SportsActivity = {
      id,
      nameAr: data.nameAr.trim(),
      activityFactor: Number(data.activityFactor),
      proteinFactor: Number(data.proteinFactor),
      isActive: data.isActive !== undefined ? data.isActive : true,
      sortOrder: Number(data.sortOrder !== undefined ? data.sortOrder : 1),
      createdAt: now,
      updatedAt: now,
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const payload = mapActivityToSupabase(newActivity);
        const { data: inserted, error } = await supabase
          .from('sports_activities')
          .insert([payload])
          .select()
          .single();

        if (error) {
          console.warn('Supabase insert failed for sports activity:', error);
        } else if (inserted) {
          const result = mapSupabaseToActivity(inserted);
          this.updateLocalCacheItem(result);
          return result;
        }
      } catch (err) {
        console.warn('Error adding sports activity to Supabase:', err);
      }
    }

    this.updateLocalCacheItem(newActivity);
    return newActivity;
  }

  // Update existing activity
  static async updateActivity(
    id: string,
    updates: Partial<SportsActivity>
  ): Promise<SportsActivity> {
    const currentList = this.initializeLocalStorage();
    const existingIndex = currentList.findIndex((a) => a.id === id);

    const updatedItem: SportsActivity = {
      ...(existingIndex >= 0 ? currentList[existingIndex] : DEFAULT_SPORTS_ACTIVITIES[0]),
      ...updates,
      id,
      activityFactor: updates.activityFactor !== undefined ? Number(updates.activityFactor) : (existingIndex >= 0 ? currentList[existingIndex].activityFactor : 1.725),
      proteinFactor: updates.proteinFactor !== undefined ? Number(updates.proteinFactor) : (existingIndex >= 0 ? currentList[existingIndex].proteinFactor : 2.0),
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const payload = mapActivityToSupabase(updatedItem);
        const { data: updated, error } = await supabase
          .from('sports_activities')
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (!error && updated) {
          const result = mapSupabaseToActivity(updated);
          this.updateLocalCacheItem(result);
          return result;
        }
      } catch (err) {
        console.warn('Error updating sports activity in Supabase:', err);
      }
    }

    this.updateLocalCacheItem(updatedItem);
    return updatedItem;
  }

  // Toggle active status
  static async toggleActiveStatus(id: string, isActive: boolean): Promise<SportsActivity> {
    return this.updateActivity(id, { isActive });
  }

  // Delete activity
  static async deleteActivity(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('sports_activities').delete().eq('id', id);
      } catch (err) {
        console.warn('Error deleting sports activity from Supabase:', err);
      }
    }

    const currentList = this.initializeLocalStorage().filter((a) => a.id !== id);
    localStorage.setItem(LOCAL_ACTIVITIES_STORAGE_KEY, JSON.stringify(currentList));

    try {
      const db = await getDatabase();
      await db.delete('sports_activities', id);
    } catch (e) {
      console.warn('Error deleting from IndexedDB:', e);
    }
  }

  // Helper to update local cache and IndexedDB
  private static async updateLocalCacheItem(item: SportsActivity) {
    const list = this.initializeLocalStorage();
    const idx = list.findIndex((a) => a.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    localStorage.setItem(LOCAL_ACTIVITIES_STORAGE_KEY, JSON.stringify(list));

    try {
      const db = await getDatabase();
      await db.put('sports_activities', item);
    } catch (e) {
      console.warn('Error saving to IndexedDB:', e);
    }
  }

  // Export to CSV format
  static exportToCSV(activities?: SportsActivity[]): string {
    const list = activities || this.initializeLocalStorage();
    const header = 'name_ar,activity_factor,protein_factor,is_active,sort_order';

    const rows = list.map((act) => {
      const escapedName = act.nameAr.includes(',') ? `"${act.nameAr}"` : act.nameAr;
      return `${escapedName},${act.activityFactor},${act.proteinFactor},${act.isActive},${act.sortOrder}`;
    });

    return [header, ...rows].join('\n');
  }

  // Parse and validate CSV data before import
  static parseCSV(csvContent: string): {
    validRows: Array<{
      nameAr: string;
      activityFactor: number;
      proteinFactor: number;
      isActive: boolean;
      sortOrder: number;
      rowNumber: number;
    }>;
    errors: string[];
    rawRowsCount: number;
  } {
    const lines = csvContent
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const errors: string[] = [];
    const validRows: Array<{
      nameAr: string;
      activityFactor: number;
      proteinFactor: number;
      isActive: boolean;
      sortOrder: number;
      rowNumber: number;
    }> = [];

    if (lines.length === 0) {
      return { validRows: [], errors: ['ملف CSV فارغ.'], rawRowsCount: 0 };
    }

    // Detect header row
    const firstLine = lines[0].toLowerCase();
    const hasHeader =
      firstLine.includes('name') ||
      firstLine.includes('اسم') ||
      firstLine.includes('factor') ||
      firstLine.includes('معامل');

    const dataLines = hasHeader ? lines.slice(1) : lines;
    const startLineNumber = hasHeader ? 2 : 1;

    dataLines.forEach((line, index) => {
      const rowNumber = startLineNumber + index;
      // CSV Line Split respecting possible quotes
      const regex = /(?:^|,)(?:"([^"]*)"|([^,]*))/g;
      const values: string[] = [];
      let match;
      while ((match = regex.exec(line)) !== null) {
        if (match.index === regex.lastIndex) regex.lastIndex++;
        values.push((match[1] !== undefined ? match[1] : match[2] || '').trim());
      }

      if (values.length < 3) {
        errors.push(`الصف ${rowNumber}: أعمدة غير مكتملة (المطلوب على الأقل: اسم النشاط، معامل النشاط، معامل البروتين).`);
        return;
      }

      const nameAr = values[0];
      const rawActivityFactor = values[1];
      const rawProteinFactor = values[2];
      const rawIsActive = values[3];
      const rawSortOrder = values[4];

      // Validation 1: name_ar
      if (!nameAr || nameAr.length === 0) {
        errors.push(`الصف ${rowNumber}: اسم النشاط الرياضي مطلوب.`);
        return;
      }

      // Validation 2: activity_factor
      const activityFactor = parseFloat(rawActivityFactor);
      if (isNaN(activityFactor) || activityFactor <= 0) {
        errors.push(`الصف ${rowNumber}: معامل النشاط غير صالح ("${rawActivityFactor}"). يجب أن يكون رقماً أكبر من صفر.`);
        return;
      }

      // Validation 3: protein_factor
      const proteinFactor = parseFloat(rawProteinFactor);
      if (isNaN(proteinFactor) || proteinFactor <= 0) {
        errors.push(`الصف ${rowNumber}: معامل البروتين غير صالح ("${rawProteinFactor}"). يجب أن يكون رقماً أكبر من صفر.`);
        return;
      }

      // Validation 4: is_active (boolean)
      let isActive = true;
      if (rawIsActive !== undefined && rawIsActive !== '') {
        const lower = rawIsActive.toLowerCase();
        if (lower === 'false' || lower === '0' || lower === 'لا' || lower === 'معطل') {
          isActive = false;
        }
      }

      // Validation 5: sort_order (integer)
      let sortOrder = rowNumber;
      if (rawSortOrder !== undefined && rawSortOrder !== '') {
        const parsedOrder = parseInt(rawSortOrder, 10);
        if (!isNaN(parsedOrder)) {
          sortOrder = parsedOrder;
        }
      }

      validRows.push({
        nameAr,
        activityFactor,
        proteinFactor,
        isActive,
        sortOrder,
        rowNumber,
      });
    });

    return {
      validRows,
      errors,
      rawRowsCount: dataLines.length,
    };
  }

  // Import activities from CSV content with duplicate handling ('skip' | 'update')
  static async importFromCSV(
    csvContent: string,
    duplicateMode: 'skip' | 'update' = 'skip'
  ): Promise<ActivityCsvImportResult> {
    const { validRows, errors, rawRowsCount } = this.parseCSV(csvContent);

    const result: ActivityCsvImportResult = {
      totalProcessed: rawRowsCount,
      insertedCount: 0,
      updatedCount: 0,
      skippedDuplicatesCount: 0,
      invalidRowsCount: errors.length,
      errors: [...errors],
      importedActivities: [],
    };

    const currentActivities = await this.getActivities(true);

    for (const row of validRows) {
      const dupCheck = this.checkDuplicateName(row.nameAr, currentActivities);

      if (dupCheck.hasDuplicate && dupCheck.existingItem) {
        if (duplicateMode === 'update') {
          // Update existing activity record
          try {
            const updated = await this.updateActivity(dupCheck.existingItem.id, {
              activityFactor: row.activityFactor,
              proteinFactor: row.proteinFactor,
              isActive: row.isActive,
              sortOrder: row.sortOrder,
            });
            result.updatedCount++;
            result.importedActivities.push(updated);
          } catch (e: any) {
            result.errors.push(`الصف ${row.rowNumber}: فشل تحديث النشاط "${row.nameAr}": ${e.message}`);
          }
        } else {
          // Skip duplicate
          result.skippedDuplicatesCount++;
          result.errors.push(`الصف ${row.rowNumber}: تم تجاوز النشاط "${row.nameAr}" لأنه موجود بالفعل.`);
        }
      } else {
        // Insert new activity
        try {
          const added = await this.addActivity({
            nameAr: row.nameAr,
            activityFactor: row.activityFactor,
            proteinFactor: row.proteinFactor,
            isActive: row.isActive,
            sortOrder: row.sortOrder,
          });
          result.insertedCount++;
          result.importedActivities.push(added);
          currentActivities.push(added);
        } catch (e: any) {
          result.errors.push(`الصف ${row.rowNumber}: فشل إدراج النشاط "${row.nameAr}": ${e.message}`);
        }
      }
    }

    return result;
  }
}
