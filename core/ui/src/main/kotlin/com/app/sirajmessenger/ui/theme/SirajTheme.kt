package com.app.sirajmessenger.ui.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.app.sirajmessenger.core.ui.R
import com.app.sirajmessenger.data.model.AppThemeMode
import com.app.sirajmessenger.data.model.SirajAccentPreset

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
data class SirajSpacing(
    val xxs: Dp = 4.dp,
    val xs: Dp = 8.dp,
    val sm: Dp = 12.dp,
    val md: Dp = 16.dp,
    val lg: Dp = 20.dp,
    val xl: Dp = 24.dp,
    val xxl: Dp = 32.dp,
)

@Immutable
data class SirajRadii(
    val chip: Dp = 12.dp,
    val input: Dp = 14.dp,
    val button: Dp = 15.dp,
    val card: Dp = 20.dp,
    val bubble: Dp = 18.dp,
    val sheet: Dp = 26.dp,
)

@Immutable
data class SirajPalette(
    val isDark: Boolean,
    val isLiquidGlass: Boolean = false,
    val background: Color,
    val surface: Color,
    val elevated: Color,
    val border: Color,
    val glassRimTop: Color = Color.Transparent,
    val glassRimBottom: Color = Color.Transparent,
    val ambientOrbPrimary: Color = Color.Transparent,
    val ambientOrbSecondary: Color = Color.Transparent,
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

val SirajLiquidGlassDarkPalette = SirajPalette(
    isDark = true,
    isLiquidGlass = true,
    background = Color(0xFF060B16),
    surface = Color(0xB8131B32),
    elevated = Color(0xCC1C2847),
    border = Color(0x3DFFFFFF),
    glassRimTop = Color(0x5AFFFFFF),
    glassRimBottom = Color(0x18F59E0B),
    ambientOrbPrimary = Color(0x28F59E0B),
    ambientOrbSecondary = Color(0x263B82F6),
    text = Color(0xFFF8FAFC),
    muted = Color(0xFFA8B4D0),
    primary = Color(0xFFFBBF24),
    primaryInk = Color(0xFF140F05),
    primarySoft = Color(0x2EFBBF24),
    mint = Color(0xFF34D399),
    mintSoft = Color(0x2634D399),
    danger = Color(0xFFF87171),
    dangerSoft = Color(0x26F87171),
    nightCard = Color(0xC8141E38),
    nightText = Color(0xFFF8FAFC),
    nightMuted = Color(0xFFA8B4D0),
    myBubble = Color(0xFFF59E0B),
    myBubbleText = Color(0xFF140F05),
    theirBubble = Color(0xC218223D),
)

val SirajLiquidGlassLightPalette = SirajPalette(
    isDark = false,
    isLiquidGlass = true,
    background = Color(0xFFECF2FA),
    surface = Color(0xD8FFFFFF),
    elevated = Color(0xB8E2ECF8),
    border = Color(0xBFFFFFFF),
    glassRimTop = Color(0xF5FFFFFF),
    glassRimBottom = Color(0x28141933),
    ambientOrbPrimary = Color(0x26F59E0B),
    ambientOrbSecondary = Color(0x223B82F6),
    text = Color(0xFF0F172A),
    muted = Color(0xFF475569),
    primary = Color(0xFFC26705),
    primaryInk = Color(0xFFFFFFFF),
    primarySoft = Color(0x20C26705),
    mint = Color(0xFF0F766E),
    mintSoft = Color(0x1E0F766E),
    danger = Color(0xFFC53B3B),
    dangerSoft = Color(0x1CC53B3B),
    nightCard = Color(0xE8141B34),
    nightText = Color(0xFFF8FAFC),
    nightMuted = Color(0xFFB3C0DC),
    myBubble = Color(0xFF141B34),
    myBubbleText = Color(0xFFFFFFFF),
    theirBubble = Color(0xE6FFFFFF),
)

fun SirajPalette.withAccent(accent: SirajAccentPreset): SirajPalette = when (accent) {
    SirajAccentPreset.AMBER -> this
    SirajAccentPreset.EMERALD -> if (isDark) {
        copy(
            primary = Color(0xFF2DD4BF),
            primaryInk = Color(0xFF06201D),
            primarySoft = Color(0x262DD4BF),
            myBubble = Color(0xFF14B8A6),
            myBubbleText = Color(0xFF051A18),
        )
    } else {
        copy(
            primary = Color(0xFF0F766E),
            primaryInk = Color(0xFFFFFFFF),
            primarySoft = Color(0x1F0F766E),
            myBubble = Color(0xFF0F766E),
            myBubbleText = Color(0xFFFFFFFF),
        )
    }
    SirajAccentPreset.COBALT -> if (isDark) {
        copy(
            primary = Color(0xFF60A5FA),
            primaryInk = Color(0xFF09162B),
            primarySoft = Color(0x2660A5FA),
            myBubble = Color(0xFF3B82F6),
            myBubbleText = Color(0xFFFFFFFF),
        )
    } else {
        copy(
            primary = Color(0xFF2563EB),
            primaryInk = Color(0xFFFFFFFF),
            primarySoft = Color(0x1F2563EB),
            myBubble = Color(0xFF1D4ED8),
            myBubbleText = Color(0xFFFFFFFF),
        )
    }
    SirajAccentPreset.ROSE -> if (isDark) {
        copy(
            primary = Color(0xFFFB7185),
            primaryInk = Color(0xFF24070D),
            primarySoft = Color(0x26FB7185),
            myBubble = Color(0xFFF43F5E),
            myBubbleText = Color(0xFFFFFFFF),
        )
    } else {
        copy(
            primary = Color(0xFFE11D48),
            primaryInk = Color(0xFFFFFFFF),
            primarySoft = Color(0x1FE11D48),
            myBubble = Color(0xFFBE123C),
            myBubbleText = Color(0xFFFFFFFF),
        )
    }
}

val LocalSirajPalette = staticCompositionLocalOf { SirajDarkPalette }
val LocalSirajSpacing = staticCompositionLocalOf { SirajSpacing() }
val LocalSirajRadii = staticCompositionLocalOf { SirajRadii() }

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
    accentPreset: SirajAccentPreset = SirajAccentPreset.AMBER,
    isRtl: Boolean = true,
    content: @Composable () -> Unit,
) {
    val basePalette = when (themeMode) {
        AppThemeMode.LIQUID_GLASS_DARK -> SirajLiquidGlassDarkPalette
        AppThemeMode.LIQUID_GLASS_LIGHT -> SirajLiquidGlassLightPalette
        AppThemeMode.LIGHT -> SirajLightPalette
        AppThemeMode.DARK -> SirajDarkPalette
        AppThemeMode.AMOLED -> SirajAmoledPalette
    }
    val rawPalette = basePalette.withAccent(accentPreset)
    val animSpec = tween<Color>(durationMillis = 260)
    val animBg by animateColorAsState(rawPalette.background, animSpec, label = "sirajBg")
    val animSurface by animateColorAsState(rawPalette.surface, animSpec, label = "sirajSurface")
    val animElevated by animateColorAsState(rawPalette.elevated, animSpec, label = "sirajElevated")
    val animBorder by animateColorAsState(rawPalette.border, animSpec, label = "sirajBorder")
    val animText by animateColorAsState(rawPalette.text, animSpec, label = "sirajText")
    val animMuted by animateColorAsState(rawPalette.muted, animSpec, label = "sirajMuted")
    val animPrimary by animateColorAsState(rawPalette.primary, animSpec, label = "sirajPrimary")
    val palette = rawPalette.copy(
        background = animBg,
        surface = animSurface,
        elevated = animElevated,
        border = animBorder,
        text = animText,
        muted = animMuted,
        primary = animPrimary,
    )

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
        LocalSirajSpacing provides SirajSpacing(),
        LocalSirajRadii provides SirajRadii(),
        LocalSirajStrings provides if (isRtl) ArabicSirajStrings else EnglishSirajStrings,
        LocalLayoutDirection provides if (isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr,
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = SirajTypography,
            content = content,
        )
    }
}
