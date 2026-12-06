package com.app.sirajmessenger.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.AlternateEmail
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.Router
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.app.sirajmessenger.SirajViewModel
import com.app.sirajmessenger.data.lan.LanRoomMode
import com.app.sirajmessenger.data.lan.SIRAJ_LAN_PORT
import com.app.sirajmessenger.data.qr.ParsedSirajInvite
import com.app.sirajmessenger.data.qr.QrCodeUtils
import com.app.sirajmessenger.ui.components.SirajQrShareCard
import com.app.sirajmessenger.ui.components.SirajTopBar
import com.app.sirajmessenger.ui.components.StatusChip
import com.app.sirajmessenger.ui.theme.LocalSirajPalette
import kotlinx.coroutines.launch

@Composable
fun AddFriendScreen(
    vm: SirajViewModel,
    onBack: () -> Unit,
    onChatOpened: (String) -> Unit,
    onOpenLan: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val state by vm.state.collectAsState()
    val cloudSignedIn by vm.cloudSignedIn.collectAsState()
    val scope = rememberCoroutineScope()

    var input by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var offerLocalFallback by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var showQr by remember { mutableStateOf(false) }

    val myHandle = if (state.profile.sirajId.isNotBlank()) "@${state.profile.sirajId}" else "@siraj"
    val myInviteUri = QrCodeUtils.buildHandleInviteUri(myHandle)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding(),
    ) {
        SirajTopBar(title = "إضافة صديق", onBack = onBack)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 18.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = palette.surface,
                border = BorderStroke(1.dp, palette.border),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Box(
                        modifier = Modifier
                            .size(58.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(palette.primarySoft),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Rounded.PersonAdd, contentDescription = null, tint = palette.primary, modifier = Modifier.size(28.dp))
                    }
                    Spacer(Modifier.height(10.dp))
                    StatusChip(
                        text = if (cloudSignedIn) "بحث مباشر في قاعدة بيانات سراج" else "إضافة محلية فورية",
                        mint = cloudSignedIn,
                    )
                    Spacer(Modifier.height(10.dp))
                    Text("التواصل يبدأ بمعرّف سراج", style = MaterialTheme.typography.titleLarge, color = palette.text)
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "اكتب معرّف صديقك أو الصق رابط دعوة siraj://add/... دون مشاركة رقم هاتفك.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.muted,
                        textAlign = TextAlign.Center,
                    )
                }
            }

            OutlinedTextField(
                value = input,
                onValueChange = { input = it; error = ""; offerLocalFallback = false },
                label = { Text("معرّف سراج أو رابط الدعوة") },
                placeholder = { Text("@sara.ali أو siraj://add/sara") },
                leadingIcon = { Icon(Icons.Rounded.AlternateEmail, contentDescription = null, tint = palette.primary) },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth(),
            )

            if (error.isNotBlank()) {
                Text(error, color = palette.danger, style = MaterialTheme.typography.bodySmall)
            }

            Button(
                enabled = !busy,
                onClick = {
                    when (val parsed = QrCodeUtils.parseInvite(input)) {
                        is ParsedSirajInvite.LanRoom -> {
                            onOpenLan()
                            return@Button
                        }
                        is ParsedSirajInvite.Handle -> {
                            scope.launch {
                                busy = true
                                error = ""
                                val res = vm.addFriendOrStartCloudChat(parsed.handle, allowLocalFallback = !cloudSignedIn)
                                res.onSuccess { chatId -> onChatOpened(chatId) }
                                    .onFailure {
                                        error = it.message ?: "لم يُعثر على الحساب."
                                        offerLocalFallback = cloudSignedIn
                                    }
                                busy = false
                            }
                        }
                        ParsedSirajInvite.Invalid -> error = "اكتب معرّفاً صحيحاً مثل @sara أو رابط siraj://add/..."
                    }
                },
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = palette.primary,
                    contentColor = palette.primaryInk,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
            ) {
                if (busy) {
                    CircularProgressIndicator(modifier = Modifier.size(20.dp), color = palette.primaryInk, strokeWidth = 2.dp)
                } else {
                    Text("إضافة وفتح محادثة", style = MaterialTheme.typography.titleMedium)
                }
            }

            if (offerLocalFallback) {
                OutlinedButton(
                    onClick = {
                        scope.launch {
                            val parsed = QrCodeUtils.parseInvite(input) as? ParsedSirajInvite.Handle ?: return@launch
                            vm.addFriendOrStartCloudChat(parsed.handle, allowLocalFallback = true)
                                .onSuccess { onChatOpened(it) }
                        }
                    },
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, palette.border),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("فتح كمحادثة محلية على جهازي فقط", color = palette.text)
                }
            }

            OutlinedButton(
                onClick = { showQr = !showQr },
                shape = RoundedCornerShape(15.dp),
                border = BorderStroke(1.dp, palette.border),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
            ) {
                Icon(Icons.Rounded.QrCode2, contentDescription = null, tint = palette.primary, modifier = Modifier.size(19.dp))
                Spacer(Modifier.width(8.dp))
                Text(if (showQr) "إخفاء بطاقة QR الخاصة بي" else "عرض بطاقة QR الخاصة بي", color = palette.text)
            }

            if (showQr) {
                SirajQrShareCard(
                    value = myInviteUri,
                    title = state.profile.name.ifBlank { "حساب سراج" },
                    subtitle = myHandle,
                    shareMessage = "أضفني على سراج عبر المعرّف $myHandle\n$myInviteUri",
                )
            }
            Spacer(Modifier.height(16.dp))
        }
    }
}

