package com.example.tvlauncher.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.foundation.lazy.list.TvLazyRow
import androidx.tv.foundation.lazy.list.items
import androidx.tv.material3.*
import com.example.tvlauncher.data.AppInfo
import com.example.tvlauncher.data.AppManager
import com.example.tvlauncher.data.WallpaperManager
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun HomeScreen() {
    val context = LocalContext.current
    val appManager = remember { AppManager(context) }
    val inputManager = remember { InputManager(context) }
    var selectedWallpaper by remember { mutableStateOf(WallpaperManager.presets[0]) }
    var currentTime by remember { mutableStateOf("") }
    
    val priorityApps = remember { appManager.getPriorityApps() }
    val allApps = remember { appManager.getInstalledApps() }
    val hdmiInputs = remember { inputManager.getHdmiInputs() }
    var showInputs by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        while (true) {
            currentTime = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
            kotlinx.coroutines.delay(1000)
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        // Background Wallpaper
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        colors = selectedWallpaper.colors + listOf(Color.Black.copy(alpha = 0.9f))
                    )
                )
        )

        Column(modifier = Modifier.fillMaxSize()) {
            // Top Nav Bar
            TopNavBar(
                time = currentTime,
                onWallpaperClick = {
                    val currentIndex = WallpaperManager.presets.indexOf(selectedWallpaper)
                    selectedWallpaper = WallpaperManager.presets[(currentIndex + 1) % WallpaperManager.presets.size]
                },
                onInputsClick = { showInputs = !showInputs }
            )

            if (showInputs) {
                Text(
                    "Inputs",
                    modifier = Modifier.padding(start = 48.dp, top = 24.dp, bottom = 8.dp),
                    color = Color.White.copy(alpha = 0.7f),
                    style = MaterialTheme.typography.labelLarge
                )
                TvLazyRow(
                    modifier = Modifier.fillMaxWidth(),
                    contentPadding = PaddingValues(horizontal = 48.dp),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    items(hdmiInputs) { input ->
                        InputCard(input) { inputManager.switchToInput(input) }
                    }
                }
            }

            // Featured Apps (Dock)
            Text(
                "Featured",
                modifier = Modifier.padding(start = 48.dp, top = 24.dp, bottom = 8.dp),
                color = Color.White.copy(alpha = 0.7f),
                style = MaterialTheme.typography.labelLarge
            )
            TvLazyRow(
                modifier = Modifier.fillMaxWidth(),
                contentPadding = PaddingValues(horizontal = 48.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(priorityApps) { app ->
                    AppCard(app, isFeatured = true) {
                        app.intent?.let { context.startActivity(it) }
                    }
                }
            }

            // All Apps
            Text(
                "Apps",
                modifier = Modifier.padding(start = 48.dp, top = 32.dp, bottom = 8.dp),
                color = Color.White.copy(alpha = 0.7f),
                style = MaterialTheme.typography.labelLarge
            )
            LazyVerticalGrid(
                columns = GridCells.Fixed(6),
                contentPadding = PaddingValues(horizontal = 48.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(allApps) { app ->
                    AppCard(app, isFeatured = false) {
                        app.intent?.let { context.startActivity(it) }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun TopNavBar(time: String, onWallpaperClick: () -> Unit, onInputsClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(80.dp)
            .background(Color.White.copy(alpha = 0.05f))
            .padding(horizontal = 48.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(32.dp)) {
            NavButton("Home", isSelected = true, onClick = {})
            NavButton("Apps", onClick = {})
            NavButton("Inputs", onClick = onInputsClick)
            IconButton(onClick = onWallpaperClick) {
                Icon(Icons.Default.Palette, contentDescription = "Wallpaper", tint = Color.White)
            }
        }
        Text(
            time,
            color = Color.White,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Light
        )
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun NavButton(text: String, isSelected: Boolean = false, onClick: () -> Unit) {
    var isFocused by remember { mutableStateOf(false) }
    Text(
        text,
        modifier = Modifier
            .onFocusChanged { isFocused = it.isFocused }
            .focusable()
            .padding(vertical = 8.dp),
        color = if (isFocused || isSelected) Color.White else Color.White.copy(alpha = 0.5f),
        style = MaterialTheme.typography.titleMedium,
        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
    )
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun InputCard(input: android.media.tv.TvInputInfo, onClick: () -> Unit) {
    var isFocused by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(if (isFocused) 1.08f else 1.0f)
    val borderColor by animateColorAsState(if (isFocused) Color.White else Color.Transparent)

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .width(160.dp)
            .scale(scale)
            .onFocusChanged { isFocused = it.isFocused }
            .focusable()
            .clip(RoundedCornerShape(12.dp))
            .background(if (isFocused) Color.White.copy(alpha = 0.1f) else Color.Black.copy(alpha = 0.2f))
            .border(2.dp, borderColor, RoundedCornerShape(12.dp))
            .padding(12.dp)
    ) {
        Icon(Icons.Default.SettingsInputHdmi, contentDescription = null, tint = Color.White, modifier = Modifier.size(48.dp))
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            "HDMI ${input.id.takeLast(1)}",
            color = Color.White,
            style = MaterialTheme.typography.labelMedium
        )
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun AppCard(app: AppInfo, isFeatured: Boolean, onClick: () -> Unit) {
    var isFocused by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(if (isFocused) 1.08f else 1.0f)
    val borderColor by animateColorAsState(if (isFocused) Color.White else Color.Transparent)

    Surface(
        onClick = onClick,
        modifier = Modifier
            .width(if (isFeatured) 200.dp else 160.dp)
            .scale(scale)
            .onFocusChanged { isFocused = it.isFocused },
        shape = ClickableSurfaceDefaults.shape(RoundedCornerShape(12.dp)),
        colors = ClickableSurfaceDefaults.colors(
            containerColor = if (isFocused) Color.White.copy(alpha = 0.1f) else Color.Black.copy(alpha = 0.2f),
            focusedContainerColor = Color.White.copy(alpha = 0.15f)
        ),
        border = ClickableSurfaceDefaults.border(
            border = Border(
                BorderStroke(2.dp, borderColor),
                shape = RoundedCornerShape(12.dp)
            )
        )
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(16f / 9f)
                    .background(Color.DarkGray, RoundedCornerShape(8.dp)),
                contentAlignment = Alignment.Center
            ) {
                if (app.icon != null) {
                    Text(app.name.take(1), color = Color.White, style = MaterialTheme.typography.headlineMedium)
                } else {
                    Icon(Icons.Default.Apps, contentDescription = null, tint = Color.White.copy(alpha = 0.5f))
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                app.name,
                color = Color.White,
                style = MaterialTheme.typography.labelMedium,
                maxLines = 1,
                fontWeight = if (isFocused) FontWeight.Bold else FontWeight.Normal
            )
        }
    }
}
