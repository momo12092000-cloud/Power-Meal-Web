# Power Meal Android Proguard Rules

# Keep Room
-keep class androidx.room.** { *; }
-dontwarn androidx.room.**

# Keep Supabase & Ktor
-keep class io.github.jan.supabase.** { *; }
-keep class io.ktor.** { *; }
-keepattributes *Annotation*, InnerClasses, EnclosingMethod

# Keep Kotlin Serialization
-keepattributes *Annotation*, Signature
-keepclassmembers class * {
    *** Companion;
}
-keepclasseswithmembers class * {
    kotlinx.serialization.KSerializer serializer();
}

# Keep Entities and Domain Models
-keep class com.powermeal.app.data.local.entity.** { *; }
-keep class com.powermeal.app.data.remote.dto.** { *; }
-keep class com.powermeal.app.domain.model.** { *; }
