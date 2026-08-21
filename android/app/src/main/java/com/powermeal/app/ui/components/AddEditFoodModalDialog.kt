package com.powermeal.app.ui.components

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.powermeal.app.domain.model.FoodCategory
import com.powermeal.app.domain.model.FoodItem
import com.powermeal.app.ui.theme.*

@Composable
fun AddEditFoodModalDialog(
    isOpen: Boolean,
    onClose: () -> Unit,
    onSave: (food: FoodItem, isOfficial: Boolean) -> Unit,
    isAdmin: Boolean = false
) {
    if (!isOpen) return

    var nameAr by remember { mutableStateOf("") }
    var nameEn by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf(FoodCategory.PROTEIN) }
    var servingSizeStr by remember { mutableStateOf("100") }
    var servingUnit by remember { mutableStateOf("جرام") }

    var proteinStr by remember { mutableStateOf("20") }
    var carbsStr by remember { mutableStateOf("10") }
    var fatStr by remember { mutableStateOf("3") }
    var isOfficial by remember { mutableStateOf(isAdmin) }
    var validationError by remember { mutableStateOf<String?>(null) }

    val p = proteinStr.toDoubleOrNull() ?: 0.0
    val c = carbsStr.toDoubleOrNull() ?: 0.0
    val f = fatStr.toDoubleOrNull() ?: 0.0
    val estimatedCals = Math.round((p * 4.0) + (c * 4.0) + (f * 9.0))

    Dialog(onDismissRequest = onClose) {
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = DarkCard),
            modifier = Modifier.fillMaxWidth().fillMaxHeight(0.85f)
        ) {
            LazyColumn(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (isOfficial && isAdmin) "إضافة صنف رسمي للنظام" else "إضافة صنف مخصص",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        IconButton(onClick = onClose) {
                            Icon(imageVector = Icons.Default.Close, contentDescription = "إغلاق", tint = TextMuted)
                        }
                    }
                }

                if (validationError != null) {
                    item {
                        Surface(
                            color = ProteinRed.copy(alpha = 0.2f),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = validationError ?: "",
                                color = ProteinRed,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(8.dp)
                            )
                        }
                    }
                }

                item {
                    OutlinedTextField(
                        value = nameAr,
                        onValueChange = {
                            nameAr = it
                            validationError = null
                        },
                        label = { Text("اسم الصنف باللغة العربية *") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EmeraldPrimary,
                            unfocusedBorderColor = DarkCardLighter,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        )
                    )
                }

                item {
                    OutlinedTextField(
                        value = nameEn,
                        onValueChange = { nameEn = it },
                        label = { Text("الاسم بالإنجليزية (اختياري)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EmeraldPrimary,
                            unfocusedBorderColor = DarkCardLighter,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        )
                    )
                }

                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = servingSizeStr,
                            onValueChange = { servingSizeStr = it },
                            label = { Text("حجم الحصة (g)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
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
                            value = servingUnit,
                            onValueChange = { servingUnit = it },
                            label = { Text("وحدة القياس") },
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

                item {
                    Text(text = "الماكروز لكل حصة (${servingSizeStr} $servingUnit)", color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }

                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = proteinStr,
                            onValueChange = { proteinStr = it },
                            label = { Text("بروتين (g)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = ProteinRed,
                                unfocusedBorderColor = DarkCardLighter,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            )
                        )

                        OutlinedTextField(
                            value = carbsStr,
                            onValueChange = { carbsStr = it },
                            label = { Text("كارب (g)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = CarbAmber,
                                unfocusedBorderColor = DarkCardLighter,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            )
                        )

                        OutlinedTextField(
                            value = fatStr,
                            onValueChange = { fatStr = it },
                            label = { Text("دهون (g)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = FatBlue,
                                unfocusedBorderColor = DarkCardLighter,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            )
                        )
                    }
                }

                item {
                    Surface(
                        color = DarkBackground,
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "إجمالي السعرات المحسوبة تلقائياً: $estimatedCals سعرة",
                            color = EmeraldLight,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }

                if (isAdmin) {
                    item {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(text = "صنف رسمي لجميع المستخدمين", color = TextPrimary, fontSize = 12.sp)
                            Switch(
                                checked = isOfficial,
                                onCheckedChange = { isOfficial = it },
                                colors = SwitchDefaults.colors(checkedThumbColor = EmeraldPrimary)
                            )
                        }
                    }
                }

                item {
                    Button(
                        onClick = {
                            if (nameAr.isBlank()) {
                                validationError = "يرجى إدخال اسم الطعام بالعربية"
                                return@Button
                            }
                            val ref = servingSizeStr.toDoubleOrNull() ?: 100.0
                            if (ref <= 0) {
                                validationError = "يرجى إدخال حجم حصة صحيح"
                                return@Button
                            }

                            val pGrams = proteinStr.toDoubleOrNull() ?: 0.0
                            val cGrams = carbsStr.toDoubleOrNull() ?: 0.0
                            val fGrams = fatStr.toDoubleOrNull() ?: 0.0

                            val newFood = FoodItem(
                                id = "custom_${System.currentTimeMillis()}",
                                nameAr = nameAr.trim(),
                                nameEn = nameEn.trim().ifEmpty { null },
                                category = selectedCategory,
                                referenceAmountGrams = ref,
                                servingUnit = servingUnit.trim().ifEmpty { "جرام" },
                                proteinPerGram = pGrams / ref,
                                carbPerGram = cGrams / ref,
                                fatPerGram = fGrams / ref,
                                caloriesPerGram = ((pGrams * 4.0) + (cGrams * 4.0) + (fGrams * 9.0)) / ref,
                                isOfficial = isOfficial && isAdmin
                            )
                            onSave(newFood, isOfficial && isAdmin)
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary)
                    ) {
                        Text(text = "حفظ الصنف", color = DarkBackground, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
