package com.example.tvlauncher.data

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

data class Wallpaper(
    val name: String,
    val colors: List<Color>,
    val imageUrl: String? = null
)

object WallpaperManager {
    val presets = listOf(
        Wallpaper("Starry Night", listOf(Color(0xFF000C18), Color(0xFF001F3F))),
        Wallpaper("Twilight Mountain", listOf(Color(0xFF1A1A2E), Color(0xFF16213E))),
        Wallpaper("Northern Lights", listOf(Color(0xFF0B3D3D), Color(0xFF000000))),
        Wallpaper("Sunset Clouds", listOf(Color(0xFF2D1B33), Color(0xFF1A0B2E))),
        Wallpaper("Misty Pine", listOf(Color(0xFF1B262C), Color(0xFF0F4C75))),
        Wallpaper("Deep Ocean", listOf(Color(0xFF001219), Color(0xFF002855)))
    )
}
