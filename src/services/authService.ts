import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDatabase } from '../lib/db';

export interface UserSession {
  id: string;
  email?: string;
  isAnonymous: boolean;
  createdAt: string;
}

const ACTIVE_USER_KEY = 'powermeah_active_user_session';

export class AuthService {
  private static currentUser: UserSession | null = null;
  private static listeners: Array<(user: UserSession) => void> = [];

  // Initialize active user session (Local Guest or Supabase Auth User)
  static async initSession(): Promise<UserSession> {
    // 1. Check Supabase active session if configured
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const user: UserSession = {
            id: session.user.id,
            email: session.user.email,
            isAnonymous: false,
            createdAt: session.user.created_at || new Date().toISOString(),
          };
          this.setCurrentUser(user);
          return user;
        }
      } catch (e) {
        console.warn('Supabase auth check failed:', e);
      }
    }

    // 2. Check cached local user session
    try {
      const stored = localStorage.getItem(ACTIVE_USER_KEY);
      if (stored) {
        const parsed: UserSession = JSON.parse(stored);
        this.setCurrentUser(parsed);
        return parsed;
      }
    } catch (e) {
      console.warn('Error reading active user session:', e);
    }

    // 3. Fallback: Create or retrieve persistent offline guest account
    let guestId = localStorage.getItem('powermeah_guest_id');
    if (!guestId) {
      guestId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      localStorage.setItem('powermeah_guest_id', guestId);
    }

    const guestUser: UserSession = {
      id: guestId,
      email: 'زائر_محلي@powermeah.local',
      isAnonymous: true,
      createdAt: new Date().toISOString(),
    };

    this.setCurrentUser(guestUser);
    return guestUser;
  }

  static getCurrentUser(): UserSession {
    if (!this.currentUser) {
      const guestId = localStorage.getItem('powermeah_guest_id') || `guest_default`;
      this.currentUser = {
        id: guestId,
        email: 'زائر_محلي@powermeah.local',
        isAnonymous: true,
        createdAt: new Date().toISOString(),
      };
    }
    return this.currentUser;
  }

  private static setCurrentUser(user: UserSession) {
    this.currentUser = user;
    try {
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to save user session:', e);
    }
    this.listeners.forEach((fn) => fn(user));
  }

  static onAuthStateChange(callback: (user: UserSession) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((fn) => fn !== callback);
    };
  }

  // Sign up with Supabase Email/Password
  static async signUp(email: string, pass: string): Promise<{ user?: UserSession; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'اتصال Supabase غير مهيأ. يرجى تزويد VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: pass,
      });

      if (error) return { error: error.message };

      if (data.user) {
        const user: UserSession = {
          id: data.user.id,
          email: data.user.email,
          isAnonymous: false,
          createdAt: new Date().toISOString(),
        };
        this.setCurrentUser(user);
        return { user };
      }
      return { error: 'لم يتم إنشاء الحساب، يرجى إعادة المحاولة.' };
    } catch (e: any) {
      return { error: e.message || 'خطأ في عملية التسجيل' };
    }
  }

  // Sign in with Supabase Email/Password
  static async signIn(email: string, pass: string): Promise<{ user?: UserSession; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'اتصال Supabase غير مهيأ. يرجى تزويد مفاتيح VITE_SUPABASE في .env' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password: pass,
});

console.log('SUPABASE SIGN IN DEBUG:', {
  hasSession: !!data.session,
  hasUser: !!data.user,
  userId: data.user?.id,
  error: error?.message,
});

if (error) return { error: error.message };
      if (error) return { error: error.message };

      if (data.user && data.session) {
  const user: UserSession = {
    id: data.user.id,
    email: data.user.email,
    isAnonymous: false,
    createdAt: new Date().toISOString(),
  };

  this.setCurrentUser(user);
  return { user };
}

if (data.user && !data.session) {
  return {
    error: 'تم إنشاء الحساب. افتح بريدك الإلكتروني وأكد الحساب أولًا، ثم سجّل الدخول.',
  };
}

return {
  error: 'لم يتم إنشاء الحساب، يرجى إعادة المحاولة.',
};
      return { error: 'فشل تسجيل الدخول' };
    } catch (e: any) {
      return { error: e.message || 'خطأ في تسجيل الدخول' };
    }
  }

  // Sign Out
  static async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Supabase signout exception:', e);
      }
    }

    // Switch back to offline guest session
    localStorage.removeItem(ACTIVE_USER_KEY);
    await this.initSession();
  }

  // Account Deletion ("حذف الحساب")
  static async deleteAccount(): Promise<{ success: boolean; message?: string }> {
    const user = this.getCurrentUser();
    const userId = user.id;

    // 1. Delete Cloud Data from Supabase if configured
    if (isSupabaseConfigured && supabase && !user.isAnonymous) {
      try {
        await supabase.from('profiles').delete().eq('user_id', userId);
        await supabase.from('meals').delete().eq('user_id', userId);
        await supabase.from('meal_items').delete().eq('user_id', userId);
        await supabase.from('daily_nutrition').delete().eq('user_id', userId);
        await supabase.from('weight_history').delete().eq('user_id', userId);
        await supabase.from('custom_foods').delete().eq('user_id', userId);
        await supabase.from('favorites').delete().eq('user_id', userId);
        await supabase.from('user_settings').delete().eq('user_id', userId);
        await supabase.from('sync_queue').delete().eq('user_id', userId);
      } catch (e) {
        console.warn('Failed to delete cloud records:', e);
      }
    }

    // 2. Delete Local IndexedDB records for current user
    try {
      const db = await getDatabase();
      const tx = db.transaction(
        ['profiles', 'meals', 'meal_items', 'daily_tracking', 'weight_history', 'favorites', 'user_settings', 'sync_queue'],
        'readwrite'
      );

      await tx.objectStore('profiles').delete(userId);
      await tx.objectStore('user_settings').delete(userId);

      // Clean indexed items for user
      const deleteByUserIndex = async (storeName: any) => {
        const store = tx.objectStore(storeName);
        const index = store.index('by-user');
        let cursor = await index.openCursor(userId);
        while (cursor) {
          await cursor.delete();
          cursor = await cursor.continue();
        }
      };

      await deleteByUserIndex('meals');
      await deleteByUserIndex('meal_items');
      await deleteByUserIndex('daily_tracking');
      await deleteByUserIndex('weight_history');
      await deleteByUserIndex('favorites');
      await deleteByUserIndex('sync_queue');

      await tx.done;
    } catch (e) {
      console.warn('Error purging local DB on account deletion:', e);
    }

    // 3. Clear auth tokens & reinitialize clean guest user
    localStorage.removeItem(ACTIVE_USER_KEY);
    localStorage.removeItem('powermeah_guest_id');
    await this.initSession();

    return { success: true, message: 'تم حذف الحساب وكافة البيانات المحلية والسحابية بنجاح' };
  }
}
