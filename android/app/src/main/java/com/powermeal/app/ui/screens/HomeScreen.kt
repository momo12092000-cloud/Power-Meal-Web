package com.powermeal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.powermeal.app.domain.calculator.NutritionCalculatorEngine
import com.powermeal.app.domain.model.CalculationResult
import com.powermeal.app.domain.model.UserProfile
import com.powermeal.app.ui.theme.*

@Composable
fun HomeScreen(
    profile: UserProfile?,
    calculation: CalculationResult?,
    onNavigateToOnboarding: () -> Unit = {},
    onNavigateToMeals: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    if (profile == null || calculation == null || !profile.isOnboarded) {
        // Real profile not found or onboarding incomplete -> prompt user to setup profile
        Box(
            modifier = modifier
                .fillMaxSize()
                .background(DarkBackground)
                .padding(24.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(
                    imageVector = Icons.Default.LocalFireDepartment,
                    contentDescription = null,
                    tint = EmeraldPrimary,
                    modifier = Modifier.size(64.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = "مرحباً بك في Power Meal",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "يرجى إكمال ملفك الشخصي وحساب احتياجك الدقيق من السعرات والماكروز للبدء.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextSecondary,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
                Spacer(modifier = Modifier.height(24.dp))
                Button(
                    onClick = onNavigateToOnboarding,
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth(0.8f)
                ) {
                    Text(
                        text = "إعداد الملف الشخصي والماكروز",
                        color = DarkBackground,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
        return
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Calorie Target Header Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.LocalFireDepartment,
                            contentDescription = null,
                            tint = EmeraldPrimary,
                            modifier = Modifier.size(28.dp)
                        )
                        Text(
                            text = "الهدف اليومي من السعرات (${profile.name})",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextSecondary
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "${calculation.targetCalories} سعرة",
                        fontSize = 36.sp,
                        fontWeight = FontWeight.Black,
                        color = EmeraldLight
                    )
                    Text(
                        text = "معدل الحرق النشط (AMR): ${calculation.amrCalories} سعرة | الكتلة الصافية: ${calculation.lbmKg} كجم",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextMuted
                    )
                }
            }
        }

        // 2. Macronutrients Breakdown Card (Protein, Carbs, Fats)
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "توزيع المغذيات الكبرى (الماكروز)",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        MacroColumn(name = "البروتين", grams = calculation.proteinGrams, cals = calculation.proteinCalories, color = ProteinRed)
                        MacroColumn(name = "الكارب", grams = calculation.carbGrams, cals = calculation.carbCalories, color = CarbAmber)
                        MacroColumn(name = "الدهون", grams = calculation.fatGrams, cals = calculation.fatCalories, color = FatBlue)
                    }
                }
            }
        }

        // 3. Water & Hydration Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Icon(imageVector = Icons.Default.WaterDrop, contentDescription = null, tint = WaterCyan)
                            Text(text = "الاحتياج اليومي للماء", fontWeight = FontWeight.Bold, color = TextPrimary)
                        }
                        Text(text = "${calculation.waterMl} مل / يوم + ${calculation.hydrationExerciseMl} مل أثناء التمرين", color = TextSecondary, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }

        // 4. 5-Meal Distribution Overview
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "خطة توزيع الوجبات الخمس",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )
                TextButton(onClick = onNavigateToMeals) {
                    Text(text = "عرض المخطط", color = EmeraldPrimary)
                }
            }
        }

        items(calculation.mealTargets.size) { idx ->
            val meal = calculation.mealTargets[idx]
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = meal.nameAr, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text(text = "${meal.calorieTarget} سعرة حرارية", color = TextSecondary, style = MaterialTheme.typography.bodyMedium)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(text = "P: ${meal.proteinTarget}g", color = ProteinRed, fontWeight = FontWeight.SemiBold)
                        Text(text = "C: ${meal.carbTarget}g", color = CarbAmber, fontWeight = FontWeight.SemiBold)
                        Text(text = "F: ${meal.fatTarget}g", color = FatBlue, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
private fun MacroColumn(name: String, grams: Int, cals: Int, color: Color) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .background(DarkBackground)
            .padding(vertical = 12.dp, horizontal = 16.dp)
    ) {
        Text(text = name, color = color, fontWeight = FontWeight.Bold, fontSize = 14.sp)
        Spacer(modifier = Modifier.height(4.dp))
        Text(text = "${grams}g", color = TextPrimary, fontWeight = FontWeight.Black, fontSize = 20.sp)
        Text(text = "$cals cal", color = TextMuted, fontSize = 12.sp)
    }
}
