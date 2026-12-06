package com.app.sirajmessenger.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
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
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Reply
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.AccountCircle
import androidx.compose.material.icons.rounded.Block
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.EditNote
import androidx.compose.material.icons.rounded.Flare
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.PushPin
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material.icons.rounded.WifiTethering
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.app.sirajmessenger.SirajViewModel
import com.app.sirajmessenger.data.model.ChatMessage
import com.app.sirajmessenger.data.model.ChatThread
import com.app.sirajmessenger.data.model.ReplyReference
import com.app.sirajmessenger.data.model.SELF_NOTES_CHAT_ID
import com.app.sirajmessenger.ui.components.AvatarBadge
import com.app.sirajmessenger.ui.components.LanternEmptyCard
import com.app.sirajmessenger.ui.components.SirajIconTile
import com.app.sirajmessenger.ui.components.StatusChip
import com.app.sirajmessenger.ui.theme.LocalSirajPalette

@OptIn(ExperimentalFoundationApi::class, ExperimentalMaterial3Api::class)
@Composable
fun ChatsScreen(
    vm: SirajViewModel,
    onOpenChat: (String) -> Unit,
    onOpenAddFriend: () -> Unit,
    onOpenLan: () -> Unit,
    onOpenVault: () -> Unit,
    onOpenProfile: () -> Unit,
    onOpenAccount: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val state by vm.state.collectAsState()
    val cloudSignedIn by vm.cloudSignedIn.collectAsState()
    val syncing by vm.syncingInbox.collectAsState()

    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("all") }
    var sheetChat by remember { mutableStateOf<ChatThread?>(null) }

    val blockedSet = remember(state.blockedHandles) {
        state.blockedHandles.map { it.lowercase() }.toSet()
    }

    val visibleChats = remember(state.chats, blockedSet) {
        state.chats.filter { !it.hidden && it.handle.lowercase() !in blockedSet }
    }

    val filteredChats = remember(visibleChats, query, filter) {
        visibleChats.filter { chat ->
            val matchesQuery = query.isBlank() ||
                chat.name.contains(query, ignoreCase = true) ||
                chat.handle.contains(query, ignoreCase = true)
            if (!matchesQuery) return@filter false
            when (filter) {
                "unread" -> chat.unreadCount > 0
                "muted" -> chat.muted
                else -> true
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding(),
    ) {
        LazyColumn(
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 110.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text(
                            text = if (cloudSignedIn) "سراج · سحابة نشطة" else "سراج · Kotlin Native",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.primary,
                        )
                        Text(
                            text = "المحادثات",
                            style = MaterialTheme.typography.headlineLarge,
                            color = palette.text,
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (cloudSignedIn) {
                            SirajIconTile(
                                icon = Icons.Rounded.Refresh,
                                contentDescription = "تحديث السحابة",
                                tint = if (syncing) palette.primary else palette.mint,
                                onClick = { vm.syncCloudInbox() },
                            )
                        } else {
                            SirajIconTile(
                                icon = Icons.Rounded.CloudDone,
                                contentDescription = "الحساب السحابي",
                                tint = palette.primary,
                                onClick = onOpenAccount,
                            )
                        }
                        SirajIconTile(
                            icon = Icons.Rounded.AccountCircle,
                            contentDescription = "الملف الشخصي",
                            onClick = onOpenProfile,
                        )
                    }
                }
            }

            item {
                Spacer(Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    QuickDockTile(
                        icon = Icons.Rounded.WifiTethering,
                        label = "غرفة LAN",
                        accent = palette.mint,
                        bg = palette.mintSoft,
                        modifier = Modifier.weight(1f),
                        onClick = onOpenLan,
                    )
                    QuickDockTile(
                        icon = Icons.Rounded.EditNote,
                        label = "ملاحظاتي",
                        accent = palette.primary,
                        bg = palette.primarySoft,
                        modifier = Modifier.weight(1f),
                        onClick = { onOpenChat(vm.openSelfNotes()) },
                    )
                    QuickDockTile(
                        icon = Icons.Rounded.Lock,
                        label = "المخفية",
                        accent = palette.text,
                        bg = palette.elevated,
                        modifier = Modifier.weight(1f),
                        onClick = onOpenVault,
                    )
                    QuickDockTile(
                        icon = Icons.Rounded.PersonAdd,
                        label = "إضافة صديق",
                        accent = palette.primary,
                        bg = palette.primarySoft,
                        modifier = Modifier.weight(1f),
                        onClick = onOpenAddFriend,
                    )
                }
            }

            if (!cloudSignedIn) {
                item {
                    Surface(
                        onClick = onOpenAccount,
                        shape = RoundedCornerShape(20.dp),
                        color = palette.nightCard,
                        border = BorderStroke(1.dp, palette.border),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(RoundedCornerShape(13.dp))
                                    .background(palette.primarySoft),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(Icons.Rounded.CloudDone, contentDescription = null, tint = palette.primary)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text("فعّل حسابك بالبريد للمراسلة عبر الإنترنت", style = MaterialTheme.typography.titleMedium, color = palette.nightText)
                                Text("رمز تأكيد فوري عبر البريد + مزامنة لحظية لرسائلك", style = MaterialTheme.typography.bodySmall, color = palette.nightMuted)
                            }
                        }
                    }
                }
            }

            item {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text("ابحث في محادثاتك…", color = palette.muted) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = palette.muted) },
                    trailingIcon = {
                        if (query.isNotEmpty()) {
                            IconButton(onClick = { query = "" }) {
                                Icon(Icons.Rounded.Close, contentDescription = "مسح", tint = palette.muted)
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = palette.surface,
                        unfocusedContainerColor = palette.surface,
                        focusedBorderColor = palette.primary,
                        unfocusedBorderColor = palette.border,
                        focusedTextColor = palette.text,
                        unfocusedTextColor = palette.text,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("all" to "الكل", "unread" to "غير المقروءة", "muted" to "المكتومة").forEach { (id, lbl) ->
                        val active = filter == id
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(99.dp))
                                .background(if (active) palette.primary else palette.elevated)
                                .clickable { filter = id }
                                .padding(horizontal = 15.dp, vertical = 7.dp),
                        ) {
                            Text(
                                text = lbl,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (active) palette.primaryInk else palette.muted,
                            )
                        }
                    }
                }
            }

            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = if (query.isBlank()) "المحادثات" else "نتائج البحث",
                        style = MaterialTheme.typography.titleMedium,
                        color = palette.text,
                    )
                    StatusChip(text = "${filteredChats.size} نشطة", mint = true)
                }
            }

            if (filteredChats.isEmpty()) {
                item {
                    LanternEmptyCard(
                        icon = Icons.Rounded.Flare,
                        title = if (visibleChats.isEmpty()) "مساحتك النظيفة جاهزة" else "لا توجد محادثات مطابقة",
                        description = if (visibleChats.isEmpty()) {
                            "سراج خالٍ تماماً من البيانات التجريبية. أضف صديقاً بمعرّف سراج، أو افتح غرفة LAN بدون إنترنت، أو دوّن ملاحظاتك الشخصية."
                        } else {
                            "جرّب إزالة الفلتر أو البحث بكلمة أخرى."
                        },
                        actions = if (visibleChats.isEmpty()) {
                            {
                                Button(
                                    onClick = onOpenAddFriend,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = palette.primary,
                                        contentColor = palette.primaryInk,
                                    ),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(48.dp),
                                ) {
                                    Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("إضافة صديق بمعرّف سراج", style = MaterialTheme.typography.labelLarge)
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                                    OutlinedButton(
                                        onClick = onOpenLan,
                                        shape = RoundedCornerShape(14.dp),
                                        border = BorderStroke(1.dp, palette.border),
                                        modifier = Modifier.weight(1f),
                                    ) {
                                        Text("غرفة LAN", color = palette.text, style = MaterialTheme.typography.labelMedium)
                                    }
                                    OutlinedButton(
                                        onClick = { onOpenChat(vm.openSelfNotes()) },
                                        shape = RoundedCornerShape(14.dp),
                                        border = BorderStroke(1.dp, palette.border),
                                        modifier = Modifier.weight(1f),
                                    ) {
                                        Text("دفتر ملاحظاتي", color = palette.text, style = MaterialTheme.typography.labelMedium)
                                    }
                                }
                            }
                        } else null,
                    )
                }
            } else {
                items(filteredChats, key = { it.id }) { chat ->
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = palette.surface,
                        border = BorderStroke(1.dp, palette.border),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .combinedClickable(
                                onClick = { onOpenChat(chat.id) },
                                onLongClick = { sheetChat = chat },
                            ),
                    ) {
                        Row(
                            modifier = Modifier.padding(13.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            AvatarBadge(name = chat.name, colorHex = chat.avatarColorHex, size = 50.dp)
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                                        modifier = Modifier.weight(1f),
                                    ) {
                                        Text(
                                            text = chat.name,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = palette.text,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        if (chat.verified) {
                                            Icon(Icons.Rounded.Verified, contentDescription = null, tint = palette.primary, modifier = Modifier.size(15.dp))
                                        }
                                        if (chat.isCloud) {
                                            Icon(Icons.Rounded.CloudDone, contentDescription = null, tint = palette.mint, modifier = Modifier.size(14.dp))
                                        }
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        if (chat.muted) {
                                            Icon(Icons.Rounded.VolumeOff, contentDescription = null, tint = palette.muted, modifier = Modifier.size(14.dp))
                                        }
                                        Text(chat.updatedAtLabel, style = MaterialTheme.typography.labelSmall, color = palette.muted)
                                    }
                                }
                                Spacer(Modifier.height(4.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = chat.lastMessage.ifBlank { "ابدأ المحادثة الآن" },
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = if (chat.unreadCount > 0) palette.text else palette.muted,
                                        fontWeight = if (chat.unreadCount > 0) FontWeight.SemiBold else FontWeight.Normal,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f),
                                    )
                                    if (chat.unreadCount > 0) {
                                        Box(
                                            modifier = Modifier
                                                .clip(CircleShape)
                                                .background(palette.primary)
                                                .padding(horizontal = 7.dp, vertical = 2.dp),
                                        ) {
                                            Text(
                                                text = chat.unreadCount.toString(),
                                                color = palette.primaryInk,
                                                style = MaterialTheme.typography.labelSmall,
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

        FloatingActionButton(
            onClick = onOpenAddFriend,
            containerColor = palette.primary,
            contentColor = palette.primaryInk,
            shape = RoundedCornerShape(18.dp),
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(end = 20.dp, bottom = 20.dp),
        ) {
            Icon(Icons.Rounded.Edit, contentDescription = "محادثة جديدة")
        }
    }

    sheetChat?.let { target ->
        ModalBottomSheet(
            onDismissRequest = { sheetChat = null },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(target.name, style = MaterialTheme.typography.titleLarge, color = palette.text)
                Text(target.handle, style = MaterialTheme.typography.bodySmall, color = palette.muted)
                Spacer(Modifier.height(4.dp))
                SheetActionRow(Icons.Rounded.Forum, "فتح المحادثة", palette.primary) {
                    sheetChat = null
                    onOpenChat(target.id)
                }
                SheetActionRow(
                    if (target.muted) Icons.Rounded.VolumeUp else Icons.Rounded.VolumeOff,
                    if (target.muted) "إلغاء كتم الإشعارات" else "كتم الإشعارات",
                    palette.text,
                ) {
                    vm.setChatMuted(target.id, !target.muted)
                    sheetChat = null
                }
                SheetActionRow(Icons.Rounded.Lock, "نقل إلى المساحة الخاصة (المخفية)", palette.text) {
                    vm.setChatHidden(target.id, true)
                    sheetChat = null
                }
                SheetActionRow(Icons.Rounded.DeleteOutline, "حذف المحادثة من الجهاز", palette.danger) {
                    vm.deleteChat(target.id)
                    sheetChat = null
                }
                Spacer(Modifier.height(14.dp))
            }
        }
    }
}

@Composable
private fun QuickDockTile(
    icon: ImageVector,
    label: String,
    accent: Color,
    bg: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        color = palette.surface,
        border = BorderStroke(1.dp, palette.border),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(bg),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = label, tint = accent, modifier = Modifier.size(18.dp))
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = palette.text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun SheetActionRow(
    icon: ImageVector,
    label: String,
    tint: Color,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        color = palette.background,
        border = BorderStroke(1.dp, palette.border),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(13.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(20.dp))
            Text(label, style = MaterialTheme.typography.labelLarge, color = tint)
        }
    }
}

@OptIn(ExperimentalFoundationApi::class, ExperimentalMaterial3Api::class)
@Composable
fun ChatDetailScreen(
    vm: SirajViewModel,
    chatId: String,
    onBack: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val state by vm.state.collectAsState()
    val chat = state.chats.find { it.id == chatId }
    val listState = rememberLazyListState()

    var input by remember { mutableStateOf("") }
    var replyTo by remember { mutableStateOf<ReplyReference?>(null) }
    var selectedMessage by remember { mutableStateOf<ChatMessage?>(null) }
    var showTools by remember { mutableStateOf(false) }

    DisposableEffect(chatId) {
        vm.openChatSession(chatId)
        onDispose { vm.closeChatSession() }
    }

    LaunchedEffect(chat?.messages?.size) {
        val count = chat?.messages?.size ?: 0
        if (count > 0) {
            listState.animateScrollToItem(count - 1)
        }
    }

    if (chat == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(palette.background)
                .statusBarsPadding(),
        ) {
            com.app.sirajmessenger.ui.components.SirajTopBar(title = "المحادثة", onBack = onBack)
        }
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding(),
    ) {
        Surface(
            color = palette.surface,
            border = BorderStroke(0.5.dp, palette.border),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                SirajIconTile(
                    icon = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "رجوع",
                    onClick = onBack,
                )
                AvatarBadge(name = chat.name, colorHex = chat.avatarColorHex, size = 40.dp)
                Column(modifier = Modifier.weight(1f)) {
                    Text(chat.name, style = MaterialTheme.typography.titleMedium, color = palette.text, maxLines = 1)
                    Text(
                        text = buildString {
                            append(chat.handle)
                            if (chat.isCloud) append(" · مزامنة فورية")
                            if (chat.disappearingSeconds != null) append(" · اختفاء 24س")
                        },
                        style = MaterialTheme.typography.labelSmall,
                        color = if (chat.isCloud) palette.mint else palette.muted,
                    )
                }
                SirajIconTile(
                    icon = Icons.Rounded.MoreVert,
                    contentDescription = "أدوات المحادثة",
                    onClick = { showTools = true },
                )
            }
        }

        LazyColumn(
            state = listState,
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.weight(1f),
        ) {
            if (chat.messages.isEmpty()) {
                item {
                    LanternEmptyCard(
                        icon = Icons.Rounded.Forum,
                        title = "بداية محادثة هادئة",
                        description = "اضغط مطولاً على أي رسالة للرد عليها أو التفاعل أو تثبيتها أو حفظها.",
                    )
                }
            } else {
                items(chat.messages, key = { it.id }) { msg ->
                    val align = if (msg.fromMe) Alignment.End else Alignment.Start
                    Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = align) {
                        Surface(
                            shape = RoundedCornerShape(
                                topStart = 18.dp,
                                topEnd = 18.dp,
                                bottomStart = if (msg.fromMe) 18.dp else 5.dp,
                                bottomEnd = if (msg.fromMe) 5.dp else 18.dp,
                            ),
                            color = if (msg.fromMe) palette.myBubble else palette.theirBubble,
                            border = if (msg.fromMe) null else BorderStroke(1.dp, palette.border),
                            modifier = Modifier
                                .widthIn(max = 300.dp)
                                .clip(RoundedCornerShape(18.dp))
                                .combinedClickable(
                                    onClick = {},
                                    onLongClick = { selectedMessage = msg },
                                ),
                        ) {
                            Column(modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp)) {
                                msg.replyTo?.let { ref ->
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color.Black.copy(alpha = 0.14f))
                                            .padding(horizontal = 8.dp, vertical = 5.dp),
                                    ) {
                                        Text(
                                            text = ref.text,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = if (msg.fromMe) palette.myBubbleText.copy(alpha = 0.8f) else palette.muted,
                                            maxLines = 2,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                    Spacer(Modifier.height(6.dp))
                                }
                                Text(
                                    text = msg.text,
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = if (msg.fromMe) palette.myBubbleText else palette.text,
                                )
                                Spacer(Modifier.height(4.dp))
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    Text(
                                        text = msg.createdAtLabel,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (msg.fromMe) palette.myBubbleText.copy(alpha = 0.72f) else palette.muted,
                                    )
                                    if (msg.pinned) {
                                        Icon(
                                            Icons.Rounded.PushPin,
                                            contentDescription = "مثبتة",
                                            tint = if (msg.fromMe) palette.myBubbleText else palette.primary,
                                            modifier = Modifier.size(12.dp),
                                        )
                                    }
                                    if (msg.saved) {
                                        Icon(
                                            Icons.Rounded.Bookmark,
                                            contentDescription = "محفوظة",
                                            tint = if (msg.fromMe) palette.myBubbleText else palette.primary,
                                            modifier = Modifier.size(12.dp),
                                        )
                                    }
                                }
                                if (msg.reactions.isNotEmpty()) {
                                    Spacer(Modifier.height(4.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        msg.reactions.forEach { emoji ->
                                            Text(emoji, fontSize = 14.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        replyTo?.let { ref ->
            Surface(
                color = palette.elevated,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(Icons.AutoMirrored.Rounded.Reply, contentDescription = null, tint = palette.primary, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = ref.text,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.text,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    IconButton(onClick = { replyTo = null }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Rounded.Close, contentDescription = "إلغاء الرد", tint = palette.muted, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        Surface(
            color = palette.surface,
            border = BorderStroke(0.5.dp, palette.border),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedTextField(
                    value = input,
                    onValueChange = { input = it },
                    placeholder = { Text("اكتب رسالتك…", color = palette.muted) },
                    maxLines = 4,
                    shape = RoundedCornerShape(18.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = palette.elevated,
                        unfocusedContainerColor = palette.elevated,
                        focusedBorderColor = palette.primary,
                        unfocusedBorderColor = Color.Transparent,
                        focusedTextColor = palette.text,
                        unfocusedTextColor = palette.text,
                    ),
                    modifier = Modifier.weight(1f),
                )
                Surface(
                    onClick = {
                        if (input.isNotBlank()) {
                            vm.sendMessage(chat.id, input, replyTo)
                            input = ""
                            replyTo = null
                        }
                    },
                    shape = RoundedCornerShape(16.dp),
                    color = if (input.isNotBlank()) palette.primary else palette.elevated,
                    modifier = Modifier.size(48.dp),
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            Icons.AutoMirrored.Rounded.Send,
                            contentDescription = "إرسال",
                            tint = if (input.isNotBlank()) palette.primaryInk else palette.muted,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }
    }

    selectedMessage?.let { msg ->
        ModalBottomSheet(
            onDismissRequest = { selectedMessage = null },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    listOf("❤️", "🔥", "👍", "😂", "🙏").forEach { emoji ->
                        Surface(
                            onClick = {
                                vm.toggleReaction(chat.id, msg.id, emoji)
                                selectedMessage = null
                            },
                            shape = CircleShape,
                            color = palette.elevated,
                            modifier = Modifier.size(46.dp),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(emoji, fontSize = 22.sp)
                            }
                        }
                    }
                }
                SheetActionRow(Icons.AutoMirrored.Rounded.Reply, "رد على الرسالة", palette.primary) {
                    replyTo = ReplyReference(msg.id, msg.text, msg.fromMe)
                    selectedMessage = null
                }
                SheetActionRow(Icons.Rounded.PushPin, if (msg.pinned) "إلغاء التثبيت" else "تثبيت الرسالة", palette.text) {
                    vm.toggleMessagePinned(chat.id, msg.id)
                    selectedMessage = null
                }
                SheetActionRow(Icons.Rounded.BookmarkBorder, if (msg.saved) "إزالة من المحفوظات" else "حفظ الرسالة", palette.text) {
                    vm.toggleMessageSaved(chat.id, msg.id)
                    selectedMessage = null
                }
                Spacer(Modifier.height(12.dp))
            }
        }
    }

    if (showTools) {
        ModalBottomSheet(
            onDismissRequest = { showTools = false },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text("أدوات محادثة ${chat.name}", style = MaterialTheme.typography.titleLarge, color = palette.text)
                SheetActionRow(
                    Icons.Rounded.Timer,
                    if (chat.disappearingSeconds != null) "إيقاف الاختفاء التلقائي" else "تفعيل اختفاء الرسائل بعد 24 ساعة",
                    palette.primary,
                ) {
                    vm.setChatDisappearing24h(chat.id, chat.disappearingSeconds == null)
                    showTools = false
                }
                SheetActionRow(
                    Icons.Rounded.Lock,
                    if (chat.hidden) "إخراج من المساحة الخاصة" else "نقل إلى المساحة الخاصة",
                    palette.text,
                ) {
                    vm.setChatHidden(chat.id, !chat.hidden)
                    showTools = false
                    if (!chat.hidden) onBack()
                }
                if (chat.id != SELF_NOTES_CHAT_ID) {
                    SheetActionRow(Icons.Rounded.Block, "حظر ${chat.handle}", palette.danger) {
                        vm.blockHandle(chat.handle)
                        showTools = false
                        onBack()
                    }
                }
                Spacer(Modifier.height(14.dp))
            }
        }
    }
}
