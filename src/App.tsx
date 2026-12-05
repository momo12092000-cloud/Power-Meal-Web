import React, { useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  FoodItem,
  DailyTracking,
  WeightEntry,
  MealFoodLog,
  SportsActivity,
} from './types';
import { FoodRepositoryService } from './services/foodRepository';
import { ActivityRepositoryService } from './services/activityRepository';
import { calculateNutrition } from './services/nutritionCalculator';
import { AuthService, UserSession } from './services/authService';
import { SyncEngineService } from './services/syncEngine';
import { UserRepositoryService } from './services/userRepository';
import { Analytics } from '@vercel/analytics/react';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { TermsOfServiceView } from './components/TermsOfServiceView';
// Components
import { Header } from './components/Header';
import { NetworkSyncBar } from './components/NetworkSyncBar';
import { AuthModal } from './components/AuthModal';
import { Splash } from './components/Splash';
import { Onboarding } from './components/Onboarding';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { CalculationDetailsModal } from './components/CalculationDetailsModal';
import { HomeDashboard } from './components/HomeDashboard';
import { MealsPlanner } from './components/MealsPlanner';
import { FoodDatabaseView } from './components/FoodDatabaseView';
import { SportsActivityDatabaseView } from './components/SportsActivityDatabaseView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { BottomNav, NavTab } from './components/BottomNav';
import { AddFoodModal } from './components/AddFoodModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { Database, Dumbbell } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  gender: 'male',
  weightKg: 0,
  bodyFatPercentage: 0,
  activityId: '',
  goalMode: 'deficit',
  goalAdjustment: -500,
  isOnboarded: false,
};

