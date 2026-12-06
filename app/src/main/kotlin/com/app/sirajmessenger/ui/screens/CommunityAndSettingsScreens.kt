package com.app.sirajmessenger.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.Create
import androidx.compose.material.icons.rounded.Devices
import androidx.compose.material.icons.rounded.DynamicFeed
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Security
import androidx.compose.material.icons.rounded.WifiTethering
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.app.sirajmessenger.SirajViewModel
import com.app.sirajmessenger.data.model.AppLanguage
import com.app.sirajmessenger.data.model.AppThemeMode
import com.app.sirajmessenger.data.model.SirajAccentPreset
import com.app.sirajmessenger.ui.components.AvatarBadge
import com.app.sirajmessenger.ui.components.LanternEmptyCard
import com.app.sirajmessenger.ui.components.StatusChip
import com.app.sirajmessenger.ui.theme.LocalSirajPalette

@Composable
fun CommunityScreen(vm: SirajViewModel) {
    val palette = LocalSirajPalette.current
    val state by vm.state.collectAsState()
    var draft by remember { mutableStateOf("") }

    val blockedSet = remember(state.blockedHandles) {
        state.blockedHandles.map { it.lowercase() }.toSet()
    }
    val posts = remember(state.posts, blockedSet) {
        state.posts.filter { it.authorHandle.lowercase() !in blockedSet }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding(),
        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column {
                Text("مساحتك الاجتماعية", style = MaterialTheme.typography.labelSmall, color = palette.primary)
                Text("المجتمع", style = MaterialTheme.typography.headlineLarge, color = palette.text)
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = palette.surface,
                border = BorderStroke(1.dp, palette.border),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = draft,
                        onValueChange = { draft = it },
                        placeholder = { Text("شارك فكرة أو تحديثاً جديداً…") },
                        minLines = 2,
                        maxLines = 5,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        enabled = draft.trim().length >= 2,
                        onClick = {
                            if (vm.addCommunityPost(draft)) draft = ""
                        },
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = palette.primary,
                            contentColor = palette.primaryInk,
                        ),
                        modifier = Modifier.align(Alignment.End),
                    ) {
                        Icon(Icons.Rounded.Create, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("نشر الآن", style = MaterialTheme.typography.labelLarge)
                    }
                }
            }
        }

        if (posts.isEmpty()) {
            item {
                LanternEmptyCard(
                    icon = Icons.Rounded.DynamicFeed,
                    title = "لا توجد منشورات بعد",
                    description = "مساحة المجتمع نظيفة وخالية من البيانات التجريبية — انشر أول فكرة لك أعلاه لتبدأ موجزك الخاص.",
                )
            }
        } else {
            items(posts, key = { it.id }) { post ->
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = palette.surface,
                    border = BorderStroke(1.dp, palette.border),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            AvatarBadge(name = post.authorName, colorHex = 0xFFD97706L, size = 40.dp)
                            Column(modifier = Modifier.weight(1f)) {
                                Text(post.authorName, style = MaterialTheme.typography.titleMedium, color = palette.text)
                                Text("${post.authorHandle} · ${post.createdAtLabel}", style = MaterialTheme.typography.labelSmall, color = palette.muted)
                            }
                        }
                        Text(post.text, style = MaterialTheme.typography.bodyLarge, color = palette.text)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .clickable { vm.togglePostLike(post.id) }
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                            ) {
                                Icon(
                                    imageVector = if (post.liked) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                                    contentDescription = "إعجاب",
                                    tint = if (post.liked) palette.danger else palette.muted,
                                    modifier = Modifier.size(19.dp),
                                )
                                Spacer(Modifier.width(4.dp))
                                Text("${post.likesCount}", style = MaterialTheme.typography.labelMedium, color = palette.muted)
                            }
                            IconButton(onClick = { vm.togglePostSave(post.id) }, modifier = Modifier.size(32.dp)) {
                                Icon(
                                    imageVector = if (post.saved) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                                    contentDescription = "حفظ",
                                    tint = if (post.saved) palette.primary else palette.muted,
                                    modifier = Modifier.size(19.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SettingsScreen(
    vm: SirajViewModel,
    onOpenProfile: () -> Unit,
    onOpenAccount: () -> Unit,
    onOpenDataBackup: () -> Unit,
    onOpenPrivacy: () -> Unit,
    onOpenVault: () -> Unit,
    onOpenLan: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val state by vm.state.collectAsState()
    val cloudSignedIn by vm.cloudSignedIn.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Column {
            Text("مركز التحكم", style = MaterialTheme.typography.labelSmall, color = palette.primary)
            Text("الإعدادات", style = MaterialTheme.typography.headlineLarge, color = palette.text)
        }

        Surface(
            onClick = onOpenProfile,
            shape = RoundedCornerShape(22.dp),
            color = palette.surface,
            border = BorderStroke(1.dp, palette.border),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                AvatarBadge(name = state.profile.name.ifBlank { "سراج" }, colorHex = 0xFFD97706L, size = 54.dp)
                Column(modifier = Modifier.weight(1f)) {
                    Text(state.profile.name.ifBlank { "حساب سراج" }, style = MaterialTheme.typography.titleMedium, color = palette.text)
                    Text(
                        state.profile.email.ifBlank {
                            if (state.profile.sirajId.isNotBlank()) "@${state.profile.sirajId}" else "أكمل بيانات ملفك الشخصي"
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.muted,
                    )
                }
                StatusChip(text = "المستوى ${state.profile.level}", mint = true)
            }
        }

        SettingsGroup("المظهر وهوية الفانوس") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf(
                    Triple(AppThemeMode.LIGHT, "فاتح", Color(0xFFF8F5EE)),
                    Triple(AppThemeMode.DARK, "داكن", Color(0xFF0C1020)),
                    Triple(AppThemeMode.AMOLED, "AMOLED", Color(0xFF000000)),
                ).forEach { (mode, title, swatch) ->
                    val selected = state.themeMode == mode
                    Surface(
                        onClick = { vm.setThemeMode(mode) },
                        shape = RoundedCornerShape(15.dp),
                        color = if (selected) palette.primarySoft else palette.elevated,
                        border = BorderStroke(1.5.dp, if (selected) palette.primary else palette.border),
                        modifier = Modifier.weight(1f),
                    ) {
                        Column(
                            modifier = Modifier.padding(vertical = 10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(24.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(swatch),
                            )
                            Text(
                                text = title,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (selected) palette.primary else palette.text,
                            )
                        }
                    }
                }
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp)
                    .padding(bottom = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf(
                    Triple(SirajAccentPreset.AMBER, "فانوس", Color(0xFFF59E0B)),
                    Triple(SirajAccentPreset.EMERALD, "واحة", Color(0xFF14B8A6)),
                    Triple(SirajAccentPreset.COBALT, "سماء", Color(0xFF3B82F6)),
                    Triple(SirajAccentPreset.ROSE, "ياقوت", Color(0xFFF43F5E)),
                ).forEach { (preset, label, color) ->
                    val active = state.accentPreset == preset
                    Surface(
                        onClick = { vm.setAccentPreset(preset) },
                        shape = RoundedCornerShape(12.dp),
                        color = if (active) palette.primarySoft else palette.elevated,
                        border = BorderStroke(1.2.dp, if (active) palette.primary else palette.border),
                        modifier = Modifier.weight(1f),
                    ) {
                        Row(
                            modifier = Modifier.padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(12.dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(color),
                            )
                            Spacer(Modifier.width(5.dp))
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (active) palette.primary else palette.text,
                            )
                        }
                    }
                }
            }
        }

        SettingsGroup("الحساب والبيانات") {
            SettingsTile(Icons.Rounded.Person, "الملف الشخصي وبطاقة QR", "الاسم والمعرّف ومشاركة رمز QR", onClick = onOpenProfile)
            HorizontalDivider(color = palette.border)
            SettingsTile(
                Icons.Rounded.CloudDone,
                "الحساب السحابي والبريد (OTP)",
                if (cloudSignedIn) "متصل الآن · ${state.profile.email}" else "سجّل بالبريد ورمز التأكيد للمراسلة عبر الإنترنت",
                onClick = onOpenAccount,
            )
            HorizontalDivider(color = palette.border)
            SettingsTile(Icons.Rounded.Devices, "النسخ الاحتياطي والأجهزة", "تصدير واستعادة JSON + إعداد Supabase مخصص", onClick = onOpenDataBackup)
        }

        SettingsGroup("الخصوصية والاتصال المحلي") {
            SettingsTile(Icons.Rounded.Security, "الخصوصية والأمان والحظر", "رمز الخزينة، حظر الحسابات، وتوثيق البلاغات", onClick = onOpenPrivacy)
            HorizontalDivider(color = palette.border)
            SettingsTile(Icons.Rounded.Lock, "المساحة الخاصة (المخفية)", "محادثاتك المقفلة برمز SHA-256", onClick = onOpenVault)
            HorizontalDivider(color = palette.border)
            SettingsTile(Icons.Rounded.WifiTethering, "غرفة LAN التلقائية (NSD)", "مراسلة محلية بدون إنترنت على نفس Wi-Fi", onClick = onOpenLan)
        }

        SettingsGroup("التفضيلات") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("إيصالات القراءة", style = MaterialTheme.typography.titleMedium, color = palette.text)
                    Text("إظهار حالة قراءة الرسائل", style = MaterialTheme.typography.bodySmall, color = palette.muted)
                }
                Switch(
                    checked = state.readReceipts,
                    onCheckedChange = { vm.setReadReceipts(it) },
                    colors = SwitchDefaults.colors(checkedTrackColor = palette.primary),
                )
            }
            HorizontalDivider(color = palette.border)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("الإشعارات المحلية", style = MaterialTheme.typography.titleMedium, color = palette.text)
                    Text("تنبيه عند وصول الرسائل الجديدة", style = MaterialTheme.typography.bodySmall, color = palette.muted)
                }
                Switch(
                    checked = state.notificationsEnabled,
                    onCheckedChange = { vm.setNotificationsEnabled(it) },
                    colors = SwitchDefaults.colors(checkedTrackColor = palette.primary),
                )
            }
            HorizontalDivider(color = palette.border)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("منع التقاط الشاشة (FLAG_SECURE)", style = MaterialTheme.typography.titleMedium, color = palette.text)
                    Text("حماية فعلية من لقطات الشاشة وتسجيلها عبر النظام", style = MaterialTheme.typography.bodySmall, color = palette.muted)
                }
                Switch(
                    checked = state.screenshotProtectionEnabled,
                    onCheckedChange = { vm.setScreenshotProtection(it) },
                    colors = SwitchDefaults.colors(checkedTrackColor = palette.primary),
                )
            }
            HorizontalDivider(color = palette.border)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("اتجاه الواجهة واللغة", style = MaterialTheme.typography.titleMedium, color = palette.text)
                    Text(
                        if (state.language == AppLanguage.ARABIC) "العربية الأصيلة (RTL)" else "English Layout (LTR)",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.muted,
                    )
                }
                Switch(
                    checked = state.language == AppLanguage.ARABIC,
                    onCheckedChange = { vm.setLanguage(if (it) AppLanguage.ARABIC else AppLanguage.ENGLISH) },
                    colors = SwitchDefaults.colors(checkedTrackColor = palette.primary),
                )
            }
        }

        Text(
            text = "سراج الإصدار 5.0.0-m2 · وحدات Kotlin + Room SQLite + Keystore AES-256-GCM + PBKDF2 · مفتوح المصدر (MIT)",
            style = MaterialTheme.typography.bodySmall,
            color = palette.muted,
            modifier = Modifier.padding(horizontal = 6.dp),
        )
    }
}

@Composable
private fun SettingsGroup(title: String, content: @Composable () -> Unit) {
    val palette = LocalSirajPalette.current
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(title, style = MaterialTheme.typography.labelLarge, color = palette.muted)
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = palette.surface,
            border = BorderStroke(1.dp, palette.border),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column { content() }
        }
    }
}

@Composable
private fun SettingsTile(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(palette.primarySoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, tint = palette.primary, modifier = Modifier.size(20.dp))
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleMedium, color = palette.text)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = palette.muted)
        }
        Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, contentDescription = null, tint = palette.muted)
    }
}
