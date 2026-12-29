package com.example.tvlauncher.data

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.drawable.Drawable

data class AppInfo(
    val name: String,
    val packageName: String,
    val icon: Drawable?,
    val intent: Intent?
)

class AppManager(private val context: Context) {
    private val pm: PackageManager = context.packageManager

    private val priorityPackages = listOf(
        "com.google.android.youtube",
        "com.netflix.mediaclient",
        "com.sony.dtv.sonyliv",
        "com.amazon.amazonvideo.livingroom",
        "com.spotify.tv.android",
        "com.disney.hotstar",
        "in.startv.hotstar"
    )

    fun getInstalledApps(): List<AppInfo> {
        val intent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER)
        }
        val apps = pm.queryIntentActivities(intent, 0)
        return apps.map { resolveInfo ->
            AppInfo(
                name = resolveInfo.loadLabel(pm).toString(),
                packageName = resolveInfo.activityInfo.packageName,
                icon = resolveInfo.loadIcon(pm),
                intent = pm.getLeanbackLaunchIntentForPackage(resolveInfo.activityInfo.packageName)
            )
        }.sortedBy { it.name }
    }

    fun getPriorityApps(): List<AppInfo> {
        val allApps = getInstalledApps()
        val priorityApps = mutableListOf<AppInfo>()
        
        for (pkg in priorityPackages) {
            val app = allApps.find { it.packageName == pkg }
            if (app != null) {
                priorityApps.add(app)
            } else {
                // Fallback for non-installed priority apps
                priorityApps.add(AppInfo(
                    name = getFriendlyName(pkg),
                    packageName = pkg,
                    icon = null,
                    intent = null
                ))
            }
        }
        return priorityApps
    }

    private fun getFriendlyName(packageName: String): String {
        return when {
            packageName.contains("youtube") -> "YouTube"
            packageName.contains("netflix") -> "Netflix"
            packageName.contains("sonyliv") -> "Sony LIV"
            packageName.contains("amazonvideo") -> "Prime Video"
            packageName.contains("spotify") -> "Spotify"
            packageName.contains("hotstar") -> "Disney+"
            else -> "App"
        }
    }
}
