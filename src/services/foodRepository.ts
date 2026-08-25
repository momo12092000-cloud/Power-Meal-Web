import { FoodItem, FoodCategoryItem, DuplicateCheckResult, CsvImportResult } from '../types';
import { FOODS_DATABASE } from '../data/foodDatabase';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LOCAL_FOODS_STORAGE_KEY = 'powermeah_central_foods_v2';
const LOCAL_FAVORITES_KEY = 'powermeal_favorite_food_ids';

export const OFFICIAL_CATEGORIES: FoodCategoryItem[] = [
  { id: 'protein', nameAr: 'بروتين', nameEn: 'Protein', icon: '🍗', sortOrder: 1 },
  { id: 'carbs', nameAr: 'كربوهيدرات', nameEn: 'Carbohydrates', icon: '🍚', sortOrder: 2 },
  { id: 'fat', nameAr: 'دهون صحية', nameEn: 'Healthy Fats', icon: '🥑', sortOrder: 3 },
  { id: 'vegetables', nameAr: 'خضروات', nameEn: 'Vegetables', icon: '🥦', sortOrder: 4 },
  { id: 'fruits', nameAr: 'فواكه', nameEn: 'Fruits', icon: '🍎', sortOrder: 5 },
  { id: 'dairy', nameAr: 'ألبان وجبن', nameEn: 'Dairy & Cheese', icon: '🥛', sortOrder: 6 },
  { id: 'nuts', nameAr: 'مكسرات', nameEn: 'Nuts', icon: '🥜', sortOrder: 7 },
  { id: 'seeds', nameAr: 'بذور', nameEn: 'Seeds', icon: '🌾', sortOrder: 8 },
  { id: 'grains', nameAr: 'حبوب وشوفان', nameEn: 'Grains & Oats', icon: '🥣', sortOrder: 9 },
  { id: 'legumes', nameAr: 'بقوليات', nameEn: 'Legumes', icon: '🫘', sortOrder: 10 },
  { id: 'beverages', nameAr: 'مشروبات', nameEn: 'Beverages', icon: '🥤', sortOrder: 11 },
  { id: 'prepared', nameAr: 'وجبات جاهزة', nameEn: 'Prepared Meals', icon: '🍱', sortOrder: 12 },
  { id: 'supplements', nameAr: 'مكملات غذائية', nameEn: 'Supplements', icon: '💊', sortOrder: 13 },
  { id: 'other', nameAr: 'أخرى', nameEn: 'Other', icon: '🍽️', sortOrder: 14 },
];

// Seed initial database items into local storage cache if empty
function initializeLocalStorage(): FoodItem[] {
  try {
    const stored = localStorage.getItem(LOCAL_FOODS_STORAGE_KEY);
    if (stored) {
      const parsed: FoodItem[] = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading food storage:', e);
  }

  // Convert initial FOODS_DATABASE to enriched FoodItems
  const favorites = getFavoriteIds();
  const initialFoods: FoodItem[] = FOODS_DATABASE.map((f) => ({
    ...f,
    description: f.description || '',
    servingUnit: f.servingUnit || 'جرام',
    isOfficial: f.isOfficial !== undefined ? f.isOfficial : true,
    isActive: f.isActive !== undefined ? f.isActive : true,
    isVerified: f.isVerified !== undefined ? f.isVerified : true,
    createdBy: f.createdBy || 'system_admin',
    createdAt: f.createdAt || new Date().toISOString(),
    isFavorite: favorites.includes(f.id),
  }));

  try {
    localStorage.setItem(LOCAL_FOODS_STORAGE_KEY, JSON.stringify(initialFoods));
  } catch (e) {
    console.warn('Error saving initial food storage:', e);
  }

  return initialFoods;
}

// Favorite IDs helper
export function getFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(ids));
  } catch (e) {
    console.warn('Failed to save favorites:', e);
  }
}

