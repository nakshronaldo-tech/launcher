package com.example.tvlauncher.data

import android.content.Context
import android.media.tv.TvInputInfo
import android.media.tv.TvInputManager
import android.content.Intent
import android.net.Uri

class InputManager(private val context: Context) {
    private val tvInputManager = context.getSystemService(Context.TV_INPUT_SERVICE) as TvInputManager

    fun getHdmiInputs(): List<TvInputInfo> {
        return tvInputManager.tvInputList.filter {
            it.type == TvInputInfo.TYPE_HDMI
        }
    }

    fun switchToInput(inputInfo: TvInputInfo) {
        val intent = Intent(Intent.ACTION_VIEW)
        intent.data = Uri.parse("content://android.media.tv/passthrough/${inputInfo.id}")
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }
}
