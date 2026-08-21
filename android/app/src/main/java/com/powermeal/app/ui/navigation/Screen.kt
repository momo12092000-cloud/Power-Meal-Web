package com.powermeal.app.ui.navigation

sealed class Screen(val route: String, val titleAr: String, val iconRes: String) {
    object Home : Screen("home", "الرئيسية", "home")
    object Meals : Screen("meals", "الوجبات", "restaurant")
    object Foods : Screen("foods", "الأطعمة", "menu_book")
    object Activities : Screen("activities", "الأنشطة", "fitness_center")
    object Progress : Screen("progress", "التقدم", "trending_up")
    object Profile : Screen("profile", "الملف", "person")
    object Onboarding : Screen("onboarding", "الإعداد", "settings")
    object Auth : Screen("auth", "الحساب", "account")
}
