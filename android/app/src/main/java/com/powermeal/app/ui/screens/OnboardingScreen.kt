package com.powermeal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.powermeal.app.domain.model.Gender
import com.powermeal.app.domain.model.GoalMode
import com.powermeal.app.domain.model.SportsActivity
import com.powermeal.app.domain.model.UserProfile
import com.powermeal.app.ui.theme.*

@Composable
fun OnboardingScreen(
    currentProfile: UserProfile?,
    activities: List<SportsActivity>,
    onSaveProfile: (UserProfile) -> Unit,
    modifier: Modifier = Modifier
) {
    var name by remember { mutableStateOf(currentProfile?.name ?: "الرياضي") }
    var weightKg by remember { mutableStateOf(currentProfile?.weightKg?.toString() ?: "82") }
    var bodyFat by remember { mutableStateOf(currentProfile?.bodyFatPercentage?.toString() ?: "18") }
    var gender by remember { mutableStateOf(currentProfile?.gender ?: Gender.MALE) }
    var selectedActivityId by remember { mutableStateOf(currentProfile?.activityId ?: "activity_bodybuilding") }
    var goalMode by remember { mutableStateOf(currentProfile?.goalMode ?: GoalMode.CUTTING) }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var activitySearch by remember { mutableStateOf("") }

    val filteredActivities = activities.filter {
        activitySearch.isBlank() || it.nameAr.contains(activitySearch, ignoreCase = true)
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "إعداد الحساب والملف الفسيولوجي",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Black,
                    color = TextPrimary
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "أدخل بياناتك لحساب السعرات والماكروز وفق أحدث المعادلات الرياضية",
                    color = TextSecondary,
                    fontSize = 12.sp,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
            }
        }

        if (errorMessage != null) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = ProteinRed.copy(alpha = 0.2f)),
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = errorMessage ?: "",
                        color = ProteinRed,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }
        }

        // 1. Name & Gender
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(text = "1. الاسم والجنس", fontWeight = FontWeight.Bold, color = TextPrimary)

                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text("الاسم أو اللقب الرياضي") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EmeraldPrimary,
                            unfocusedBorderColor = DarkCardLighter,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        )
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Button(
                            onClick = {
                                gender = Gender.MALE
                                if (bodyFat == "23") bodyFat = "18"
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (gender == Gender.MALE) EmeraldPrimary else DarkBackground
                            ),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(text = "ذكر", color = if (gender == Gender.MALE) DarkBackground else TextSecondary, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = {
                                gender = Gender.FEMALE
                                if (bodyFat == "18") bodyFat = "23"
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (gender == Gender.FEMALE) EmeraldPrimary else DarkBackground
                            ),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(text = "أنثى", color = if (gender == Gender.FEMALE) DarkBackground else TextSecondary, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        // 2. Weight & Body Fat
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(text = "2. الوزن ونسبة الدهون", fontWeight = FontWeight.Bold, color = TextPrimary)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        OutlinedTextField(
                            value = weightKg,
                            onValueChange = { weightKg = it },
                            label = { Text("الوزن (كجم)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = EmeraldPrimary,
                                unfocusedBorderColor = DarkCardLighter,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            )
                        )

                        OutlinedTextField(
                            value = bodyFat,
                            onValueChange = { bodyFat = it },
                            label = { Text("نسبة الدهون (%)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = EmeraldPrimary,
                                unfocusedBorderColor = DarkCardLighter,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            )
                        )
                    }
                }
            }
        }

        // 3. Goal Mode
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(text = "3. الهدف التدريبي الحالي", fontWeight = FontWeight.Bold, color = TextPrimary)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        GoalButton(
                            title = "تنشيف (-500)",
                            selected = goalMode == GoalMode.CUTTING,
                            onClick = { goalMode = GoalMode.CUTTING },
                            modifier = Modifier.weight(1f)
                        )
                        GoalButton(
                            title = "ثبات الوزن",
                            selected = goalMode == GoalMode.NORMAL,
                            onClick = { goalMode = GoalMode.NORMAL },
                            modifier = Modifier.weight(1f)
                        )
                        GoalButton(
                            title = "تضخيم (+300)",
                            selected = goalMode == GoalMode.BULKING,
                            onClick = { goalMode = GoalMode.BULKING },
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
        }

        // 4. Sports Activity Selection
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = DarkCard)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(text = "4. اختر رياضتك الأساسية", fontWeight = FontWeight.Bold, color = TextPrimary)

                    OutlinedTextField(
                        value = activitySearch,
                        onValueChange = { activitySearch = it },
                        placeholder = { Text("ابحث في قائمة الرياضات...") },
                        leadingIcon = { Icon(imageVector = Icons.Default.Search, contentDescription = null, tint = TextMuted) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EmeraldPrimary,
                            unfocusedBorderColor = DarkCardLighter,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        )
                    )

                    filteredActivities.take(6).forEach { act ->
                        val isSelected = act.id == selectedActivityId
                        Surface(
                            color = if (isSelected) EmeraldPrimary.copy(alpha = 0.2f) else DarkBackground,
                            shape = RoundedCornerShape(8.dp),
                            border = if (isSelected) androidx.compose.foundation.BorderStroke(1.dp, EmeraldPrimary) else null,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { selectedActivityId = act.id }
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(text = act.nameAr, color = TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                Text(text = "معامل: ${act.activityFactor}", color = TextSecondary, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        // Submit Button
        item {
            Button(
                onClick = {
                    errorMessage = null
                    val w = weightKg.toDoubleOrNull()
                    val bf = bodyFat.toDoubleOrNull()

                    if (w == null || w <= 20 || w > 350) {
                        errorMessage = "يرجى إدخال وزن صحيح بين 20 و 350 كجم"
                        return@Button
                    }
                    if (bf == null || bf < 2 || bf > 65) {
                        errorMessage = "يرجى إدخال نسبة دهون صحيحة بين 2% و 65%"
                        return@Button
                    }

                    onSaveProfile(
                        UserProfile(
                            name = name.trim().ifEmpty { "الرياضي" },
                            gender = gender,
                            weightKg = w,
                            bodyFatPercentage = bf,
                            activityId = selectedActivityId,
                            goalMode = goalMode,
                            isOnboarded = true
                        )
                    )
                },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary)
            ) {
                Text(
                    text = "حفظ ومتابعة إلى الداشبورد",
                    color = DarkBackground,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    modifier = Modifier.padding(vertical = 4.dp)
                )
            }
        }
    }
}

@Composable
private fun GoalButton(title: String, selected: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick,
        modifier = modifier,
        colors = ButtonDefaults.buttonColors(
            containerColor = if (selected) EmeraldPrimary else DarkBackground
        ),
        shape = RoundedCornerShape(8.dp),
        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 10.dp)
    ) {
        Text(
            text = title,
            color = if (selected) DarkBackground else TextSecondary,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
        )
    }
}
