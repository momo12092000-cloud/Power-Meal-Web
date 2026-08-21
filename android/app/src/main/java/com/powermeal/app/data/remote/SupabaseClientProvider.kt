package com.powermeal.app.data.remote

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.Realtime
import io.github.jan.supabase.realtime.realtime
import kotlinx.serialization.Serializable

object SupabaseClientProvider {

    private var client: SupabaseClient? = null

    fun initialize(supabaseUrl: String, supabaseKey: String) {
        if (client == null && supabaseUrl.isNotBlank() && supabaseKey.isNotBlank()) {
            try {
                client = createSupabaseClient(
                    supabaseUrl = supabaseUrl,
                    supabaseKey = supabaseKey
                ) {
                    install(Auth)
                    install(Postgrest)
                    install(Realtime)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    fun getClient(): SupabaseClient? = client

    fun isConfigured(): Boolean = client != null
}

@Serializable
data class SupabaseProfileDto(
    val user_id: String,
    val name: String,
    val gender: String,
    val weight_kg: Double,
    val body_fat_percentage: Double,
    val activity_id: String,
    val goal_mode: String,
    val is_onboarded: Boolean = true,
    val updated_at: String? = null
)

@Serializable
data class SupabaseFoodDto(
    val id: String,
    val name_ar: String,
    val name_en: String? = null,
    val category: String = "other",
    val description: String? = null,
    val reference_amount_grams: Double = 100.0,
    val serving_unit: String = "جرام",
    val calories_per_gram: Double = 0.0,
    val protein_per_gram: Double = 0.0,
    val carb_per_gram: Double = 0.0,
    val fat_per_gram: Double = 0.0,
    val fiber_per_gram: Double = 0.0,
    val sugar_per_gram: Double = 0.0,
    val sodium_per_gram: Double = 0.0,
    val is_official: Boolean = false,
    val is_active: Boolean = true,
    val is_verified: Boolean = true,
    val created_by: String = "system_admin"
)

@Serializable
data class SupabaseSportsActivityDto(
    val id: String,
    val name_ar: String,
    val activity_factor: Double,
    val protein_factor: Double,
    val is_active: Boolean = true,
    val sort_order: Int = 0
)

@Serializable
data class SupabaseMealDto(
    val id: String,
    val user_id: String,
    val date: String,
    val meal_id: Int,
    val meal_name_ar: String,
    val target_calories: Int = 0,
    val actual_calories: Int = 0,
    val protein: Double = 0.0,
    val carbs: Double = 0.0,
    val fat: Double = 0.0,
    val updated_at: String? = null
)

@Serializable
data class SupabaseMealItemDto(
    val id: String,
    val meal_entity_id: String,
    val user_id: String,
    val food_id: String,
    val food_name_ar: String,
    val quantity_grams: Double,
    val calculated_protein: Double,
    val calculated_carbs: Double,
    val calculated_fat: Double,
    val calculated_calories: Double,
    val updated_at: String? = null
)

@Serializable
data class SupabaseWeightHistoryDto(
    val id: String,
    val user_id: String,
    val date: String,
    val weight_kg: Double,
    val body_fat_percentage: Double? = null,
    val note: String? = null,
    val updated_at: String? = null
)

@Serializable
data class SupabaseFavoriteDto(
    val user_id: String,
    val food_id: String
)