// Helper to parse a single CSV line with quotes and delimiters
function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      if (inQuotes && line[i + 1] === char) {
        current += char;
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim().replace(/^["']|["']$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^["']|["']$/g, ''));
  return result;
}

// Auto-detect delimiter (, or ; or tab)
function detectDelimiter(text: string): string {
  const sampleLines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0).slice(0, 5);
  let commaCount = 0;
  let semiCount = 0;
  let tabCount = 0;

  for (const line of sampleLines) {
    commaCount += (line.match(/,/g) || []).length;
    semiCount += (line.match(/;/g) || []).length;
    tabCount += (line.match(/\t/g) || []).length;
  }

  if (semiCount > commaCount && semiCount > tabCount) return ';';
  if (tabCount > commaCount && tabCount > semiCount) return '\t';
  return ',';
}

// Safely parse numbers from CSV cells (handles "165 kcal", "3,5", "-", etc.)
function safeParseNumber(val: any, defaultVal: number = 0): number {
  if (val === undefined || val === null || val === '') return defaultVal;
  const str = String(val).trim().replace(',', '.').replace(/[^\d.-]/g, '');
  const num = parseFloat(str);
  return isNaN(num) ? defaultVal : num;
}

// Normalize Arabic or English category names to standard internal keys
function normalizeCategory(catInput: string): string {
  if (!catInput) return 'other';
  const clean = catInput.trim().toLowerCase();

  if (['protein', 'بروتين', 'لحوم', 'دجاج', 'سمك', 'لحم', 'بيض'].some((k) => clean.includes(k))) return 'protein';
  if (['carbs', 'carbohydrates', 'كربوهيدرات', 'كارب', 'أرز', 'ارز', 'خبز', 'بطاطس'].some((k) => clean.includes(k))) return 'carbs';
  if (['fat', 'fats', 'دهون', 'دهون صحية', 'زيت', 'زيوت', 'زبدة'].some((k) => clean.includes(k))) return 'fat';
  if (['vegetables', 'veg', 'خضروات', 'خضار', 'سلاطة', 'سلطة'].some((k) => clean.includes(k))) return 'vegetables';
  if (['fruits', 'fruit', 'فواكه', 'فاكهة', 'ثمرة'].some((k) => clean.includes(k))) return 'fruits';
  if (['dairy', 'ألبان', 'البان', 'جبن', 'أجبان', 'حليب', 'زبادي'].some((k) => clean.includes(k))) return 'dairy';
  if (['nuts', 'مكسرات', 'لوز', 'فستق', 'جوز', 'كاجو'].some((k) => clean.includes(k))) return 'nuts';
  if (['seeds', 'بذور', 'سمسم', 'كتان'].some((k) => clean.includes(k))) return 'seeds';
  if (['grains', 'oats', 'حبوب', 'شوفان', 'قمح', 'دقيق'].some((k) => clean.includes(k))) return 'grains';
  if (['legumes', 'بقوليات', 'عدس', 'فول', 'حمص', 'فاصولياء'].some((k) => clean.includes(k))) return 'legumes';
  if (['beverages', 'drinks', 'مشروبات', 'عصير', 'قهوة', 'شاي', 'ماء'].some((k) => clean.includes(k))) return 'beverages';
  if (['prepared', 'meals', 'وجبات', 'وجبات جاهزة'].some((k) => clean.includes(k))) return 'prepared';
  if (['supplements', 'مكملات', 'مكملات غذائية', 'بروتين باودر', 'وي بروتين'].some((k) => clean.includes(k))) return 'supplements';

  return 'other';
}

// Map database row to FoodItem domain model
function mapSupabaseRowToFoodItem(row: any, favoriteIds: string[]): FoodItem {
  const servingSize = Number(row.reference_amount_grams) || Number(row.serving_size) || 100;
  const calPerGram = row.calories_per_gram !== undefined && row.calories_per_gram !== null
    ? Number(row.calories_per_gram)
    : (Number(row.calories) || 0) / servingSize;
  const pPerGram = row.protein_per_gram !== undefined && row.protein_per_gram !== null
    ? Number(row.protein_per_gram)
    : (Number(row.protein) || 0) / servingSize;
  const cPerGram = row.carb_per_gram !== undefined && row.carb_per_gram !== null
    ? Number(row.carb_per_gram)
    : (Number(row.carbohydrates) || Number(row.carbs) || 0) / servingSize;
  const fPerGram = row.fat_per_gram !== undefined && row.fat_per_gram !== null
    ? Number(row.fat_per_gram)
    : (Number(row.fat) || 0) / servingSize;

  return {
    id: String(row.id),
    nameAr: row.name_ar,
    nameEn: row.name_en || '',
    category: row.category || row.category_id || 'other',
    description: row.description || '',
    referenceAmountGrams: servingSize,
    servingUnit: row.serving_unit || 'جرام',
    caloriesPerGram: calPerGram,
    proteinPerGram: pPerGram,
    carbPerGram: cPerGram,
    fatPerGram: fPerGram,
    fiberPerGram: row.fiber_per_gram !== undefined && row.fiber_per_gram !== null
      ? Number(row.fiber_per_gram)
      : (row.fiber !== undefined && row.fiber !== null ? Number(row.fiber) / servingSize : undefined),
    sugarPerGram: row.sugar_per_gram !== undefined && row.sugar_per_gram !== null
      ? Number(row.sugar_per_gram)
      : (row.sugar !== undefined && row.sugar !== null ? Number(row.sugar) / servingSize : undefined),
    sodiumPerGram: row.sodium_per_gram !== undefined && row.sodium_per_gram !== null
      ? Number(row.sodium_per_gram)
      : (row.sodium !== undefined && row.sodium !== null ? Number(row.sodium) / servingSize : undefined),
    isOfficial: Boolean(row.is_official),
    isActive: row.is_active !== undefined ? Boolean(row.is_active) : true,
    isVerified: row.is_verified !== undefined ? Boolean(row.is_verified) : true,
    createdBy: row.created_by || 'system_admin',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isFavorite: favoriteIds.includes(String(row.id)),
  };
}

// Map FoodItem to Supabase insert/update payload
function mapFoodItemToSupabasePayload(food: Partial<FoodItem>, isOfficial: boolean, userId?: string) {
  const servingSize = food.referenceAmountGrams || 100;
  const pTotal = (food.proteinPerGram || 0) * servingSize;
  const cTotal = (food.carbPerGram || 0) * servingSize;
  const fTotal = (food.fatPerGram || 0) * servingSize;
  const calTotal = food.caloriesPerGram ? food.caloriesPerGram * servingSize : (pTotal * 4 + cTotal * 4 + fTotal * 9);

  return {
    name_ar: food.nameAr?.trim() || '',
    name_en: food.nameEn?.trim() || '',
    category: food.category || 'other',
   
    description: food.description || '',
    reference_amount_grams: servingSize,
   
    serving_unit: food.servingUnit || 'جرام',
    calories_per_gram: food.caloriesPerGram || calTotal / servingSize,
    protein_per_gram: food.proteinPerGram || 0,
    carb_per_gram: food.carbPerGram || 0,
    fat_per_gram: food.fatPerGram || 0,
    fiber_per_gram: food.fiberPerGram || 0,
    sugar_per_gram: food.sugarPerGram || 0,
    sodium_per_gram: food.sodiumPerGram || 0,
    
    is_official: isOfficial,
    is_active: food.isActive !== undefined ? food.isActive : true,
    is_verified: food.isVerified !== undefined ? food.isVerified : true,
    ...(userId ? { created_by: userId } : {}),
  };
}

export class FoodRepositoryService {
  // Fetch foods with option for live Supabase synchronization
 static async getFoods(userId?: string): Promise<FoodItem[]> {
  const favorites = getFavoriteIds();

  // الأطعمة المحفوظة محليًا
  const localFoods = initializeLocalStorage();

  // أطعمة المستخدم الخاصة فقط
  const localCustomFoods = localFoods.filter(
    (food) =>
      food.isOfficial === false &&
      !!userId &&
      food.createdBy === userId
  );

  // الأطعمة الرسمية من Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('foods')
        .select('*')
        .eq('is_official', true)
        .order('name_ar', { ascending: true });

      if (!error && data) {
        const officialFoods = data.map((row) =>
          mapSupabaseRowToFoodItem(row, favorites)
        );

        // الرسمي + أطعمة المستخدم الخاصة
        return [...officialFoods, ...localCustomFoods].map((food) => ({
          ...food,
          isFavorite: favorites.includes(food.id),
        }));
      }

      if (error) {
        console.warn(
          'Supabase fetch failed, using local foods:',
          error.message
        );
      }
    } catch (e) {
      console.warn(
        'Supabase fetch error, using local foods:',
        e
      );
    }
  }

  // في حالة عدم توفر Supabase
  return localFoods
    .filter(
      (food) =>
        food.isOfficial === true ||
        (!!userId && food.createdBy === userId)
    )
    .map((food) => ({
      ...food,
      isFavorite: favorites.includes(food.id),
    }));
}

  // Check duplicate food before creating
  static async checkDuplicate(
    nameAr: string,
    nameEn?: string,
    existingFoods?: FoodItem[]
  ): Promise<DuplicateCheckResult> {
    const foods = existingFoods || (await this.getFoods());
    const cleanAr = nameAr.trim().toLowerCase();
    const cleanEn = nameEn ? nameEn.trim().toLowerCase() : '';

    const exactMatch = foods.find(
      (f) =>
        f.nameAr.trim().toLowerCase() === cleanAr ||
        (cleanEn && f.nameEn && f.nameEn.trim().toLowerCase() === cleanEn)
    );

    const similarItems = foods.filter(
      (f) =>
        f.id !== exactMatch?.id &&
        (f.nameAr.toLowerCase().includes(cleanAr) ||
          cleanAr.includes(f.nameAr.toLowerCase()) ||
          (cleanEn && f.nameEn && f.nameEn.toLowerCase().includes(cleanEn)))
    );

    return {
      hasDuplicate: Boolean(exactMatch || similarItems.length > 0),
      exactMatch,
      similarItems: similarItems.slice(0, 5),
    };
  }

  // Add new food item (Official or Custom)
  static async addFood(
    foodData: Omit<FoodItem, 'id'>,
    isOfficial: boolean = false,
    userId?: string
  ): Promise<FoodItem> {
    const favorites = getFavoriteIds();
    const effectiveIsOfficial = Boolean(isOfficial || foodData.isOfficial || userId === 'system_admin' || userId === 'admin');
    const effectiveCreatedBy = effectiveIsOfficial ? 'system_admin' : (userId || 'user');

    const sanitizedData = {
      ...foodData,
      isOfficial: effectiveIsOfficial,
      isVerified: effectiveIsOfficial ? true : Boolean(foodData.isVerified),
      createdBy: effectiveCreatedBy,
    };

    let createdItem: FoodItem;

    if (effectiveIsOfficial && isSupabaseConfigured && supabase) {
      try {
        const payload = mapFoodItemToSupabasePayload(sanitizedData, effectiveIsOfficial, effectiveCreatedBy);
        const { data, error } = await supabase
          .from('foods')
          .insert([payload])
          .select()
          .single();

        if (!error && data) {
          createdItem = mapSupabaseRowToFoodItem(data, favorites);
          // Sync local storage
          const currentLocal = initializeLocalStorage();
          localStorage.setItem(
            LOCAL_FOODS_STORAGE_KEY,
            JSON.stringify([createdItem, ...currentLocal])
          );
          return createdItem;
        } else if (error) {
          console.warn('Supabase insert failed, using local insert:', error.message);
        }
      } catch (e) {
        console.warn('Supabase insert error, falling back to local:', e);
      }
    }

    // Local Storage Creation
    const id = `food_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    createdItem = {
      ...sanitizedData,
      id,
      isActive: sanitizedData.isActive !== undefined ? sanitizedData.isActive : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: Boolean(sanitizedData.isFavorite),
    };

    const currentFoods = initializeLocalStorage();
    const updated = [createdItem, ...currentFoods];
    localStorage.setItem(LOCAL_FOODS_STORAGE_KEY, JSON.stringify(updated));

    if (createdItem.isFavorite) {
      this.toggleFavorite(id, true);
    }

    return createdItem;
  }

  // Update existing food item
static async updateFood(
  id: string,
  updates: Partial<FoodItem>
): Promise<FoodItem> {
  const currentLocal = initializeLocalStorage();
  const existingFood = currentLocal.find((item) => item.id === id);

  // الطعام الخاص بالمستخدم: تعديل محلي فقط
  if (existingFood && existingFood.isOfficial === false) {
    const updatedItem: FoodItem = {
      ...existingFood,
      ...updates,
      id: existingFood.id,
      isOfficial: false,
      createdBy: existingFood.createdBy,
      updatedAt: new Date().toISOString(),
    };

    const nextLocal = currentLocal.map((item) =>
      item.id === id ? updatedItem : item
    );

    localStorage.setItem(
      LOCAL_FOODS_STORAGE_KEY,
      JSON.stringify(nextLocal)
    );

    return updatedItem;
  }

  // الطعام الرسمي: التعديل السحابي فقط
  if (existingFood?.isOfficial && isSupabaseConfigured && supabase) {
    try {
      const payload: Record<string, any> = {};

      if (updates.nameAr !== undefined) {
        payload.name_ar = updates.nameAr;
      }

      if (updates.nameEn !== undefined) {
        payload.name_en = updates.nameEn;
      }

      if (updates.category !== undefined) {
        payload.category = updates.category;
      }

      if (updates.description !== undefined) {
        payload.description = updates.description;
      }

      if (updates.referenceAmountGrams !== undefined) {
        payload.reference_amount_grams = updates.referenceAmountGrams;
      }

      if (updates.servingUnit !== undefined) {
        payload.serving_unit = updates.servingUnit;
      }

      if (updates.caloriesPerGram !== undefined) {
        payload.calories_per_gram = updates.caloriesPerGram;
      }

      if (updates.proteinPerGram !== undefined) {
        payload.protein_per_gram = updates.proteinPerGram;
      }

      if (updates.carbPerGram !== undefined) {
        payload.carb_per_gram = updates.carbPerGram;
      }

      if (updates.fatPerGram !== undefined) {
        payload.fat_per_gram = updates.fatPerGram;
      }

      if (updates.fiberPerGram !== undefined) {
        payload.fiber_per_gram = updates.fiberPerGram;
      }

      if (updates.sugarPerGram !== undefined) {
        payload.sugar_per_gram = updates.sugarPerGram;
      }

      if (updates.sodiumPerGram !== undefined) {
        payload.sodium_per_gram = updates.sodiumPerGram;
      }

      if (updates.isActive !== undefined) {
        payload.is_active = updates.isActive;
      }

      const { data, error } = await supabase
        .from('foods')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        const updated = mapSupabaseRowToFoodItem(
          data,
          getFavoriteIds()
        );

        const nextLocal = currentLocal.map((item) =>
          item.id === id ? updated : item
        );

        localStorage.setItem(
          LOCAL_FOODS_STORAGE_KEY,
          JSON.stringify(nextLocal)
        );

        return updated;
      }

      if (error) {
        console.warn('Supabase update error:', error.message);
      }
    } catch (e) {
      console.warn('Supabase update exception:', e);
    }
  }

  // Fallback: local update
  const updatedItem: FoodItem = {
    ...(existingFood || ({} as FoodItem)),
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  const nextLocal = currentLocal.map((item) =>
    item.id === id ? updatedItem : item
  );

  localStorage.setItem(
    LOCAL_FOODS_STORAGE_KEY,
    JSON.stringify(nextLocal)
  );

  return updatedItem;
}

  // Toggle Active/Disabled status
  static async toggleActiveStatus(id: string, isActive: boolean): Promise<void> {
    await this.updateFood(id, { isActive });
  }

  // Delete user custom food locally
static async deleteFood(id: string): Promise<boolean> {
  const currentLocal = initializeLocalStorage();

  const food = currentLocal.find((item) => item.id === id);

  // لا نحذف طعامًا رسميًا من خلال مسار المستخدم العادي
  if (food?.isOfficial) {
    console.warn('Official foods cannot be deleted locally.');
    return false;
  }

  const updated = currentLocal.filter((item) => item.id !== id);

  localStorage.setItem(
    LOCAL_FOODS_STORAGE_KEY,
    JSON.stringify(updated)
  );

  return true;
}

  // Toggle favorite ID
  static toggleFavorite(foodId: string, isFav?: boolean): string[] {
    const current = getFavoriteIds();
    let updated: string[];
    const exists = current.includes(foodId);

    if (isFav !== undefined) {
      updated = isFav ? [...new Set([...current, foodId])] : current.filter((id) => id !== foodId);
    } else {
      updated = exists ? current.filter((id) => id !== foodId) : [...current, foodId];
    }

    saveFavoriteIds(updated);

    // Update local cache favorite state
    const currentLocal = initializeLocalStorage();
    const nextLocal = currentLocal.map((item) => {
      if (item.id === foodId) {
        return { ...item, isFavorite: updated.includes(foodId) };
      }
      return item;
    });
    localStorage.setItem(LOCAL_FOODS_STORAGE_KEY, JSON.stringify(nextLocal));

    return updated;
  }

  // Purge all non-admin / user-added foods while keeping admin-added and official foods intact
  static async purgeUserAddedFoods(): Promise<FoodItem[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('foods')
          .delete()
          .eq('is_official', false)
          .neq('created_by', 'system_admin')
          .neq('created_by', 'admin');
      } catch (e) {
        console.warn('Failed to delete user foods from Supabase:', e);
      }
    }

    try {
      const stored = localStorage.getItem(LOCAL_FOODS_STORAGE_KEY);
      let existingList: FoodItem[] = [];
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          existingList = parsed;
        }
      }

      // 1. Identify all admin/official foods from existing local storage
      const adminAddedFoods = existingList.filter(
        (f) =>
          f.isOfficial === true ||
          f.createdBy === 'system_admin' ||
          f.createdBy === 'admin' ||
          f.isVerified === true ||
          !f.createdBy
      );

      // 2. Build map starting with default built-in official database
      const foodsMap = new Map<string, FoodItem>();
      const favorites = getFavoriteIds();

      FOODS_DATABASE.forEach((df) => {
        foodsMap.set(df.id, {
          ...df,
          description: df.description || '',
          servingUnit: df.servingUnit || 'جرام',
          isOfficial: true,
          isActive: df.isActive !== undefined ? df.isActive : true,
          isVerified: true,
          createdBy: df.createdBy || 'system_admin',
          createdAt: df.createdAt || new Date().toISOString(),
          isFavorite: favorites.includes(df.id),
        });
      });

      // 3. Add/Overwrite with all admin-created or admin-edited foods
      adminAddedFoods.forEach((f) => {
        foodsMap.set(f.id, {
          ...f,
          isOfficial: true,
          isVerified: true,
          createdBy: 'system_admin',
          isFavorite: favorites.includes(f.id),
        });
      });

      const preservedFoods = Array.from(foodsMap.values());
      localStorage.setItem(LOCAL_FOODS_STORAGE_KEY, JSON.stringify(preservedFoods));
      return preservedFoods;
    } catch (e) {
      console.warn('Error purging user-added foods from local storage:', e);
    }

    // Fallback: initialize default official database
    return initializeLocalStorage();
  }

  // Import CSV batch system
  static async importFromCSV(
    csvText: string,
    isOfficial: boolean = false
  ): Promise<CsvImportResult> {
    const result: CsvImportResult = {
      totalProcessed: 0,
      insertedCount: 0,
      skippedDuplicatesCount: 0,
      invalidRowsCount: 0,
      errors: [],
      importedFoods: [],
    };

    if (!csvText || !csvText.trim()) {
      result.errors.push('محتوى ملف CSV فارغ');
      return result;
    }

    const delimiter = detectDelimiter(csvText);
    const rawLines = csvText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

    if (rawLines.length === 0) {
      result.errors.push('لم يتم العثور على أسطر صالحة في ملف CSV');
      return result;
    }

    const existingFoods = await this.getFoods();

    // Parse header to map columns
    const firstLineCells = parseCsvLine(rawLines[0], delimiter);
    const colMap = {
      nameAr: -1,
      nameEn: -1,
      category: -1,
      servingSize: -1,
      servingUnit: -1,
      calories: -1,
      protein: -1,
      carbs: -1,
      fat: -1,
      fiber: -1,
      sugar: -1,
      sodium: -1,
    };

    let hasHeader = false;
    firstLineCells.forEach((cell, idx) => {
      const lower = cell.toLowerCase().trim();
      if (/اسم_?الطعام|اسم|name_ar|namear|title_ar|food_name/i.test(lower) && colMap.nameAr === -1) {
        colMap.nameAr = idx;
        hasHeader = true;
      } else if (/english|name_en|nameen|اسم_?انجليزي|اسم_?بالانجليزية|title_en/i.test(lower) && colMap.nameEn === -1) {
        colMap.nameEn = idx;
        hasHeader = true;
      } else if (/تصنيف|القسم|قسم|category|category_id/i.test(lower) && colMap.category === -1) {
        colMap.category = idx;
        hasHeader = true;
      } else if (/حجم|حصة|حجم_?الحصة|serving_size|serving|ref|reference|weight|وزن/i.test(lower) && colMap.servingSize === -1) {
        colMap.servingSize = idx;
        hasHeader = true;
      } else if (/وحدة|unit|serving_unit/i.test(lower) && colMap.servingUnit === -1) {
        colMap.servingUnit = idx;
        hasHeader = true;
      } else if (/سعرات|سعرة|calories|cal|kcal/i.test(lower) && colMap.calories === -1) {
        colMap.calories = idx;
        hasHeader = true;
      } else if (/بروتين|protein/i.test(lower) && colMap.protein === -1) {
        colMap.protein = idx;
        hasHeader = true;
      } else if (/كربوهيدرات|كارب|carbs|carbohydrates/i.test(lower) && colMap.carbs === -1) {
        colMap.carbs = idx;
        hasHeader = true;
      } else if (/دهون|fat|fats/i.test(lower) && colMap.fat === -1) {
        colMap.fat = idx;
        hasHeader = true;
      } else if (/ألياف|الياف|fiber|fibers/i.test(lower) && colMap.fiber === -1) {
        colMap.fiber = idx;
        hasHeader = true;
      } else if (/سكر|sugar|sugars/i.test(lower) && colMap.sugar === -1) {
        colMap.sugar = idx;
        hasHeader = true;
      } else if (/صوديوم|sodium/i.test(lower) && colMap.sodium === -1) {
        colMap.sodium = idx;
        hasHeader = true;
      }
    });

    const startIndex = hasHeader ? 1 : 0;

    for (let i = startIndex; i < rawLines.length; i++) {
      const row = parseCsvLine(rawLines[i], delimiter);
      if (row.length === 0 || (row.length === 1 && !row[0])) continue;

      let nameAr = '';
      let nameEn = '';
      let categoryRaw = '';
      let servingSize = 100;
      let servingUnit = 'جرام';
      let calories = 0;
      let protein = 0;
      let carbs = 0;
      let fat = 0;
      let fiber = 0;
      let sugar = 0;
      let sodium = 0;

      if (hasHeader && colMap.nameAr !== -1) {
        nameAr = row[colMap.nameAr] || '';
        nameEn = colMap.nameEn !== -1 ? row[colMap.nameEn] || '' : '';
        categoryRaw = colMap.category !== -1 ? row[colMap.category] || '' : '';
        servingSize = colMap.servingSize !== -1 ? safeParseNumber(row[colMap.servingSize], 100) : 100;
        servingUnit = colMap.servingUnit !== -1 ? (row[colMap.servingUnit] || 'جرام') : 'جرام';
        calories = colMap.calories !== -1 ? safeParseNumber(row[colMap.calories], 0) : 0;
        protein = colMap.protein !== -1 ? safeParseNumber(row[colMap.protein], 0) : 0;
        carbs = colMap.carbs !== -1 ? safeParseNumber(row[colMap.carbs], 0) : 0;
        fat = colMap.fat !== -1 ? safeParseNumber(row[colMap.fat], 0) : 0;
        fiber = colMap.fiber !== -1 ? safeParseNumber(row[colMap.fiber], 0) : 0;
        sugar = colMap.sugar !== -1 ? safeParseNumber(row[colMap.sugar], 0) : 0;
        sodium = colMap.sodium !== -1 ? safeParseNumber(row[colMap.sodium], 0) : 0;
      } else {
        // Fallback positional indexing
        nameAr = row[0] || '';
        const isSecondColCategory =
          OFFICIAL_CATEGORIES.some((c) => c.id === row[1]?.toLowerCase() || c.nameAr === row[1]) ||
          normalizeCategory(row[1]) !== 'other';

        if (isSecondColCategory) {
          categoryRaw = row[1] || '';
          servingSize = safeParseNumber(row[2], 100);
          servingUnit = row[3] || 'جرام';
          calories = safeParseNumber(row[4], 0);
          protein = safeParseNumber(row[5], 0);
          carbs = safeParseNumber(row[6], 0);
          fat = safeParseNumber(row[7], 0);
          fiber = safeParseNumber(row[8], 0);
          sugar = safeParseNumber(row[9], 0);
          sodium = safeParseNumber(row[10], 0);
        } else {
          nameEn = row[1] || '';
          categoryRaw = row[2] || '';
          servingSize = safeParseNumber(row[3], 100);
          servingUnit = row[4] || 'جرام';
          calories = safeParseNumber(row[5], 0);
          protein = safeParseNumber(row[6], 0);
          carbs = safeParseNumber(row[7], 0);
          fat = safeParseNumber(row[8], 0);
          fiber = safeParseNumber(row[9], 0);
          sugar = safeParseNumber(row[10], 0);
          sodium = safeParseNumber(row[11], 0);
        }
      }

      result.totalProcessed++;

      if (!nameAr.trim()) {
        result.invalidRowsCount++;
        result.errors.push(`سطر ${i + 1}: اسم الطعام غير مكتوب`);
        continue;
      }

      if (servingSize <= 0) servingSize = 100;
      const category = normalizeCategory(categoryRaw);

      // Check Duplicate
      const dupCheck = await this.checkDuplicate(nameAr, nameEn, [
        ...existingFoods,
        ...result.importedFoods,
      ]);

      if (dupCheck.exactMatch) {
        result.skippedDuplicatesCount++;
        result.errors.push(`تم تجاوز السطر ${i + 1} (${nameAr}): مكرر بالفعل في قاعدة البيانات`);
        continue;
      }

      const foodData: Omit<FoodItem, 'id'> = {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        category,
        referenceAmountGrams: servingSize,
        servingUnit: servingUnit.trim() || 'جرام',
        caloriesPerGram: calories / servingSize,
        proteinPerGram: protein / servingSize,
        carbPerGram: carbs / servingSize,
        fatPerGram: fat / servingSize,
        fiberPerGram: fiber / servingSize,
        sugarPerGram: sugar / servingSize,
        sodiumPerGram: sodium / servingSize,
        isOfficial,
        isActive: true,
        isVerified: true,
      };

      try {
        const added = await this.addFood(foodData, isOfficial, isOfficial ? 'system_admin' : undefined);
        result.insertedCount++;
        result.importedFoods.push(added);
      } catch (e: any) {
        result.invalidRowsCount++;
        result.errors.push(`سطر ${i + 1} (${nameAr}): فشل الحفظ - ${e.message || 'خطأ غير معروف'}`);
      }
    }

    return result;
  }

  // Export database to CSV string
  static exportToCSV(foods: FoodItem[]): string {
    const headers = [
      'اسم الطعام',
      'التصنيف',
      'حجم الحصة',
      'وحدة القياس',
      'السعرات',
      'البروتين',
      'الكربوهيدرات',
      'الدهون',
      'الألياف',
      'السكر',
      'الصوديوم (mg)',
      'نوع الطعام (معتمد/خاص)',
    ];

    const rows = foods.map((f) => {
      const ref = f.referenceAmountGrams || 100;
      const cal = Math.round((f.caloriesPerGram || 0) * ref * 10) / 10;
      const p = Math.round((f.proteinPerGram || 0) * ref * 10) / 10;
      const c = Math.round((f.carbPerGram || 0) * ref * 10) / 10;
      const fat = Math.round((f.fatPerGram || 0) * ref * 10) / 10;
      const fiber = f.fiberPerGram ? Math.round(f.fiberPerGram * ref * 10) / 10 : 0;
      const sugar = f.sugarPerGram ? Math.round(f.sugarPerGram * ref * 10) / 10 : 0;
      const sodium = f.sodiumPerGram ? Math.round(f.sodiumPerGram * ref * 10) / 10 : 0;

      const catObj = OFFICIAL_CATEGORIES.find((cat) => cat.id === f.category);
      const catName = catObj ? catObj.nameAr : f.category;

      return [
        `"${f.nameAr.replace(/"/g, '""')}"`,
        `"${catName}"`,
        ref,
        `"${f.servingUnit || 'جرام'}"`,
        cal,
        p,
        c,
        fat,
        fiber,
        sugar,
        sodium,
        f.isOfficial ? 'معتمد (رسمي)' : 'خاص بالمستخدم',
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }
}
