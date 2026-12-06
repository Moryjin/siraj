package com.app.sirajmessenger.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.sp
import com.app.sirajmessenger.R
import com.app.sirajmessenger.data.model.AppThemeMode

val ReadexProFamily = FontFamily(
    Font(R.font.readex_pro_semibold, FontWeight.SemiBold),
    Font(R.font.readex_pro_bold, FontWeight.Bold),
)

val IbmPlexArabicFamily = FontFamily(
    Font(R.font.ibm_plex_sans_arabic_regular, FontWeight.Normal),
    Font(R.font.ibm_plex_sans_arabic_medium, FontWeight.Medium),
    Font(R.font.ibm_plex_sans_arabic_semibold, FontWeight.SemiBold),
    Font(R.font.ibm_plex_sans_arabic_bold, FontWeight.Bold),
)

@Immutable
data class SirajPalette(
    val isDark: Boolean,
    val background: Color,
    val surface: Color,
    val elevated: Color,
    val border: Color,
    val text: Color,
    val muted: Color,
    val primary: Color,
    val primaryInk: Color,
    val primarySoft: Color,
    val mint: Color,
    val mintSoft: Color,
    val danger: Color,
    val dangerSoft: Color,
    val nightCard: Color,
    val nightText: Color,
    val nightMuted: Color,
    val myBubble: Color,
    val myBubbleText: Color,
    val theirBubble: Color,
)

val SirajLightPalette = SirajPalette(
    isDark = false,
    background = Color(0xFFF8F5EE),
    surface = Color(0xFFFFFFFF),
    elevated = Color(0xFFF1ECE0),
    border = Color(0xFFE4DCCB),
    text = Color(0xFF141933),
    muted = Color(0xFF646C84),
    primary = Color(0xFFD97706),
    primaryInk = Color(0xFFFFFFFF),
    primarySoft = Color(0x1FD97706),
    mint = Color(0xFF0F766E),
    mintSoft = Color(0x1C0F766E),
    danger = Color(0xFFC53B3B),
    dangerSoft = Color(0x1CC53B3B),
    nightCard = Color(0xFF141933),
    nightText = Color(0xFFF9F6EE),
    nightMuted = Color(0xFFA9B2CC),
    myBubble = Color(0xFF141933),
    myBubbleText = Color(0xFFFDFBF6),
    theirBubble = Color(0xFFFFFFFF),
)

val SirajDarkPalette = SirajPalette(
    isDark = true,
    background = Color(0xFF0C1020),
    surface = Color(0xFF141A30),
    elevated = Color(0xFF1B2340),
    border = Color(0xFF273154),
    text = Color(0xFFF5F1E8),
    muted = Color(0xFF9AA4C0),
    primary = Color(0xFFF59E0B),
    primaryInk = Color(0xFF120F0A),
    primarySoft = Color(0x26F59E0B),
    mint = Color(0xFF2DD4BF),
    mintSoft = Color(0x222DD4BF),
    danger = Color(0xFFF87171),
    dangerSoft = Color(0x24F87171),
    nightCard = Color(0xFF151C36),
    nightText = Color(0xFFF8F5EE),
    nightMuted = Color(0xFFA0AAC6),
    myBubble = Color(0xFFF59E0B),
    myBubbleText = Color(0xFF120F0A),
    theirBubble = Color(0xFF171F39),
)

val SirajAmoledPalette = SirajDarkPalette.copy(
    background = Color(0xFF000000),
    surface = Color(0xFF0D1120),
    elevated = Color(0xFF151B30),
    border = Color(0xFF222A44),
    nightCard = Color(0xFF0F1426),
    theirBubble = Color(0xFF101629),
)

val LocalSirajPalette = staticCompositionLocalOf { SirajDarkPalette }

val SirajTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = ReadexProFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 36.sp,
    ),
    headlineMedium = TextStyle(
        fontFamily = ReadexProFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 30.sp,
    ),
    titleLarge = TextStyle(
        fontFamily = ReadexProFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 26.sp,
    ),
    titleMedium = TextStyle(
        fontFamily = ReadexProFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 22.sp,
    ),
    bodyLarge = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 23.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 20.sp,
    ),
    bodySmall = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.5.sp,
        lineHeight = 17.sp,
    ),
    labelLarge = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
    ),
    labelMedium = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.5.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = IbmPlexArabicFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 10.sp,
    ),
)

@Composable
fun SirajTheme(
    themeMode: AppThemeMode,
    isRtl: Boolean = true,
    content: @Composable () -> Unit,
) {
    val palette = when (themeMode) {
        AppThemeMode.LIGHT -> SirajLightPalette
        AppThemeMode.DARK -> SirajDarkPalette
        AppThemeMode.AMOLED -> SirajAmoledPalette
    }

    val colorScheme = if (palette.isDark) {
        darkColorScheme(
            primary = palette.primary,
            onPrimary = palette.primaryInk,
            secondary = palette.mint,
            background = palette.background,
            onBackground = palette.text,
            surface = palette.surface,
            onSurface = palette.text,
            surfaceVariant = palette.elevated,
            onSurfaceVariant = palette.muted,
            outline = palette.border,
            error = palette.danger,
        )
    } else {
        lightColorScheme(
            primary = palette.primary,
            onPrimary = palette.primaryInk,
            secondary = palette.mint,
            background = palette.background,
            onBackground = palette.text,
            surface = palette.surface,
            onSurface = palette.text,
            surfaceVariant = palette.elevated,
            onSurfaceVariant = palette.muted,
            outline = palette.border,
            error = palette.danger,
        )
    }

    CompositionLocalProvider(
        LocalSirajPalette provides palette,
        LocalLayoutDirection provides if (isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr,
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = SirajTypography,
            content = content,
        )
    }
}
