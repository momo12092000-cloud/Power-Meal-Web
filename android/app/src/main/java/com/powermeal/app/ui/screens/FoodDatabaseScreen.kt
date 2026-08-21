package com.powermeal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import com.powermeal.app.domain.model.FoodCategory
import com.powermeal.app.domain.model.FoodItem
import com.powermeal.app.ui.theme.*

@Composable
fun FoodDatabaseScreen(
    foods: List<FoodItem>,
    favorites: Set<String>,
    onToggleFavorite: (String) -> Unit,
    onFoodClick: (FoodItem) -> Unit,
    onAddCustomFoodClick: () -> Unit,
    onDeleteFoodClick: ((String) -> Unit)? = null,
    isAdmin: Boolean = false,
    modifier: Modifier = Modifier
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf<String?>("all") }
    var filterFavoritesOnly by remember { mutableStateOf(false) }

    val categories = listOf(
        "all" to "الكل",
        "protein" to "البروتين",
        "carbs" to "الكربوهيدرات",
        "fat" to "الدهون الصحية",
        "vegetables" to "الخضروات",
        "fruits" to "الفواكه",
        "supplements" to "المكملات"
    )

    val filteredFoods = foods.filter { food ->
        val matchesSearch = searchQuery.isBlank() ||
                food.nameAr.contains(searchQuery, ignoreCase = true) ||
                (food.nameEn?.contains(searchQuery, ignoreCase = true) == true)
        val matchesCategory = selectedCategory == "all" || food.category.value == selectedCategory
        val matchesFavorites = !filterFavoritesOnly || favorites.contains(food.id)
        matchesSearch && matchesCategory && matchesFavorites
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = onAddCustomFoodClick,
                containerColor = EmeraldPrimary,
                contentColor = DarkBackground
            ) {
                Icon(imageVector = Icons.Default.Add, contentDescription = "إضافة صنف جديد")
            }
        },
        containerColor = DarkBackground
    ) { paddingValues ->
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
        ) {
            // Search Input
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text(text = "ابحث عن طعام أو صنف...", color = TextMuted) },
                leadingIcon = { Icon(imageVector = Icons.Default.Search, contentDescription = null, tint = TextMuted) },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(onClick = { searchQuery = "" }) {
                            Icon(imageVector = Icons.Default.Clear, contentDescription = null, tint = TextMuted)
                        }
                    }
                },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = EmeraldPrimary,
                    unfocusedBorderColor = DarkCardLighter,
                    focusedTextColor = TextPrimary,
                    unfocusedTextColor = TextPrimary,
                    focusedContainerColor = DarkCard,
                    unfocusedContainerColor = DarkCard
                )
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Category Chips Row
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                item {
                    FilterChip(
                        selected = filterFavoritesOnly,
                        onClick = { filterFavoritesOnly = !filterFavoritesOnly },
                        label = { Text(text = "المفضلة", fontSize = 12.sp) },
                        leadingIcon = {
                            Icon(
                                imageVector = if (filterFavoritesOnly) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                                contentDescription = null,
                                tint = if (filterFavoritesOnly) ProteinRed else TextMuted,
                                modifier = Modifier.size(16.dp)
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = ProteinRed.copy(alpha = 0.2f),
                            selectedLabelColor = TextPrimary,
                            containerColor = DarkCard,
                            labelColor = TextSecondary
                        )
                    )
                }

                items(categories) { (catKey, catLabel) ->
                    val isSelected = !filterFavoritesOnly && selectedCategory == catKey
                    FilterChip(
                        selected = isSelected,
                        onClick = {
                            filterFavoritesOnly = false
                            selectedCategory = catKey
                        },
                        label = { Text(text = catLabel, fontSize = 12.sp) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = EmeraldPrimary,
                            selectedLabelColor = DarkBackground,
                            containerColor = DarkCard,
                            labelColor = TextSecondary
                        )
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Results count
            Text(
                text = "${filteredFoods.size} صنف غذائي متاح",
                color = TextMuted,
                fontSize = 12.sp,
                modifier = Modifier.padding(bottom = 8.dp)
            )

            // Foods List
            if (filteredFoods.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "لم يتم العثور على أطعمة مطابقة للبحث",
                        color = TextSecondary
                    )
                }
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(filteredFoods, key = { it.id }) { food ->
                        val isFav = favorites.contains(food.id)
                        val refGrams = food.referenceAmountGrams
                        val calPerRef = (food.caloriesPerGram * refGrams).toInt()
                        val protPerRef = Math.round(food.proteinPerGram * refGrams * 10.0) / 10.0
                        val carbPerRef = Math.round(food.carbPerGram * refGrams * 10.0) / 10.0
                        val fatPerRef = Math.round(food.fatPerGram * refGrams * 10.0) / 10.0

                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onFoodClick(food) },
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
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Text(
                                            text = food.nameAr,
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = TextPrimary
                                        )
                                        if (food.isOfficial) {
                                            Surface(
                                                color = EmeraldPrimary.copy(alpha = 0.15f),
                                                shape = RoundedCornerShape(4.dp)
                                            ) {
                                                Text(
                                                    text = "رسمي",
                                                    color = EmeraldLight,
                                                    fontSize = 10.sp,
                                                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp)
                                                )
                                            }
                                        } else {
                                            Surface(
                                                color = CarbAmber.copy(alpha = 0.15f),
                                                shape = RoundedCornerShape(4.dp)
                                            ) {
                                                Text(
                                                    text = "مخصص",
                                                    color = CarbAmber,
                                                    fontSize = 10.sp,
                                                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp)
                                                )
                                            }
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = "لكل ${refGrams.toInt()} ${food.servingUnit}: $calPerRef سعرة | بروتين: ${protPerRef}g | كارب: ${carbPerRef}g | دهون: ${fatPerRef}g",
                                        color = TextSecondary,
                                        fontSize = 12.sp
                                    )
                                }

                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    IconButton(onClick = { onToggleFavorite(food.id) }) {
                                        Icon(
                                            imageVector = if (isFav) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                                            contentDescription = "تفضيل",
                                            tint = if (isFav) ProteinRed else TextMuted
                                        )
                                    }
                                    if ((!food.isOfficial || isAdmin) && onDeleteFoodClick != null) {
                                        IconButton(onClick = { onDeleteFoodClick(food.id) }) {
                                            Icon(
                                                imageVector = Icons.Default.Delete,
                                                contentDescription = "حذف الصنف",
                                                tint = TextMuted
                                            )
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
