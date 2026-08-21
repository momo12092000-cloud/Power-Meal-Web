package com.powermeal.app.data.repository

import android.content.Context
import android.content.SharedPreferences
import com.powermeal.app.BuildConfig
import com.powermeal.app.data.local.PowerMealDatabase
import com.powermeal.app.data.remote.SupabaseClientProvider
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID

data class UserSession(
    val userId: String,
    val email: String,
    val isAnonymous: Boolean,
    val isAdmin: Boolean = false
)

class AuthRepository(
    private val context: Context,
    private val database: PowerMealDatabase
) {
    private val prefs: SharedPreferences = context.getSharedPreferences("power_meal_auth_prefs", Context.MODE_PRIVATE)

    fun getCurrentUser(): UserSession {
        val client = SupabaseClientProvider.getClient()
        val supabaseUser = try {
            client?.auth?.currentUserOrNull()
        } catch (e: Exception) {
            null
        }

        if (supabaseUser != null) {
            // Admin role is derived strictly and dynamically from server-issued JWT app_metadata
            val role = supabaseUser.appMetadata?.get("role")?.toString()?.replace("\"", "")
            val isAdminFlag = supabaseUser.appMetadata?.get("is_admin")?.toString()?.replace("\"", "")
            val isAdmin = (role == "admin" || isAdminFlag == "true")

            return UserSession(
                userId = supabaseUser.id,
                email = supabaseUser.email ?: "user@powermeal.app",
                isAnonymous = false,
                isAdmin = isAdmin
            )
        }

        val cachedId = prefs.getString("active_user_id", null)
        val cachedEmail = prefs.getString("active_email", null)

        if (cachedId != null) {
            // Local/offline sessions NEVER have admin authorization
            return UserSession(
                userId = cachedId,
                email = cachedEmail ?: "guest@powermeal.local",
                isAnonymous = true,
                isAdmin = false
            )
        }

        val guestId = "guest_${UUID.randomUUID().toString().take(8)}"
        prefs.edit()
            .putString("active_user_id", guestId)
            .putString("active_email", "زائر_محلي@powermeal.local")
            .putBoolean("is_anonymous", true)
            .apply()

        return UserSession(guestId, "زائر_محلي@powermeal.local", true, false)
    }

    suspend fun signIn(emailStr: String, pass: String): Result<UserSession> = withContext(Dispatchers.IO) {
        val client = SupabaseClientProvider.getClient()
            ?: return@withContext Result.failure(Exception("لم يتم تهيئة الاتصال بالسيرفر"))

        try {
            client.auth.signInWith(Email) {
                email = emailStr.trim()
                password = pass
            }
            val user = client.auth.currentUserOrNull()
            if (user != null) {
                // Admin role is verified securely from server-issued JWT app_metadata
                val role = user.appMetadata?.get("role")?.toString()?.replace("\"", "")
                val isAdminFlag = user.appMetadata?.get("is_admin")?.toString()?.replace("\"", "")
                val isAdmin = (role == "admin" || isAdminFlag == "true")

                prefs.edit()
                    .putString("active_user_id", user.id)
                    .putString("active_email", user.email ?: emailStr)
                    .putBoolean("is_anonymous", false)
                    .apply()
                Result.success(UserSession(user.id, user.email ?: emailStr, false, isAdmin))
            } else {
                Result.failure(Exception("تعذر تسجيل الدخول، يرجى التحقق من البيانات"))
            }
        } catch (e: Exception) {
            Result.failure(Exception("خطأ في تسجيل الدخول: ${e.message ?: "بيانات غير صحيحة"}"))
        }
    }

    suspend fun signUp(emailStr: String, pass: String): Result<UserSession> = withContext(Dispatchers.IO) {
        val client = SupabaseClientProvider.getClient()
            ?: return@withContext Result.failure(Exception("لم يتم تهيئة الاتصال بالسيرفر"))

        try {
            client.auth.signUpWith(Email) {
                email = emailStr.trim()
                password = pass
            }
            val user = client.auth.currentUserOrNull()
            if (user != null) {
                prefs.edit()
                    .putString("active_user_id", user.id)
                    .putString("active_email", user.email ?: emailStr)
                    .putBoolean("is_anonymous", false)
                    .apply()
                Result.success(UserSession(user.id, user.email ?: emailStr, false, false))
            } else {
                Result.failure(Exception("تم إنشاء الحساب، يرجى التحقق من بريدك الإلكتروني لتأكيد التسجيل"))
            }
        } catch (e: Exception) {
            Result.failure(Exception("فشل إنشاء الحساب: ${e.message ?: "حدث خطأ"}"))
        }
    }

    suspend fun sendPasswordReset(emailStr: String): Result<Unit> = withContext(Dispatchers.IO) {
        val client = SupabaseClientProvider.getClient()
            ?: return@withContext Result.failure(Exception("لم يتم تهيئة الاتصال بالسيرفر"))

        try {
            client.auth.resetPasswordForEmail(emailStr.trim())
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(Exception("فشل إرسال رابط استعادة كلمة المرور: ${e.message}"))
        }
    }

    suspend fun signOut() = withContext(Dispatchers.IO) {
        val client = SupabaseClientProvider.getClient()
        try {
            client?.auth?.signOut()
        } catch (e: Exception) {
            e.printStackTrace()
        }
        prefs.edit().clear().apply()
    }

    suspend fun deleteAccount(): Result<Unit> = withContext(Dispatchers.IO) {
        val currentUser = getCurrentUser()
        val userId = currentUser.userId

        if (currentUser.isAnonymous) {
            // Local guest account: clear local storage only
            database.profileDao().deleteProfile(userId)
            database.mealDao().deleteMealsForUser(userId)
            database.mealItemDao().deleteMealItemsForUser(userId)
            database.weightHistoryDao().deleteWeightHistoryForUser(userId)
            database.favoriteDao().clearFavoritesForUser(userId)
            database.syncQueueDao().clearQueueForUser(userId)
            prefs.edit().clear().apply()
            return@withContext Result.success(Unit)
        }

        // Cloud account: Must call Supabase Edge Function to delete user and cloud data securely
        val client = SupabaseClientProvider.getClient()
            ?: return@withContext Result.failure(Exception("لم يتم تهيئة الاتصال بالخادم السحابي"))

        val accessToken = try {
            client.auth.currentAccessTokenOrNull()
        } catch (e: Exception) {
            null
        }

        if (accessToken.isNullOrBlank()) {
            return@withContext Result.failure(Exception("جلسة العمل منتهية الصلاحية. يرجى إعادة تسجيل الدخول للمتابعة."))
        }

        val supabaseUrl = BuildConfig.SUPABASE_URL
        val anonKey = BuildConfig.SUPABASE_ANON_KEY

        if (supabaseUrl.isBlank() || supabaseUrl.contains("your-supabase-project")) {
            return@withContext Result.failure(Exception("لم يتم ضبط عنوان خادم Supabase السحابي بشكل صحيح."))
        }

        var deletionSuccess = false
        var errorMsg = "فشل حذف الحساب من الخادم السحابي. يرجى التحقق من اتصالك بالإنترنت والمحاولة مجدداً."

        try {
            val url = URL("$supabaseUrl/functions/v1/delete-account")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                setRequestProperty("Authorization", "Bearer $accessToken")
                setRequestProperty("apikey", anonKey)
                setRequestProperty("Content-Type", "application/json")
                connectTimeout = 15000
                readTimeout = 15000
                doOutput = true
            }

            val responseCode = conn.responseCode
            if (responseCode in 200..299) {
                deletionSuccess = true
            } else {
                val errorStream = conn.errorStream ?: conn.inputStream
                if (errorStream != null) {
                    val reader = BufferedReader(InputStreamReader(errorStream))
                    val responseBody = reader.readText()
                    reader.close()
                    errorMsg = "فشل حذف الحساب من السحابة (رمز الاستجابة: $responseCode). التفاصيل: $responseBody"
                } else {
                    errorMsg = "فشل حذف الحساب من السحابة (رمز الاستجابة: $responseCode)."
                }
            }
            conn.disconnect()
        } catch (e: Exception) {
            e.printStackTrace()
            return@withContext Result.failure(Exception("تعذر الاتصال بالخادم السحابي لحذف الحساب: ${e.localizedMessage ?: e.message}"))
        }

        if (!deletionSuccess) {
            // Strict security mandate: Do NOT clear local data if cloud deletion failed
            return@withContext Result.failure(Exception(errorMsg))
        }

        // Cloud deletion succeeded: now safely clear local database and session
        database.profileDao().deleteProfile(userId)
        database.mealDao().deleteMealsForUser(userId)
        database.mealItemDao().deleteMealItemsForUser(userId)
        database.weightHistoryDao().deleteWeightHistoryForUser(userId)
        database.favoriteDao().clearFavoritesForUser(userId)
        database.syncQueueDao().clearQueueForUser(userId)

        try {
            client.auth.signOut()
        } catch (e: Exception) {
            e.printStackTrace()
        }

        prefs.edit().clear().apply()
        Result.success(Unit)
    }
}
