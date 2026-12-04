package com.nexus.retroid

import android.graphics.ColorMatrix
import com.nexus.retroid.core.model.VisionXProfile

/**
 * NEXUS VISION X — Subsistema de calibração visual para superfícies controladas pelo próprio app.
 * Nota técnica: Não altera pixels de aplicativos externos protegidos pelo sandbox do Android.
 */
object VisionEngine {

    val defaultPresets: List<VisionXProfile> = listOf(
        VisionXProfile(
            id = "retroid_classic",
            label = "Retroid Classic",
            saturation = 1.05f,
            contrast = 1.02f,
            brightness = 1.0f,
            gamma = 1.0f,
            colorTemp = 0.0f,
            sharpness = 0.25f,
            glow = 0.25f,
            vignette = 0.08f
        ),
        VisionXProfile(
            id = "vision_crisp",
            label = "Vision Crisp",
            saturation = 1.25f,
            contrast = 1.12f,
            brightness = 1.03f,
            gamma = 0.96f,
            colorTemp = 0.05f,
            sharpness = 0.72f,
            glow = 0.45f,
            vignette = 0.12f
        ),
        VisionXProfile(
            id = "retro_crt",
            label = "Retro CRT",
            saturation = 1.15f,
            contrast = 1.18f,
            brightness = 0.96f,
            gamma = 1.08f,
            colorTemp = -0.08f,
            sharpness = 0.3f,
            glow = 0.55f,
            vignette = 0.38f,
            crtEnabled = true,
            scanlines = 0.65f,
            pixelation = 0.2f,
            dithering = 0.25f
        ),
        VisionXProfile(
            id = "moto_e40_eco",
            label = "Moto E40 Eco",
            saturation = 1.08f,
            contrast = 1.04f,
            brightness = 1.0f,
            gamma = 1.0f,
            colorTemp = 0.0f,
            sharpness = 0.15f,
            glow = 0.10f,
            vignette = 0.0f
        )
    )

    fun buildColorMatrix(rawProfile: VisionXProfile): ColorMatrix {
        val profile = rawProfile.clamped()
        val matrix = ColorMatrix()
        matrix.setSaturation(profile.saturation)

        val c = profile.contrast
        val t = (1f - c) * 128f + (profile.brightness - 1f) * 45f
        val rWarm = if (profile.colorTemp > 0) 1f + profile.colorTemp * 0.08f else 1f
        val bCool = if (profile.colorTemp < 0) 1f - profile.colorTemp * 0.08f else 1f

        val contrastMatrix = ColorMatrix(
            floatArrayOf(
                c * rWarm, 0f, 0f, 0f, t,
                0f, c, 0f, 0f, t,
                0f, 0f, c * bCool, 0f, t,
                0f, 0f, 0f, 1f, 0f
            )
        )
        matrix.postConcat(contrastMatrix)
        return matrix
    }
}
