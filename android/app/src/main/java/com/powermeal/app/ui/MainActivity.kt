package com.powermeal.app.ui

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.powermeal.app.PowerMealApplication
import com.powermeal.app.data.local.entity.FavoriteEntity
import com.powermeal.app.data.local.entity.FoodEntity
import com.powermeal.app.data.local.entity.ProfileEntity
import com.powermeal.app.data.local.entity.SyncQueueEntity
import com.powermeal.app.data.repository.*
import com.powermeal.app.domain.calculator.NutritionCalculatorEngine
import com.powermeal.app.domain.model.*
import com.powermeal.app.ui.components.AddEditFoodModalDialog
import com.powermeal.app.ui.components.AddFoodModalDialog
import com.powermeal.app.ui.navigation.Screen
import com.powermeal.app.ui.screens.*
import com.powermeal.app.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            PowerMealTheme {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    PowerMealApp()
                }
            }
        }
    }
}

@Composable
fun PowerMealApp() {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val database = PowerMealApplication.instance.database

    val authRepo = remember { AuthRepository(context, database) }
    val syncRepo = remember { SyncRepository(database, authRepo) }
    val mealRepo = remember { MealRepository(database) }
    val weightRepo = remember { WeightRepository(database) }

    var userSession by remember { mutableStateOf(authRepo.getCurrentUser()) }
    var selectedScreen by remember { mutableStateOf<Screen>(Screen.Home) }

    // State bindings from Room flows
    var currentProfile by remember { mutableStateOf<UserProfile?>(null) }
    var activeFoods by remember { mutableStateOf<List<FoodItem>>(emptyList()) }
    var activeActivities by remember { mutableStateOf<List<SportsActivity>>(emptyList()) }
    var favorites by remember { mutableStateOf<Set<String>>(emptySet()) }
    var weightHistory by remember { mutableStateOf<List<WeightEntry>>(emptyList()) }
    var weeklyCalories by remember { mutableStateOf<Map<String, Double>>(emptyMap()) }
    var mealLogsMap by remember { mutableStateOf<Map<Int, List<MealFoodLog>>>(emptyMap()) }

    // Dialog state
    var foodForMealDialog by remember { mutableStateOf<FoodItem?>(null) }
    var defaultMealIdForDialog by remember { mutableStateOf(1) }
    var isAddEditFoodOpen by remember { mutableStateOf(false) }
    var isAuthLoading by remember { mutableStateOf(false) }
    var authError by remember { mutableStateOf<String?>(null) }

    // Refresh Room data upon active user
    LaunchedEffect(userSession.userId) {
        // Observe Profile
        database.profileDao().getProfileFlow(userSession.userId).collectLatest { entity ->
            currentProfile = if (entity != null) {
                UserProfile(
                    name = entity.name,
                    gender = if (entity.gender.equals("FEMALE", true)) Gender.FEMALE else Gender.MALE,
                    weightKg = entity.weightKg,
                    bodyFatPercentage = entity.bodyFatPercentage,
                    activityId = entity.activityId,
                    goalMode = when (entity.goalMode.uppercase()) {
                        "BULKING" -> GoalMode.BULKING
                        "NORMAL" -> GoalMode.NORMAL
                        else -> GoalMode.CUTTING
                    },
                    isOnboarded = entity.isOnboarded
                )
            } else null
        }
    }

    LaunchedEffect(userSession.userId) {
        // Observe Foods for user
        database.foodDao().getFoodsForUserFlow(userSession.userId).collectLatest { entities ->
            activeFoods = entities.map {
                FoodItem(
                    id = it.id,
                    nameAr = it.nameAr,
                    nameEn = it.nameEn.ifBlank { null },
                    category = when (it.category) {
                        "protein" -> FoodCategory.PROTEIN
                        "carbs" -> FoodCategory.CARBS
                        "fat" -> FoodCategory.FAT
                        "vegetables" -> FoodCategory.VEGETABLES
                        "fruits" -> FoodCategory.FRUITS
                        "supplements" -> FoodCategory.SUPPLEMENTS
                        else -> FoodCategory.OTHER
                    },
                    description = it.description.ifBlank { null },
                    referenceAmountGrams = it.referenceAmountGrams,
                    servingUnit = it.servingUnit,
                    caloriesPerGram = it.caloriesPerGram,
                    proteinPerGram = it.proteinPerGram,
                    carbPerGram = it.carbPerGram,
                    fatPerGram = it.fatPerGram,
                    fiberPerGram = it.fiberPerGram,
                    sugarPerGram = it.sugarPerGram,
                    sodiumPerGram = it.sodiumPerGram,
                    isOfficial = it.isOfficial
                )
            }
        }
    }

    LaunchedEffect(Unit) {
        // Observe Sports activities
        database.sportsActivityDao().getAllActiveActivitiesFlow().collectLatest { entities ->
            activeActivities = entities.map {
                SportsActivity(
                    id = it.id,
                    nameAr = it.nameAr,
                    activityFactor = it.activityFactor,
                    proteinFactor = it.proteinFactor,
                    isActive = it.isActive,
                    sortOrder = it.sortOrder
                )
            }
        }
    }

    LaunchedEffect(userSession.userId) {
        database.favoriteDao().getFavoriteFoodIdsFlow(userSession.userId).collectLatest { ids ->
            favorites = ids.toSet()
        }
    }

    LaunchedEffect(userSession.userId) {
        weightRepo.getWeightHistory(userSession.userId).collectLatest { list ->
            weightHistory = list
        }
    }

    // Refresh meal logs for today
    val todayStr = remember { SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()) }
    fun refreshMealLogs() {
        coroutineScope.launch {
            val map = mutableMapOf<Int, List<MealFoodLog>>()
            for (mealId in 1..5) {
                map[mealId] = mealRepo.getMealLogsForMeal(userSession.userId, todayStr, mealId)
            }
            mealLogsMap = map

            // Refresh 7-day calories history
            val past7Days = (0..6).map { offset ->
                val cal = Calendar.getInstance()
                cal.add(Calendar.DAY_OF_YEAR, -offset)
                SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time)
            }.reversed()
            weeklyCalories = mealRepo.getCalorieHistoryForDates(userSession.userId, past7Days)
        }
    }

    LaunchedEffect(userSession.userId, selectedScreen) {
        refreshMealLogs()
    }

    // Calculation result via locked NutritionCalculatorEngine
    val calculationResult: CalculationResult? = remember(currentProfile, activeActivities) {
        currentProfile?.let { prof ->
            val act = activeActivities.find { it.id == prof.activityId } ?: NutritionCalculatorEngine.DEFAULT_SPORTS_ACTIVITIES.first()
            NutritionCalculatorEngine.calculateFullNutrition(prof, act)
        }
    }

    Scaffold(
        bottomBar = {
            if (selectedScreen != Screen.Onboarding && selectedScreen != Screen.Auth) {
                NavigationBar(
                    containerColor = DarkCard,
                    tonalElevation = 8.dp
                ) {
                    val screens = listOf(
                        Screen.Home to Icons.Default.Home,
                        Screen.Meals to Icons.Default.Restaurant,
                        Screen.Foods to Icons.Default.MenuBook,
                        Screen.Activities to Icons.Default.FitnessCenter,
                        Screen.Progress to Icons.Default.TrendingUp,
                        Screen.Profile to Icons.Default.Person
                    )

                    screens.forEach { (screen, icon) ->
                        val isSelected = selectedScreen.route == screen.route
                        NavigationBarItem(
                            selected = isSelected,
                            onClick = { selectedScreen = screen },
                            icon = {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = screen.titleAr,
                                    tint = if (isSelected) EmeraldPrimary else TextMuted
                                )
                            },
                            label = {
                                Text(
                                    text = screen.titleAr,
                                    color = if (isSelected) TextPrimary else TextMuted
                                )
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(DarkBackground)
                .padding(innerPadding)
        ) {
            when (selectedScreen) {
                Screen.Home -> HomeScreen(
                    profile = currentProfile,
                    calculation = calculationResult,
                    onNavigateToOnboarding = { selectedScreen = Screen.Onboarding },
                    onNavigateToMeals = { selectedScreen = Screen.Meals }
                )

                Screen.Meals -> MealsPlannerScreen(
                    profile = currentProfile,
                    calculation = calculationResult,
                    mealsLogs = mealLogsMap,
                    onAddFoodClick = { mealId ->
                        defaultMealIdForDialog = mealId
                        selectedScreen = Screen.Foods
                    },
                    onRemoveFoodClick = { _, logId ->
                        coroutineScope.launch {
                            mealRepo.removeFoodFromMeal(userSession.userId, logId)
                            refreshMealLogs()
                            Toast.makeText(context, "تم حذف الصنف من الوجبة", Toast.LENGTH_SHORT).show()
                        }
                    }
                )

                Screen.Foods -> FoodDatabaseScreen(
                    foods = activeFoods,
                    favorites = favorites,
                    isAdmin = userSession.isAdmin,
                    onToggleFavorite = { foodId ->
                        coroutineScope.launch {
                            if (favorites.contains(foodId)) {
                                database.favoriteDao().removeFavorite(userSession.userId, foodId)
                                database.syncQueueDao().enqueue(
                                    SyncQueueEntity(
                                        id = UUID.randomUUID().toString(),
                                        userId = userSession.userId,
                                        action = "DELETE",
                                        entityType = "favorite",
                                        entityId = "${userSession.userId}_$foodId",
                                        payloadJson = "{\"foodId\":\"$foodId\"}"
                                    )
                                )
                            } else {
                                database.favoriteDao().addFavorite(FavoriteEntity(userSession.userId, foodId))
                                database.syncQueueDao().enqueue(
                                    SyncQueueEntity(
                                        id = UUID.randomUUID().toString(),
                                        userId = userSession.userId,
                                        action = "CREATE",
                                        entityType = "favorite",
                                        entityId = "${userSession.userId}_$foodId",
                                        payloadJson = "{\"foodId\":\"$foodId\"}"
                                    )
                                )
                            }
                        }
                    },
                    onFoodClick = { food ->
                        foodForMealDialog = food
                    },
                    onAddCustomFoodClick = {
                        isAddEditFoodOpen = true
                    },
                    onDeleteFoodClick = { foodId ->
                        coroutineScope.launch {
                            database.foodDao().deleteFoodById(foodId)
                            database.syncQueueDao().enqueue(
                                SyncQueueEntity(
                                    id = UUID.randomUUID().toString(),
                                    userId = userSession.userId,
                                    action = "DELETE",
                                    entityType = "custom_food",
                                    entityId = foodId,
                                    payloadJson = "{}"
                                )
                            )
                            Toast.makeText(context, "تم حذف الصنف", Toast.LENGTH_SHORT).show()
                        }
                    }
                )

                Screen.Activities -> SportsActivitiesScreen(
                    activities = activeActivities,
                    selectedActivityId = currentProfile?.activityId,
                    onSelectActivity = { actId ->
                        currentProfile?.let { prof ->
                            coroutineScope.launch {
                                val updated = prof.copy(activityId = actId)
                                val entity = ProfileEntity(
                                    userId = userSession.userId,
                                    name = updated.name,
                                    gender = updated.gender.name,
                                    weightKg = updated.weightKg,
                                    bodyFatPercentage = updated.bodyFatPercentage,
                                    activityId = updated.activityId,
                                    goalMode = updated.goalMode.name,
                                    isOnboarded = true
                                )
                                database.profileDao().insertOrUpdateProfile(entity)
                                database.syncQueueDao().enqueue(
                                    SyncQueueEntity(
                                        id = UUID.randomUUID().toString(),
                                        userId = userSession.userId,
                                        action = "UPDATE",
                                        entityType = "profile",
                                        entityId = userSession.userId,
                                        payloadJson = "{}"
                                    )
                                )
                                Toast.makeText(context, "تم تحديث النشاط الرياضي", Toast.LENGTH_SHORT).show()
                            }
                        }
                    }
                )

                Screen.Progress -> ProgressScreen(
                    profile = currentProfile,
                    calculation = calculationResult,
                    weightHistory = weightHistory,
                    weeklyCalories = weeklyCalories,
                    onAddWeightClick = {
                        coroutineScope.launch {
                            val curWeight = currentProfile?.weightKg ?: 80.0
                            weightRepo.addWeightEntry(userSession.userId, todayStr, curWeight, "قياس يومي")
                            Toast.makeText(context, "تم تسجيل وزن $curWeight كجم بتاريخ اليوم", Toast.LENGTH_SHORT).show()
                        }
                    },
                    onDeleteWeightClick = { entryId ->
                        coroutineScope.launch {
                            weightRepo.deleteWeightEntry(userSession.userId, entryId)
                            Toast.makeText(context, "تم حذف القياس", Toast.LENGTH_SHORT).show()
                        }
                    }
                )

                Screen.Profile -> ProfileScreen(
                    profile = currentProfile,
                    calculation = calculationResult,
                    userSession = userSession,
                    onEditProfileClick = { selectedScreen = Screen.Onboarding },
                    onSyncNowClick = {
                        coroutineScope.launch {
                            Toast.makeText(context, "جاري مزامنة البيانات...", Toast.LENGTH_SHORT).show()
                            val res = syncRepo.performFullSync()
                            if (res.isSuccess) {
                                Toast.makeText(context, "تمت المزامنة بنجاح!", Toast.LENGTH_SHORT).show()
                            } else {
                                Toast.makeText(context, "فشلت المزامنة: ${res.exceptionOrNull()?.message}", Toast.LENGTH_LONG).show()
                            }
                        }
                    },
                    onSignOutClick = {
                        coroutineScope.launch {
                            authRepo.signOut()
                            userSession = authRepo.getCurrentUser()
                            selectedScreen = Screen.Home
                            Toast.makeText(context, "تم تسجيل الخروج", Toast.LENGTH_SHORT).show()
                        }
                    },
                    onDeleteAccountClick = {
                        coroutineScope.launch {
                            authRepo.deleteAccount()
                            userSession = authRepo.getCurrentUser()
                            selectedScreen = Screen.Home
                            Toast.makeText(context, "تم حذف الحساب والبيانات", Toast.LENGTH_SHORT).show()
                        }
                    },
                    onNavigateToAuth = { selectedScreen = Screen.Auth }
                )

                Screen.Onboarding -> OnboardingScreen(
                    currentProfile = currentProfile,
                    activities = activeActivities,
                    onSaveProfile = { newProf ->
                        coroutineScope.launch {
                            val entity = ProfileEntity(
                                userId = userSession.userId,
                                name = newProf.name,
                                gender = newProf.gender.name,
                                weightKg = newProf.weightKg,
                                bodyFatPercentage = newProf.bodyFatPercentage,
                                activityId = newProf.activityId,
                                goalMode = newProf.goalMode.name,
                                isOnboarded = true
                            )
                            database.profileDao().insertOrUpdateProfile(entity)

                            // Queue for cloud sync
                            database.syncQueueDao().enqueue(
                                SyncQueueEntity(
                                    id = UUID.randomUUID().toString(),
                                    userId = userSession.userId,
                                    action = "UPDATE",
                                    entityType = "profile",
                                    entityId = userSession.userId,
                                    payloadJson = "{}"
                                )
                            )

                            selectedScreen = Screen.Home
                            Toast.makeText(context, "تم حفظ الملف بنجاح!", Toast.LENGTH_SHORT).show()
                        }
                    }
                )

                Screen.Auth -> AuthScreen(
                    isLoading = isAuthLoading,
                    errorMessage = authError,
                    onSignIn = { email, pass ->
                        coroutineScope.launch {
                            isAuthLoading = true
                            authError = null
                            val res = authRepo.signIn(email, pass)
                            isAuthLoading = false
                            if (res.isSuccess) {
                                userSession = res.getOrThrow()
                                selectedScreen = Screen.Home
                                Toast.makeText(context, "مرحباً بك مجدداً!", Toast.LENGTH_SHORT).show()
                                syncRepo.performFullSync()
                            } else {
                                authError = res.exceptionOrNull()?.message
                            }
                        }
                    },
                    onSignUp = { email, pass ->
                        coroutineScope.launch {
                            isAuthLoading = true
                            authError = null
                            val res = authRepo.signUp(email, pass)
                            isAuthLoading = false
                            if (res.isSuccess) {
                                userSession = res.getOrThrow()
                                selectedScreen = Screen.Onboarding
                                Toast.makeText(context, "تم إنشاء الحساب بنجاح!", Toast.LENGTH_SHORT).show()
                            } else {
                                authError = res.exceptionOrNull()?.message
                            }
                        }
                    },
                    onForgotPassword = { email ->
                        coroutineScope.launch {
                            val res = authRepo.sendPasswordReset(email)
                            if (res.isSuccess) {
                                Toast.makeText(context, "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني", Toast.LENGTH_LONG).show()
                            } else {
                                Toast.makeText(context, res.exceptionOrNull()?.message ?: "خطأ", Toast.LENGTH_LONG).show()
                            }
                        }
                    },
                    onContinueAsGuest = {
                        selectedScreen = Screen.Home
                    }
                )
            }
        }

        // Add food to meal Dialog
        foodForMealDialog?.let { food ->
            AddFoodModalDialog(
                food = food,
                defaultMealId = defaultMealIdForDialog,
                onConfirm = { targetMealId, grams ->
                    coroutineScope.launch {
                        val mealName = when (targetMealId) {
                            1 -> "وجبة قبل التمرين"
                            2 -> "وجبة بعد التمرين"
                            3 -> "الوجبة الثالثة"
                            4 -> "الوجبة الرابعة"
                            else -> "الوجبة الخامسة"
                        }
                        mealRepo.addFoodToMeal(
                            userId = userSession.userId,
                            date = todayStr,
                            mealId = targetMealId,
                            mealNameAr = mealName,
                            food = food,
                            quantityGrams = grams
                        )
                        foodForMealDialog = null
                        refreshMealLogs()
                        Toast.makeText(context, "تمت إضافة ${food.nameAr} إلى $mealName", Toast.LENGTH_SHORT).show()
                    }
                },
                onDismiss = { foodForMealDialog = null }
            )
        }

        // Add/Edit Custom or Official Food Dialog
        AddEditFoodModalDialog(
            isOpen = isAddEditFoodOpen,
            onClose = { isAddEditFoodOpen = false },
            isAdmin = userSession.isAdmin,
            onSave = { newFood, isOfficial ->
                coroutineScope.launch {
                    val foodEntity = FoodEntity(
                        id = newFood.id,
                        nameAr = newFood.nameAr,
                        nameEn = newFood.nameEn ?: "",
                        category = newFood.category.value,
                        description = newFood.description ?: "",
                        referenceAmountGrams = newFood.referenceAmountGrams,
                        servingUnit = newFood.servingUnit,
                        caloriesPerGram = newFood.caloriesPerGram,
                        proteinPerGram = newFood.proteinPerGram,
                        carbPerGram = newFood.carbPerGram,
                        fatPerGram = newFood.fatPerGram,
                        fiberPerGram = newFood.fiberPerGram ?: 0.0,
                        sugarPerGram = newFood.sugarPerGram ?: 0.0,
                        sodiumPerGram = newFood.sodiumPerGram ?: 0.0,
                        isOfficial = isOfficial,
                        isActive = true,
                        isVerified = true,
                        createdBy = if (isOfficial) "system_admin" else userSession.userId
                    )
                    database.foodDao().insertFood(foodEntity)
                    database.syncQueueDao().enqueue(
                        SyncQueueEntity(
                            id = UUID.randomUUID().toString(),
                            userId = userSession.userId,
                            action = "CREATE",
                            entityType = "custom_food",
                            entityId = newFood.id,
                            payloadJson = "{}"
                        )
                    )
                    isAddEditFoodOpen = false
                    Toast.makeText(context, "تم حفظ الصنف بنجاح!", Toast.LENGTH_SHORT).show()
                }
            }
        )
    }
}