@Composable
fun LanRoomScreen(
    vm: SirajViewModel,
    onBack: (() -> Unit)? = null,
) {
    val palette = LocalSirajPalette.current
    val appState by vm.state.collectAsState()
    val room by vm.lanState.collectAsState()

    var hostInput by remember { mutableStateOf("") }
    var codeInput by remember { mutableStateOf("") }
    var msgText by remember { mutableStateOf("") }
    var showQr by remember { mutableStateOf(false) }

    val senderName = appState.profile.name.ifBlank { "مستخدم سراج" }
    val active = room.mode != LanRoomMode.IDLE

    DisposableEffect(Unit) {
        vm.lanEngine.startDiscovery()
        onDispose { vm.lanEngine.stopDiscovery() }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding()
            .imePadding(),
    ) {
        SirajTopBar(title = "الغرفة المحلية (LAN)", onBack = onBack)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = palette.nightCard,
                border = BorderStroke(1.dp, palette.border),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Rounded.Router, contentDescription = null, tint = palette.primary, modifier = Modifier.size(30.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = when (room.mode) {
                                LanRoomMode.HOSTING -> "أنت مضيف الغرفة المحلية"
                                LanRoomMode.JOINED -> "متصل بالغرفة المحلية"
                                LanRoomMode.IDLE -> "مراسلة فورية على نفس Wi-Fi بدون إنترنت"
                            },
                            style = MaterialTheme.typography.titleMedium,
                            color = palette.nightText,
                        )
                        Text(
                            text = when (room.mode) {
                                LanRoomMode.HOSTING -> "${room.guestCount} متصل · ${room.hostIp}:${room.port} · ${room.roomCode}"
                                LanRoomMode.JOINED -> "المضيف: ${room.hostIp} · الرمز: ${room.roomCode}"
                                LanRoomMode.IDLE -> "مع اكتشاف تلقائي (NSD/mDNS) لغرف سراج القريبة على نفس الشبكة."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.nightMuted,
                        )
                    }
                }
            }

            room.error?.let { err ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = palette.dangerSoft,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text(err, color = palette.danger, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(12.dp))
                }
            }

            if (!active) {
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Button(
                        onClick = { vm.lanEngine.startHost(senderName) },
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = palette.primary,
                            contentColor = palette.primaryInk,
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp),
                    ) {
                        Text("إنشاء غرفة LAN على هاتفي", style = MaterialTheme.typography.titleMedium)
                    }

                    // Automatic NSD / mDNS Nearby Rooms Discovery!
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = palette.surface,
                        border = BorderStroke(1.dp, palette.border),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(Icons.Rounded.Radar, contentDescription = null, tint = palette.mint, modifier = Modifier.size(19.dp))
                                Text("الغرف القريبة المكتشفة تلقائياً", style = MaterialTheme.typography.titleMedium, color = palette.text)
                            }
                            if (room.discoveredRooms.isEmpty()) {
                                Text(
                                    "يبحث سراج تلقائياً عن غرف مفتوحة على نفس شبكة Wi-Fi…",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = palette.muted,
                                )
                            } else {
                                room.discoveredRooms.forEach { found ->
                                    Surface(
                                        shape = RoundedCornerShape(14.dp),
                                        color = palette.elevated,
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(12.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(found.hostName, style = MaterialTheme.typography.titleMedium, color = palette.text)
                                                Text("${found.hostIp} · ${found.roomCode}", style = MaterialTheme.typography.bodySmall, color = palette.muted)
                                            }
                                            Button(
                                                onClick = { vm.lanEngine.joinRoom(found.hostIp, found.roomCode, senderName, found.port) },
                                                shape = RoundedCornerShape(12.dp),
                                                colors = ButtonDefaults.buttonColors(containerColor = palette.mint, contentColor = palette.primaryInk),
                                            ) {
                                                Text("انضمام", style = MaterialTheme.typography.labelLarge)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = palette.surface,
                        border = BorderStroke(1.dp, palette.border),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("أو انضم يدوياً / عبر رابط دعوة", style = MaterialTheme.typography.titleMedium, color = palette.text)
                            OutlinedTextField(
                                value = hostInput,
                                onValueChange = { v ->
                                    val parsed = QrCodeUtils.parseInvite(v)
                                    if (parsed is ParsedSirajInvite.LanRoom) {
                                        hostInput = parsed.host
                                        codeInput = parsed.code
                                    } else {
                                        hostInput = v
                                    }
                                },
                                label = { Text("عنوان IP أو رابط siraj://lan?...") },
                                singleLine = true,
                                shape = RoundedCornerShape(13.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                            OutlinedTextField(
                                value = codeInput,
                                onValueChange = { codeInput = it.uppercase() },
                                label = { Text("رمز الغرفة (مثل SIRAJ-AB12)") },
                                singleLine = true,
                                shape = RoundedCornerShape(13.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                            OutlinedButton(
                                onClick = {
                                    if (hostInput.isNotBlank() && codeInput.isNotBlank()) {
                                        vm.lanEngine.joinRoom(hostInput, codeInput, senderName)
                                    }
                                },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text("انضم إلى الغرفة", color = palette.primary, style = MaterialTheme.typography.labelLarge)
                            }
                        }
                    }
                    Spacer(Modifier.height(90.dp))
                }
            } else {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    OutlinedButton(
                        onClick = { showQr = !showQr },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, palette.border),
                    ) {
                        Icon(Icons.Rounded.QrCode2, contentDescription = null, tint = palette.primary, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (showQr) "إخفاء QR" else "رمز QR للغرفة", color = palette.text)
                    }
                    TextButton(onClick = { vm.lanEngine.stopRoom() }) {
                        Text(
                            if (room.mode == LanRoomMode.HOSTING) "إنهاء الغرفة" else "مغادرة",
                            color = palette.danger,
                            style = MaterialTheme.typography.labelLarge,
                        )
                    }
                }

                if (showQr && room.hostIp.isNotBlank() && room.roomCode.isNotBlank()) {
                    val uri = QrCodeUtils.buildLanInviteUri(room.hostIp, room.port, room.roomCode)
                    SirajQrShareCard(
                        value = uri,
                        title = "دعوة غرفة سراج المحلية",
                        subtitle = "${room.hostIp}:${room.port} · ${room.roomCode}",
                        shareMessage = "انضم لغرفة سراج المحلية:\n$uri",
                        qrSize = 136.dp,
                    )
                }

                LazyColumn(
                    contentPadding = PaddingValues(vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f),
                ) {
                    items(room.messages, key = { it.id }) { m ->
                        val align = when {
                            m.system -> Alignment.CenterHorizontally
                            m.mine -> Alignment.End
                            else -> Alignment.Start
                        }
                        Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = align) {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = when {
                                    m.system -> palette.elevated
                                    m.mine -> palette.myBubble
                                    else -> palette.theirBubble
                                },
                                modifier = Modifier.widthIn(max = 290.dp),
                            ) {
                                Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                                    Text(
                                        text = if (m.system) m.text else "${m.sender}: ${m.text}",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = if (m.mine) palette.myBubbleText else palette.text,
                                    )
                                    Text(
                                        text = m.timeLabel,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (m.mine) palette.myBubbleText.copy(alpha = 0.7f) else palette.muted,
                                    )
                                }
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedTextField(
                        value = msgText,
                        onValueChange = { msgText = it },
                        placeholder = { Text("رسالة داخل الغرفة…") },
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.weight(1f),
                    )
                    Surface(
                        onClick = {
                            if (msgText.isNotBlank()) {
                                vm.lanEngine.sendMessage(msgText)
                                msgText = ""
                            }
                        },
                        shape = RoundedCornerShape(15.dp),
                        color = palette.primary,
                        modifier = Modifier.size(48.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "إرسال", tint = palette.primaryInk)
                        }
                    }
                }
            }
        }
    }
}
