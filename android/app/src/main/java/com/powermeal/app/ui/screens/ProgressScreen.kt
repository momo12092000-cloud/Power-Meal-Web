package com.powermeal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.MonitorWeight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.powermeal.app.domain.model.CalculationResult
import com.powermeal.app.domain.model.UserProfile
import com.powermeal.app.domain.model.WeightEntry
import com.powermeal.app.ui.theme.*

@Composable
fun ProgressScreen(
    profile: UserProfile?,
    calculation: CalculationResult?,
    weightHistory: List<WeightEntry>,
    weeklyCalories: Map<String, Double>,
    onAddWeightClick: () -> Unit,
    onDeleteWeightClick: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val targetCals = calculation?.targetCalories ?: 2200

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Summary Header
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
                        Text(
                            text = "سجل التقدم والالتزام",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        Text(
                            text = "متابعة السعرات لآخر 7 أيام وتاريخ الوزن",
                            color = TextSecondary,
                            fontSize = 12.sp
                        )
                    }
                    Button(
                        onClick = onAddWeightClick,
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Icon(imageVector = Icons.Default.Add, contentDescription = null, tint = DarkBackground)
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(text = "تسجيل وزن", color = DarkBackground, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 7-Day Calorie Progress Bars
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "الالتزام بالسعرات اليومية (الهدف: $targetCals سعرة)",
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary,
                        fontSize = 14.sp
                    )
                    Spacer(modifier = Modifier.height(16.dp))

                    if (weeklyCalories.isEmpty()) {
                        Text(
                            text = "لا توجد سجلات سعرات مسجلة لهذا الأسبوع بعد.",
                            color = TextMuted,
                            fontSize = 12.sp
                        )
                    } else {
                        weeklyCalories.forEach { (date, actualCals) ->
                            val hasData = actualCals > 0.0
                            val progressRatio = if (hasData) (actualCals / targetCals).coerceIn(0.0, 1.2).toFloat() else 0f
                            val isWithinTarget = hasData && actualCals in (targetCals * 0.9)..(targetCals * 1.1)

                            Column(modifier = Modifier.padding(vertical = 4.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(text = date, color = TextSecondary, fontSize = 12.sp)
                                    if (hasData) {
                                        Text(
                                            text = "${actualCals.toInt()} / $targetCals cal",
                                            color = if (isWithinTarget) EmeraldLight else if (actualCals > targetCals) ProteinRed else CarbAmber,
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    } else {
                                        Text(
                                            text = "لم يتم التسجيل",
                                            color = TextMuted,
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Normal
                                        )
                                    }
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                LinearProgressIndicator(
                                    progress = { (progressRatio / 1.2f).coerceIn(0f, 1f) },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(8.dp)
                                        .clip(RoundedCornerShape(4.dp)),
                                    color = if (isWithinTarget) EmeraldPrimary else if (actualCals > targetCals) ProteinRed else CarbAmber,
                                    trackColor = DarkBackground
                                )
                            }
                        }
                    }
                }
            }
        }

        // Weight Log History
        item {
            Text(
                text = "تاريخ قياسات الوزن (${weightHistory.size})",
                fontWeight = FontWeight.Bold,
                color = TextPrimary,
                fontSize = 15.sp,
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        if (weightHistory.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard)
                ) {
                    Box(modifier = Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                        Text(text = "لم يتم تسجيل أي أوزان حتى الآن. اضغط 'تسجيل وزن' بالأعلى للبدء.", color = TextMuted, fontSize = 13.sp)
                    }
                }
            }
        } else {
            items(weightHistory, key = { it.id }) { entry ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkCard)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Surface(
                                color = EmeraldPrimary.copy(alpha = 0.15f),
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier.size(40.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(imageVector = Icons.Default.MonitorWeight, contentDescription = null, tint = EmeraldLight)
                                }
                            }
                            Column {
                                Text(text = "${entry.weightKg} كجم", color = TextPrimary, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Icon(imageVector = Icons.Default.CalendarToday, contentDescription = null, tint = TextMuted, modifier = Modifier.size(12.dp))
                                    Text(text = entry.date, color = TextSecondary, fontSize = 12.sp)
                                }
                            }
                        }

                        IconButton(onClick = { onDeleteWeightClick(entry.id) }) {
                            Icon(imageVector = Icons.Default.Delete, contentDescription = "حذف القياس", tint = TextMuted)
                        }
                    }
                }
            }
        }
    }
}
