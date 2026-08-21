package com.powermeal.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Scale
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.powermeal.app.domain.model.FoodItem
import com.powermeal.app.ui.theme.*

@Composable
fun AddFoodModalDialog(
    food: FoodItem,
    defaultMealId: Int = 1,
    onConfirm: (mealId: Int, quantityGrams: Double) -> Unit,
    onDismiss: () -> Unit
) {
    var selectedMealId by remember { mutableStateOf(defaultMealId) }
    var quantityGramsStr by remember { mutableStateOf(food.referenceAmountGrams.toInt().toString()) }

    val grams = quantityGramsStr.toDoubleOrNull() ?: 0.0
    val calcProtein = Math.round(food.proteinPerGram * grams * 10.0) / 10.0
    val calcCarbs = Math.round(food.carbPerGram * grams * 10.0) / 10.0
    val calcFat = Math.round(food.fatPerGram * grams * 10.0) / 10.0
    val calcCalories = Math.round((calcProtein * 4.0) + (calcCarbs * 4.0) + (calcFat * 9.0))

    val mealOptions = listOf(
        1 to "وجبة قبل التمرين",
        2 to "وجبة بعد التمرين",
        3 to "الوجبة الثالثة",
        4 to "الوجبة الرابعة",
        5 to "الوجبة الخامسة"
    )

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = DarkCard),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = food.nameAr,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    IconButton(onClick = onDismiss) {
                        Icon(imageVector = Icons.Default.Close, contentDescription = "إغلاق", tint = TextMuted)
                    }
                }

                // Target Meal Selector
                Text(text = "اختر الوجبة المستهدفة", color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    mealOptions.take(3).forEach { (id, name) ->
                        val isSelected = selectedMealId == id
                        Button(
                            onClick = { selectedMealId = id },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isSelected) EmeraldPrimary else DarkBackground
                            ),
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(4.dp)
                        ) {
                            Text(text = name, color = if (isSelected) DarkBackground else TextSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    mealOptions.drop(3).forEach { (id, name) ->
                        val isSelected = selectedMealId == id
                        Button(
                            onClick = { selectedMealId = id },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isSelected) EmeraldPrimary else DarkBackground
                            ),
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(4.dp)
                        ) {
                            Text(text = name, color = if (isSelected) DarkBackground else TextSecondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                // Quantity Input
                OutlinedTextField(
                    value = quantityGramsStr,
                    onValueChange = { quantityGramsStr = it },
                    label = { Text("الكمية المطلوبة بالجرام (g)") },
                    leadingIcon = { Icon(imageVector = Icons.Default.Scale, contentDescription = null, tint = EmeraldLight) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EmeraldPrimary,
                        unfocusedBorderColor = DarkCardLighter,
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary
                    )
                )

                // Real-time Calculated Nutrient Box
                Surface(
                    color = DarkBackground,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "القيمة الغذائية المحسوبة:", color = TextSecondary, fontSize = 12.sp)
                            Text(text = "$calcCalories سعرة", color = EmeraldLight, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "بروتين: ${calcProtein}g", color = ProteinRed, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text(text = "كارب: ${calcCarbs}g", color = CarbAmber, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text(text = "دهون: ${calcFat}g", color = FatBlue, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                // Action Buttons
                Button(
                    onClick = {
                        if (grams > 0) {
                            onConfirm(selectedMealId, grams)
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary)
                ) {
                    Text(text = "إضافة إلى الوجبة", color = DarkBackground, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