export default function App() {
  // Active User Session & Auth Modal
  const [currentUser, setCurrentUser] = useState<UserSession>(AuthService.getCurrentUser());
  const isUserAuthenticated = !!currentUser?.email;
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // Admin Mode State
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);

  // Splash & Onboarding states
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    return !localStorage.getItem('suaratuk_splash_seen_v1');
  });
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  // User Profile State
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  // Central Databases State
  const [foodsList, setFoodsList] = useState<FoodItem[]>([]);
  const [activitiesList, setActivitiesList] = useState<SportsActivity[]>([]);
  const [databaseSubTab, setDatabaseSubTab] = useState<'foods' | 'activities'>('foods');

  // Daily Tracking State
  const todayKey = new Date().toISOString().split('T')[0];
  const [dailyTracking, setDailyTracking] = useState<DailyTracking>({
    date: todayKey,
    waterConsumedMl: 1250,
    workoutDurationMinutes: 60,
    workoutHydrationConsumedMl: 500,
    meals: { 1: [], 2: [], 3: [], 4: [], 5: [] },
  });

  // Weight History State
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);

  // UI Navigation
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showCalculationDetails, setShowCalculationDetails] = useState<boolean>(false);
  const [selectedFoodForAdd, setSelectedFoodForAdd] = useState<{
    food: FoodItem;
    mealId?: number;
  } | null>(null);

  // Initialize Auth & Sync Engines on Mount
  useEffect(() => {
    SyncEngineService.init();

    AuthService.initSession().then((user) => {
      setCurrentUser(user);
    });

    const unsubAuth = AuthService.onAuthStateChange((user) => {
      setCurrentUser(user);
    });

    return () => {
      unsubAuth();
    };
  }, []);

  // Load User Isolated Data from Room/IndexedDB for Current User ID
  const loadUserData = useCallback(async (userId: string) => {
    try {
      // 1. Profile
      const savedProfile = await UserRepositoryService.getProfile(userId);
      if (savedProfile) {
        setProfile(savedProfile);
      } else {
        setProfile(DEFAULT_PROFILE);
      }

      // 2. Daily Tracking
      const tracking = await UserRepositoryService.getDailyTracking(userId, todayKey);
      setDailyTracking(tracking);

      // 3. Weight History
      const history = await UserRepositoryService.getWeightHistory(userId);
      setWeightHistory(history);
    } catch (e) {
      console.warn('Error loading isolated user data:', e);
    }
  }, [todayKey]);

  useEffect(() => {
    loadUserData(currentUser.id);
  }, [currentUser.id, loadUserData]);

  // Load Central Food Database
 const loadCentralFoods = useCallback(async () => {
  try {
    const items = await FoodRepositoryService.getFoods(currentUser.id);
    setFoodsList(items);
  } catch (e) {
    console.warn('Failed to load foods:', e);
  }
}, [currentUser.id]);

  // Load Central Sports Activities Database
  const loadCentralActivities = useCallback(async () => {
    try {
      const items = await ActivityRepositoryService.getActivities(true);
      setActivitiesList(items);
    } catch (e) {
      console.warn('Failed to load sports activities:', e);
    }
  }, []);

  useEffect(() => {
    loadCentralFoods();
    loadCentralActivities();
  }, [loadCentralFoods, loadCentralActivities]);

  // Calculate nutrition results using loaded dynamic activities
  const calculation = calculateNutrition(profile, activitiesList);

  // Handlers
 const handleFinishSplash = () => {
  localStorage.setItem('suaratuk_splash_seen_v1', 'true');
  setShowSplash(false);

  if (!isUserAuthenticated) {
    setShowAuthModal(true);
    return;
  }

  if (!profile.isOnboarded) {
    setShowOnboarding(true);
  }
};

  const handleFinishOnboarding = () => {
    setShowOnboarding(false);
    setShowProfileModal(true);
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    const updatedProfile = { ...updated, isOnboarded: true };
    setProfile(updatedProfile);
    setShowProfileModal(false);

    // Save to local Room IndexedDB and queue sync
    await UserRepositoryService.saveProfile(currentUser.id, updatedProfile);
  };

  const handleToggleFavoriteFood = async (foodId: string) => {
    await UserRepositoryService.toggleFavorite(currentUser.id, foodId);
    await FoodRepositoryService.toggleFavorite(foodId);
    loadCentralFoods();
  };

  const handleAddFoodToMeal = async (mealId: number, foodLog: MealFoodLog) => {
    // Local State Update
    setDailyTracking((prev) => {
      const currentMealFoods = prev.meals[mealId] || [];
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [mealId]: [...currentMealFoods, foodLog],
        },
      };
    });
    setSelectedFoodForAdd(null);

    // Persist in Room IndexedDB & Queue Sync
    await UserRepositoryService.saveMealFoodLog(currentUser.id, todayKey, mealId, foodLog);
  };

  const handleRemoveFoodFromMeal = async (mealId: number, foodLogId: string) => {
    setDailyTracking((prev) => {
      const currentMealFoods = prev.meals[mealId] || [];
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [mealId]: currentMealFoods.filter((item) => item.id !== foodLogId),
        },
      };
    });

    // Delete from Room IndexedDB & Queue Sync
    await UserRepositoryService.deleteMealFoodLog(currentUser.id, todayKey, mealId, foodLogId);
  };

  const handleQuickAddFood = (mealId: number, food: FoodItem, quantityGrams: number) => {
    const pPerG = food.proteinPerGram;
    const cPerG = food.carbPerGram;
    const fPerG = food.fatPerGram;

    const calcProt = Math.round(pPerG * quantityGrams * 10) / 10;
    const calcCarb = Math.round(cPerG * quantityGrams * 10) / 10;
    const calcFat = Math.round(fPerG * quantityGrams * 10) / 10;
    const calcCal = Math.round((calcProt * 4) + (calcCarb * 4) + (calcFat * 9));

    const foodLog: MealFoodLog = {
      id: `quick_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      foodId: food.id,
      foodNameAr: food.nameAr,
      quantityGrams,
      calculatedProtein: calcProt,
      calculatedCarbs: calcCarb,
      calculatedFat: calcFat,
      calculatedCalories: calcCal,
    };

    handleAddFoodToMeal(mealId, foodLog);
  };

  const handleAddWater = async (amountMl: number) => {
    const newTotal = dailyTracking.waterConsumedMl + amountMl;
    setDailyTracking((prev) => ({
      ...prev,
      waterConsumedMl: newTotal,
    }));

    await UserRepositoryService.saveDailyTracking(currentUser.id, todayKey, {
      waterConsumedMl: newTotal,
    });
  };

  const handleAddWeightEntry = async (newWeight: number, note?: string) => {
    const entry = await UserRepositoryService.addWeightEntry(currentUser.id, {
      date: todayKey,
      weightKg: newWeight,
      note,
    });

    setWeightHistory((prev) => [entry, ...prev]);

    // Update Profile Weight
    const updatedProfile = { ...profile, weightKg: newWeight };
    setProfile(updatedProfile);
    await UserRepositoryService.saveProfile(currentUser.id, updatedProfile);
  };

  const handleResetData = async () => {
    // 1. Delete user account tracking and profile data
    await AuthService.deleteAccount();

    // 2. Purge user-added foods while preserving admin-added and official foods
    const adminFoods = await FoodRepositoryService.purgeUserAddedFoods();

    // 3. Reset local React state
    setProfile(DEFAULT_PROFILE);
    setFoodsList(adminFoods);
    setDailyTracking({
      date: todayKey,
      waterConsumedMl: 0,
      workoutDurationMinutes: 60,
      workoutHydrationConsumedMl: 0,
      meals: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    });
    setWeightHistory([]);

    // 4. Reload user session data and central databases
    const activeUser = AuthService.getCurrentUser();
    setCurrentUser(activeUser);
    await loadUserData(activeUser.id);
    await loadCentralFoods();
    await loadCentralActivities();
  };
  // SEO metadata for each page
useEffect(() => {
  const path = window.location.pathname;

  const seoData: Record<
    string,
    { title: string; description: string }
  > = {
    '/privacy-policy': {
      title: 'سياسة الخصوصية | Power Meal',
      description:
        'تعرف على كيفية تعامل Power Meal مع بيانات المستخدمين والخصوصية والتخزين المحلي والمزامنة والإعلانات.',
    },
    '/terms': {
      title: 'الشروط والأحكام | Power Meal',
      description:
        'اطلع على شروط وأحكام استخدام موقع وتطبيق Power Meal ومعلومات الاستخدام والمسؤولية والبيانات.',
    },
    '/about': {
      title: 'عن Power Meal | حساب السعرات وتنظيم الوجبات',
      description:
        'تعرف على Power Meal وأدواته لمتابعة السعرات والماكروز والوجبات والمياه والنشاط الرياضي.',
    },
    '/contact': {
      title: 'تواصل معنا | Power Meal',
      description:
        'تواصل مع فريق Power Meal للدعم الفني والاستفسارات والخصوصية والاقتراحات والتعاون.',
    },
  };

  const currentSeo = seoData[path];

  if (!currentSeo) return;

  document.title = currentSeo.title;

  let descriptionMeta = document.querySelector(
    'meta[name="description"]'
  ) as HTMLMetaElement | null;

  if (!descriptionMeta) {
    descriptionMeta = document.createElement('meta');
    descriptionMeta.name = 'description';
    document.head.appendChild(descriptionMeta);
  }

  descriptionMeta.content = currentSeo.description;
}, []);

// Render legal pages
if (window.location.pathname === '/privacy-policy') {
  return <PrivacyPolicyView />;
}

if (window.location.pathname === '/terms') {
  return <TermsOfServiceView />;
}

if (window.location.pathname === '/about') {
  return <AboutView />;
}
if (window.location.pathname === '/contact') {
  return <ContactView />;
}
  // Render splash or onboarding first if active
  if (showSplash) {
    return <Splash onFinish={handleFinishSplash} />;
  }

  if (showOnboarding) {
    return <Onboarding onComplete={handleFinishOnboarding} />;
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] font-['Tajawal',sans-serif] select-none dir-rtl">
      {/* Network & Sync Status Bar */}
      <NetworkSyncBar
        onOpenAuthModal={() => setShowAuthModal(true)}
        isAdmin={isAdmin}
        onOpenAdminModal={() => {
          if (isAdmin) {
            setIsAdmin(false);
          } else {
            setShowAdminModal(true);
          }
        }}
      />

      {/* Main App Header */}
      <Header
        profile={profile}
        calculation={calculation}
        onOpenDetails={() => setShowCalculationDetails(true)}
        onOpenProfile={() => setActiveTab('profile')}
      />

      {/* Main View Area */}
      <main className="max-w-md mx-auto p-4 transition-all duration-300">
        {activeTab === 'dashboard' && (
          <HomeDashboard
            profile={profile}
            calculation={calculation}
            dailyTracking={dailyTracking}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onOpenDetails={() => setShowCalculationDetails(true)}
            onAddWater={handleAddWater}
            onSelectMealForAddFood={() => {
              setActiveTab('foods');
            }}
          />
        )}

        {activeTab === 'meals' && (
          <MealsPlanner
            profile={profile}
            calculation={calculation}
            mealsData={dailyTracking.meals}
            onAddFoodToMeal={() => {
              setActiveTab('foods');
            }}
            onRemoveFoodFromMeal={handleRemoveFoodFromMeal}
            onQuickAddFood={handleQuickAddFood}
          />
        )}

        {activeTab === 'foods' && (
          <div className="space-y-4">
            {/* Database Switcher Navigation */}
            <div className="bg-slate-200/90 p-1 rounded-2xl flex items-center gap-1.5 shadow-sm text-xs font-black">
              <button
                type="button"
                onClick={() => setDatabaseSubTab('foods')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  databaseSubTab === 'foods'
                    ? 'bg-[#0B132B] text-white shadow-md'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Database className="w-4 h-4 text-[#84CC16]" />
                <span>قاعدة الأطعمة ({foodsList.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setDatabaseSubTab('activities')}
                className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  databaseSubTab === 'activities'
                    ? 'bg-[#0B132B] text-white shadow-md'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Dumbbell className="w-4 h-4 text-[#84CC16]" />
                <span>قاعدة الأنشطة ({activitiesList.length})</span>
              </button>
            </div>

            {databaseSubTab === 'foods' ? (
              <FoodDatabaseView
                foodsList={foodsList}
                onReloadFoods={loadCentralFoods}
                onToggleFavorite={handleToggleFavoriteFood}
                onSelectFoodToAdd={(food) => setSelectedFoodForAdd({ food, mealId: 1 })}
                isAdmin={isAdmin}
                setIsAdmin={setIsAdmin}
                onOpenAdminModal={() => setShowAdminModal(true)}
                userId={currentUser.id}
              />
            ) : (
              <SportsActivityDatabaseView
                activitiesList={activitiesList}
                onReloadActivities={loadCentralActivities}
                isAdmin={isAdmin}
                onOpenAdminModal={() => setShowAdminModal(true)}
              />
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <ProgressView
            profile={profile}
            calculation={calculation}
            weightHistory={weightHistory}
            onAddWeightEntry={handleAddWeightEntry}
            userId={currentUser.id}
            dailyTracking={dailyTracking}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            calculation={calculation}
            onEditProfile={() => setShowProfileModal(true)}
            onResetData={handleResetData}
            onOpenAuthModal={() => setShowAuthModal(true)}
            activitiesList={activitiesList}
          />
        )}
      </main>
      
{/* Footer */}
<footer className="max-w-md mx-auto px-4 pb-28 pt-4 text-center">
  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
    <div className="text-sm font-black text-[#0B132B]">
      Power Meal
    </div>

    <p className="text-[11px] text-slate-400 mt-1">
      التغذية والوجبات واللياقة في مكان واحد
    </p>

    <div className="flex items-center justify-center gap-3 mt-3 text-[11px]">
      <a
  href="/privacy-policy"
  className="text-[#16A085] hover:underline font-bold"
>
  سياسة الخصوصية
</a>

<span className="text-slate-300">|</span>

<a
  href="/terms"
  className="text-[#16A085] hover:underline font-bold"
>
  الشروط والأحكام
</a>
<span className="text-slate-300">|</span>

<a
  href="/about"
  className="text-[#16A085] hover:underline font-bold"
>
  عن Power Meal
</a>

<span className="text-slate-300">|</span>

<a
  href="/contact"
  className="text-slate-500 hover:text-[#16A085] font-bold"
>
  تواصل معنا
</a>
    </div>

    <div className="text-[10px] text-slate-400 mt-3">
      © 2026 Power Meal
    </div>
  </div>
</footer>

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onFloatingAddClick={() => setActiveTab('foods')}
      />

      {/* Modals */}
      {showAdminModal && (
        <AdminLoginModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          onSuccess={() => setIsAdmin(true)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          currentUser={currentUser}
        />
      )}

      {showProfileModal && (
        <ProfileSetupModal
          currentProfile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
          isInitialSetup={!profile.isOnboarded}
          activitiesList={activitiesList}
        />
      )}

      {showCalculationDetails && (
        <CalculationDetailsModal
          profile={profile}
          calculation={calculation}
          onClose={() => setShowCalculationDetails(false)}
          activitiesList={activitiesList}
        />
      )}

      {selectedFoodForAdd && (
        <AddFoodModal
          food={selectedFoodForAdd.food}
          defaultMealId={selectedFoodForAdd.mealId || 1}
          onAdd={handleAddFoodToMeal}
          onClose={() => setSelectedFoodForAdd(null)}
        />
      )}
      <Analytics />
    </div>
  );
}
