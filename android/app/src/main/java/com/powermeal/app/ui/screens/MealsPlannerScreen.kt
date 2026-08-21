package com.powermeal.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.powermeal.app.domain.model.*
import com.powermeal.app.ui.theme.*

@Composable
fun MealsPlannerScreen(
    profile: UserProfile?,
    calculation: CalculationResult?,
    mealsLogs: Map<Int, List<MealFoodLog>>,
    onAddFoodClick: (mealId: Int) -> Unit,
    onRemoveFoodClick: (mealId: Int, logId: String) -> Unit,
    modifier: Modifier = Modifier
) {
    if (profile == null || calculation == null) {
        Box(
            modifier = modifier.fillMaxSize().background(DarkBackground),
            contentAlignment = Alignment.Center
        ) {
            Text(text = "يرجى إكمال الملف الشخصي أولاً", color = TextSecondary)
        }
        return
    }

    var expandedMealId by remember { mutableStateOf<Int?>(1) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header Info Banner
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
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
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "توزيع وجبات اليوم (5 وجبات)",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary
                            )
                            Surface(
                                color = EmeraldPrimary.copy(alpha = 0.2f),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(
                                    text = if (profile.goalMode == GoalMode.CUTTING) "توزيع التنشيف" else "توزيع متوازن",
                                    color = EmeraldLight,
                                    fontSize = 11.sp,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "إجمالي السعرات: ${calculation.targetCalories} سعرة",
                            color = CarbAmber,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    Icon(
                        imageVector = Icons.Default.Restaurant,
                        contentDescription = null,
                        tint = EmeraldPrimary,
                        modifier = Modifier.size(32.dp)
                    )
                }
            }
        }

        // 5 Meal Cards
        items(calculation.mealTargets.size) { index ->
            val mealTarget = calculation.mealTargets[index]
            val logs = mealsLogs[mealTarget.id] ?: emptyList()
            val isExpanded = expandedMealId == mealTarget.id

            // Calculate actual totals for this meal
            var actualCal = 0.0
            var actualProt = 0.0
            var actualCarb = 0.0
            var actualFat = 0.0
            logs.forEach {
                actualCal += it.calculatedCalories
                actualProt += it.calculatedProtein
                actualCarb += it.calculatedCarbs
                actualFat += it.calculatedFat
            }

            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { expandedMealId = if (isExpanded) null else mealTarget.id },
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = mealTarget.nameAr,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary
                            )
                            Text(
                                text = "المسجل: ${actualCal.toInt()} / الهدف: ${mealTarget.calorieTarget} سعرة",
                                color = TextSecondary,
                                fontSize = 12.sp
                            )
                        }

                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            IconButton(
                                onClick = { onAddFoodClick(mealTarget.id) },
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(EmeraldPrimary.copy(alpha = 0.2f))
                            ) {
                                Icon(imageVector = Icons.Default.Add, contentDescription = "إضافة طعام", tint = EmeraldLight)
                            }
                            Icon(
                                imageVector = if (isExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                                contentDescription = null,
                                tint = TextMuted
                            )
                        }
                    }

                    // Progress indicators
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        MealMacroPill(name = "البروتين", actual = actualProt, target = mealTarget.proteinTarget, color = ProteinRed)
                        MealMacroPill(name = "الكارب", actual = actualCarb, target = mealTarget.carbTarget, color = CarbAmber)
                        MealMacroPill(name = "الدهون", actual = actualFat, target = mealTarget.fatTarget, color = FatBlue)
                    }

                    // Expanded Food Items List
                    AnimatedVisibility(visible = isExpanded) {
                        Column(modifier = Modifier.padding(top = 12.dp)) {
                            HorizontalDivider(color = DarkCardLighter, thickness = 1.dp)
                            Spacer(modifier = Modifier.height(8.dp))

                            if (logs.isEmpty()) {
                                Text(
                                    text = "لم يتم إضافة أطعمة لهذه الوجبة بعد.",
                                    color = TextMuted,
                                    fontSize = 12.sp,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                )
                            } else {
                                logs.forEach { item ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(vertical = 4.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(text = item.foodNameAr, color = TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                            Text(
                                                text = "${item.quantityGrams.toInt()}g | ${item.calculatedCalories.toInt()} cal (P:${item.calculatedProtein}g, C:${item.calculatedCarbs}g, F:${item.calculatedFat}g)",
                                                color = TextSecondary,
                                                fontSize = 11.sp
                                            )
                                        }
                                        IconButton(
                                            onClick = { onRemoveFoodClick(mealTarget.id, item.id) },
                                            modifier = Modifier.size(32.dp)
                                        ) {
                                            Icon(imageVector = Icons.Default.Delete, contentDescription = "حذف", tint = ProteinRed.copy(alpha = 0.8f))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MealMacroPill(name: String, actual: Double, target: Int, color: Color) {
    Surface(
        color = DarkBackground,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier.padding(2.dp)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(text = name, color = color, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            Text(text = "${actual.toInt()} / ${target}g", color = TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        }
    }
}
