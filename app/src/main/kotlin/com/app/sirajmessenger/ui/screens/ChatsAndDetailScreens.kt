package com.app.sirajmessenger.ui.screens

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.core.content.ContextCompat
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Forward
import androidx.compose.material.icons.automirrored.rounded.Reply
import androidx.compose.material.icons.rounded.AttachFile
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.CloudUpload
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.NotificationsOff
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.PushPin
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material.icons.rounded.WifiTethering
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.app.sirajmessenger.SirajViewModel
import com.app.sirajmessenger.data.model.CallType
import com.app.sirajmessenger.data.model.ChatMessage
import com.app.sirajmessenger.data.model.ChatThread
import com.app.sirajmessenger.data.model.MediaAttachment
import com.app.sirajmessenger.data.model.MediaAttachmentType
import com.app.sirajmessenger.data.model.ReplyReference
import com.app.sirajmessenger.data.model.SafetyNumberInfo
import com.app.sirajmessenger.data.model.SirajChatFolder
import com.app.sirajmessenger.data.model.SirajChatFolderFilter
import com.app.sirajmessenger.data.model.SirajSpoilerParser
import com.app.sirajmessenger.ui.components.AvatarBadge
import com.app.sirajmessenger.ui.components.LanternEmptyCard
import com.app.sirajmessenger.ui.components.SirajChatComposer
import com.app.sirajmessenger.ui.components.SirajDateDivider
import com.app.sirajmessenger.ui.components.SirajIconTile
import com.app.sirajmessenger.ui.components.SirajQrShareCard
import kotlinx.coroutines.launch
import com.app.sirajmessenger.ui.components.SirajMessageBubble
import com.app.sirajmessenger.ui.components.SirajPinnedBanner
import com.app.sirajmessenger.ui.components.SirajPrimaryButton
import com.app.sirajmessenger.ui.components.SirajSearchField
import com.app.sirajmessenger.ui.components.SirajSecondaryButton
import com.app.sirajmessenger.ui.components.SirajStatusBanner
import com.app.sirajmessenger.ui.components.StatusChip
import com.app.sirajmessenger.ui.theme.LocalSirajPalette
import com.app.sirajmessenger.ui.theme.LocalSirajStrings
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

private val QUICK_REACTIONS = listOf("❤️", "👍", "✨", "😂", "🔥", "🤲")

internal fun isSameDay(aMs: Long, bMs: Long): Boolean {
    val calA = Calendar.getInstance().apply { timeInMillis = aMs }
    val calB = Calendar.getInstance().apply { timeInMillis = bMs }
    return calA.get(Calendar.YEAR) == calB.get(Calendar.YEAR) &&
        calA.get(Calendar.DAY_OF_YEAR) == calB.get(Calendar.DAY_OF_YEAR)
}

internal fun shouldGroupMessages(first: ChatMessage?, second: ChatMessage?): Boolean {
    if (first == null || second == null) return false
    if (first.fromMe != second.fromMe) return false
    if (!isSameDay(first.createdAtMs, second.createdAtMs)) return false
    return kotlin.math.abs(second.createdAtMs - first.createdAtMs) <= 3 * 60_000L
}

internal fun formatDateHeader(
    timestampMs: Long,
    todayLabel: String,
    yesterdayLabel: String,
    nowMs: Long = System.currentTimeMillis(),
): String {
    if (isSameDay(timestampMs, nowMs)) return todayLabel
    val yesterday = nowMs - 24 * 60 * 60_000L
    if (isSameDay(timestampMs, yesterday)) return yesterdayLabel
    return SimpleDateFormat("d MMM yyyy", Locale.getDefault()).format(Date(timestampMs))
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalFoundationApi::class)
@Composable
fun ChatsScreen(
    vm: SirajViewModel,
    onOpenChat: (String) -> Unit,
    onOpenAddFriend: () -> Unit,
    onOpenLan: () -> Unit,
    onOpenVault: () -> Unit,
    onOpenProfile: () -> Unit,
    onOpenAccount: () -> Unit,
    onOpenSearch: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val strings = LocalSirajStrings.current
    val state by vm.state.collectAsState()
    val cloudSignedIn by vm.cloudSignedIn.collectAsState()
    val syncing by vm.syncingInbox.collectAsState()
    val pendingOutbox by vm.pendingOutboxCount.collectAsState()

    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("all") }
    var sheetChat by remember { mutableStateOf<ChatThread?>(null) }
    var showCreateGroup by remember { mutableStateOf(false) }

    val blockedSet = remember(state.blockedHandles) { state.blockedHandles.map { it.lowercase() }.toSet() }
    val visibleChats = remember(state.chats, blockedSet, query, filter) {
        SirajChatFolderFilter.filter(
            chats = state.chats,
            folderId = filter,
            blockedHandlesLower = blockedSet,
            query = query,
        )
    }
    val unreadChatsCount = remember(state.chats, blockedSet) {
        state.chats.count { !it.hidden && it.handle.lowercase() !in blockedSet && it.unreadCount > 0 }
    }
    val groupChatsCount = remember(state.chats, blockedSet) {
        state.chats.count { !it.hidden && it.handle.lowercase() !in blockedSet && it.isGroup }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(if (palette.isLiquidGlass) androidx.compose.ui.graphics.Color.Transparent else palette.background)
            .statusBarsPadding(),
    ) {
        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(strings.tabChats, style = MaterialTheme.typography.headlineMedium, color = palette.text)
                            Surface(
                                onClick = { if (cloudSignedIn) vm.syncCloudInbox() else onOpenAccount() },
                                shape = RoundedCornerShape(99.dp),
                                color = if (cloudSignedIn) palette.mintSoft else palette.primarySoft,
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Icon(
                                        imageVector = if (syncing) Icons.Rounded.Sync else Icons.Rounded.CloudDone,
                                        contentDescription = null,
                                        tint = if (cloudSignedIn) palette.mint else palette.primary,
                                        modifier = Modifier.size(13.dp),
                                    )
                                    Text(
                                        text = if (cloudSignedIn) strings.cloudConnected else strings.standaloneMode,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (cloudSignedIn) palette.mint else palette.primary,
                                    )
                                }
                            }
                        }
                        if (state.profile.sirajId.isNotBlank()) {
                            Text(
                                text = "@${state.profile.sirajId}",
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.muted,
                            )
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        SirajIconTile(
                            icon = Icons.Rounded.Groups,
                            contentDescription = "إنشاء أو انضمام لمجموعة",
                            tint = palette.primary,
                            onClick = { showCreateGroup = true },
                        )
                        SirajIconTile(
                            icon = Icons.Rounded.Search,
                            contentDescription = strings.searchGlobalTitle,
                            onClick = onOpenSearch,
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .clickable(onClick = onOpenProfile),
                        ) {
                            AvatarBadge(
                                name = state.profile.name.ifBlank { strings.appName },
                                colorHex = 0xFFD97706L,
                                size = 46.dp,
                            )
                        }
                    }
                }
            }

            if (pendingOutbox > 0) {
                item {
                    Surface(
                        onClick = { vm.retryOfflineOutbox() },
                        shape = RoundedCornerShape(14.dp),
                        color = palette.primarySoft,
                        border = BorderStroke(1.dp, palette.primary.copy(alpha = 0.45f)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(Icons.Rounded.CloudUpload, contentDescription = null, tint = palette.primary, modifier = Modifier.size(18.dp))
                            Text(
                                text = "${strings.outboxPending(pendingOutbox)} · ${strings.retryOutbox}",
                                style = MaterialTheme.typography.labelMedium,
                                color = palette.primary,
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    QuickDockTile(Icons.Rounded.PersonAdd, strings.quickAddFriend, palette.primary, Modifier.weight(1f), onOpenAddFriend)
                    QuickDockTile(Icons.Rounded.WifiTethering, strings.quickLan, palette.mint, Modifier.weight(1f), onOpenLan)
                    QuickDockTile(Icons.Rounded.Bookmark, strings.quickNotes, palette.primary, Modifier.weight(1f)) {
                        val notesId = vm.openSelfNotes()
                        onOpenChat(notesId)
                    }
                    QuickDockTile(Icons.Rounded.Lock, strings.quickVault, palette.muted, Modifier.weight(1f), onOpenVault)
                }
            }

            item {
                SirajSearchField(
                    query = query,
                    onQueryChange = { query = it },
                    placeholder = strings.searchPlaceholder,
                )
            }

            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    val folders = listOf(
                        SirajChatFolder.ALL.id to strings.filterAll,
                        SirajChatFolder.UNREAD.id to if (unreadChatsCount > 0) "${strings.filterUnread} ($unreadChatsCount)" else strings.filterUnread,
                        SirajChatFolder.GROUPS.id to if (groupChatsCount > 0) "المجموعات ($groupChatsCount)" else "المجموعات",
                        SirajChatFolder.MUTED.id to strings.filterMuted,
                    )
                    items(folders, key = { it.first }) { (id, lbl) ->
                        val active = filter == id
                        Surface(
                            onClick = { filter = id },
                            shape = RoundedCornerShape(99.dp),
                            color = if (active) palette.primary else palette.surface,
                            border = if (active) null else BorderStroke(1.dp, palette.border),
                        ) {
                            Text(
                                text = lbl,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (active) palette.primaryInk else palette.muted,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                            )
                        }
                    }
                }
            }

            if (visibleChats.isEmpty()) {
                item {
                    LanternEmptyCard(
                        icon = Icons.Rounded.Forum,
                        title = strings.noChatsTitle,
                        description = strings.noChatsDesc,
                        actions = {
                            SirajPrimaryButton(
                                text = strings.startChatCta,
                                icon = Icons.Rounded.PersonAdd,
                                onClick = onOpenAddFriend,
                            )
                            SirajSecondaryButton(
                                text = strings.openNotesCta,
                                icon = Icons.Rounded.Bookmark,
                                onClick = {
                                    val notesId = vm.openSelfNotes()
                                    onOpenChat(notesId)
                                },
                            )
                        },
                    )
                }
            } else {
                items(visibleChats, key = { it.id }) { chat ->
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = palette.surface,
                        border = BorderStroke(1.dp, palette.border),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .combinedClickable(
                                onClick = {
                                    vm.markChatRead(chat.id)
                                    onOpenChat(chat.id)
                                },
                                onLongClick = { sheetChat = chat },
                            ),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box {
                                AvatarBadge(name = chat.name, colorHex = chat.avatarColorHex, size = 50.dp)
                                if (chat.isCloud) {
                                    Box(
                                        modifier = Modifier
                                            .align(Alignment.BottomEnd)
                                            .size(13.dp)
                                            .clip(CircleShape)
                                            .background(palette.surface)
                                            .padding(2.dp)
                                            .clip(CircleShape)
                                            .background(palette.mint),
                                    )
                                }
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    Text(
                                        text = chat.name,
                                        style = MaterialTheme.typography.titleMedium,
                                        color = palette.text,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f, fill = false),
                                    )
                                    if (chat.verified) {
                                        Icon(Icons.Rounded.Verified, contentDescription = null, tint = palette.mint, modifier = Modifier.size(15.dp))
                                    }
                                    if (chat.muted) {
                                        Icon(Icons.Rounded.NotificationsOff, contentDescription = null, tint = palette.muted, modifier = Modifier.size(14.dp))
                                    }
                                }
                                if (chat.draftText.isNotBlank()) {
                                    Text(
                                        text = "${strings.draftPrefix}${chat.draftText}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = palette.primary,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                } else {
                                    Text(
                                        text = chat.lastMessage.ifBlank { chat.handle },
                                        style = MaterialTheme.typography.bodySmall,
                                        color = palette.muted,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                            Column(
                                horizontalAlignment = Alignment.End,
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Text(
                                    text = chat.updatedAtLabel,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (chat.unreadCount > 0) palette.primary else palette.muted,
                                )
                                if (chat.unreadCount > 0) {
                                    Box(
                                        modifier = Modifier
                                            .clip(CircleShape)
                                            .background(palette.primary)
                                            .padding(horizontal = 7.dp, vertical = 2.dp),
                                    ) {
                                        Text(
                                            text = if (chat.unreadCount > 99) "99+" else chat.unreadCount.toString(),
                                            color = palette.primaryInk,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                        )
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
                .padding(end = 18.dp, bottom = 18.dp),
        ) {
            Icon(Icons.Rounded.PersonAdd, contentDescription = strings.quickAddFriend)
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
                    .padding(horizontal = 18.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(target.name, style = MaterialTheme.typography.titleLarge, color = palette.text)
                Text(target.handle, style = MaterialTheme.typography.bodySmall, color = palette.muted)
                Spacer(Modifier.height(10.dp))
                SheetActionRow(
                    icon = if (target.muted) Icons.Rounded.NotificationsActive else Icons.Rounded.NotificationsOff,
                    title = if (target.muted) strings.unmuteChat else strings.muteChat,
                ) {
                    vm.setChatMuted(target.id, !target.muted)
                    sheetChat = null
                }
                SheetActionRow(
                    icon = Icons.Rounded.Lock,
                    title = if (target.hidden) strings.removeFromVault else strings.moveToVault,
                ) {
                    vm.setChatHidden(target.id, !target.hidden)
                    sheetChat = null
                }
                SheetActionRow(
                    icon = Icons.Rounded.Delete,
                    title = strings.deleteChat,
                    tint = palette.danger,
                ) {
                    vm.deleteChat(target.id)
                    sheetChat = null
                }
            }
        }
    }

    if (showCreateGroup) {
        CreateOrJoinGroupSheet(
            vm = vm,
            onDismiss = { showCreateGroup = false },
            onGroupReady = { id -> onOpenChat(id) },
        )
    }
}

@Composable
private fun QuickDockTile(
    icon: ImageVector,
    label: String,
    accent: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = palette.surface,
        border = BorderStroke(1.dp, palette.border),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier.padding(vertical = 11.dp, horizontal = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(accent.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(18.dp))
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
internal fun SheetActionRow(
    icon: ImageVector,
    title: String,
    tint: Color? = null,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val color = tint ?: palette.text
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(20.dp))
        Text(title, style = MaterialTheme.typography.titleMedium, color = color)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatDetailScreen(
    vm: SirajViewModel,
    chatId: String,
    onBack: () -> Unit,
    onStartCall: () -> Unit = {},
) {
    val palette = LocalSirajPalette.current
    val strings = LocalSirajStrings.current
    val context = LocalContext.current
    val state by vm.state.collectAsState()
    val peerTypingChatId by vm.peerTypingChatId.collectAsState()
    val voiceRecording by vm.voiceRecordingState.collectAsState()
    val voicePlayback by vm.voicePlaybackState.collectAsState()
    val isPeerTyping = peerTypingChatId == chatId
    val chat = state.chats.find { it.id == chatId }

    var draft by remember(chatId) { mutableStateOf(chat?.draftText.orEmpty()) }
    var replyTarget by remember { mutableStateOf<ReplyReference?>(null) }
    var editTarget by remember { mutableStateOf<ChatMessage?>(null) }
    var selectedMsg by remember { mutableStateOf<ChatMessage?>(null) }
    var forwardMsg by remember { mutableStateOf<ChatMessage?>(null) }
    var viewerImage by remember { mutableStateOf<MediaAttachment?>(null) }
    var showTools by remember { mutableStateOf(false) }
    var showGroupMgmt by remember { mutableStateOf(false) }
    var showSafetySheet by remember { mutableStateOf(false) }
    var safetyLoading by remember { mutableStateOf(false) }
    var safetyInfo by remember { mutableStateOf<SafetyNumberInfo?>(null) }
    var showInChatSearch by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            vm.sendUriAttachment(chatId, uri, MediaAttachmentType.IMAGE)
        }
    }
    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            vm.sendUriAttachment(chatId, uri)
        }
    }
    val micPermissionLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) {
            vm.mediaEngine.startVoiceRecording()
        }
    }
    var pendingCallType by remember { mutableStateOf<CallType?>(null) }
    val callPermLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { results ->
        val audioOk = results[Manifest.permission.RECORD_AUDIO] == true
        val ct = pendingCallType
        pendingCallType = null
        if (audioOk && ct != null) {
            vm.startCall(chatId, ct)
            onStartCall()
        }
    }
    var searchQuery by remember { mutableStateOf("") }
    var pinnedCycleIndex by remember { mutableIntStateOf(0) }

    val listState = rememberLazyListState()

    DisposableEffect(chatId) {
        vm.openChatSession(chatId)
        onDispose {
            vm.saveDraft(chatId, draft)
            vm.closeChatSession()
        }
    }

    val allMessages = chat?.messages.orEmpty()
    val pinnedMessages = remember(allMessages) { allMessages.filter { it.pinned } }
    val displayedMessages = remember(allMessages, showInChatSearch, searchQuery) {
        val q = searchQuery.trim().lowercase()
        if (!showInChatSearch || q.isEmpty()) allMessages
        else allMessages.filter { it.text.lowercase().contains(q) }
    }

    LaunchedEffect(displayedMessages.size) {
        if (displayedMessages.isNotEmpty() && !showInChatSearch) {
            listState.animateScrollToItem(displayedMessages.lastIndex)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(if (palette.isLiquidGlass) androidx.compose.ui.graphics.Color.Transparent else palette.background)
            .statusBarsPadding()
            .imePadding(),
    ) {
        // Redesigned Calm Chat Header
        Surface(
            color = palette.surface,
            border = BorderStroke(1.dp, palette.border),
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
                    contentDescription = strings.back,
                    onClick = onBack,
                )
                AvatarBadge(
                    name = chat?.name ?: strings.appName,
                    colorHex = chat?.avatarColorHex ?: 0xFF0F766EL,
                    size = 42.dp,
                )
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Text(
                            text = chat?.name ?: strings.tabChats,
                            style = MaterialTheme.typography.titleMedium,
                            color = palette.text,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (chat?.verified == true) {
                            Icon(Icons.Rounded.Verified, contentDescription = null, tint = palette.mint, modifier = Modifier.size(15.dp))
                        }
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text(
                            text = if (isPeerTyping) {
                                if (strings.tabChats == "Chats") "typing..." else "يكتب الآن..."
                            } else {
                                chat?.handle.orEmpty()
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (isPeerTyping) palette.mint else palette.muted,
                            fontWeight = if (isPeerTyping) FontWeight.SemiBold else FontWeight.Normal,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (chat?.disappearingSeconds != null) {
                            StatusChip(text = "24h", mint = true)
                        }
                    }
                }
                SirajIconTile(
                    icon = Icons.Rounded.Call,
                    contentDescription = "مكالمة صوتية",
                    tint = palette.mint,
                    onClick = {
                        val hasAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                            PackageManager.PERMISSION_GRANTED
                        if (hasAudio) {
                            vm.startCall(chatId, CallType.AUDIO)
                            onStartCall()
                        } else {
                            pendingCallType = CallType.AUDIO
                            callPermLauncher.launch(arrayOf(Manifest.permission.RECORD_AUDIO))
                        }
                    },
                )
                SirajIconTile(
                    icon = Icons.Rounded.Videocam,
                    contentDescription = "مكالمة فيديو",
                    tint = palette.primary,
                    onClick = {
                        val hasAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                            PackageManager.PERMISSION_GRANTED
                        val hasCam = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
                            PackageManager.PERMISSION_GRANTED
                        if (hasAudio && hasCam) {
                            vm.startCall(chatId, CallType.VIDEO)
                            onStartCall()
                        } else {
                            pendingCallType = CallType.VIDEO
                            callPermLauncher.launch(arrayOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA))
                        }
                    },
                )
                SirajIconTile(
                    icon = Icons.Rounded.Search,
                    contentDescription = strings.searchInChatPlaceholder,
                    tint = if (showInChatSearch) palette.primary else palette.text,
                    onClick = {
                        showInChatSearch = !showInChatSearch
                        if (!showInChatSearch) searchQuery = ""
                    },
                )
            }
        }

        // Expandable In-Chat Search Bar
        AnimatedVisibility(
            visible = showInChatSearch,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically(),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(palette.surface)
                    .padding(horizontal = 14.dp, vertical = 8.dp),
            ) {
                SirajSearchField(
                    query = searchQuery,
                    onQueryChange = { searchQuery = it },
                    placeholder = strings.searchInChatPlaceholder,
                )
            }
        }

        // Milestone 9: Pinned Group Announcement Banner
        val groupAnn = chat?.groupInfo?.pinnedAnnouncement.orEmpty()
        if (chat?.isGroup == true && groupAnn.isNotBlank()) {
            SirajStatusBanner(message = "📢 إعلان المجموعة: $groupAnn")
        }

        // Sticky Pinned Message Banner
        if (pinnedMessages.isNotEmpty()) {
            val activePinned = pinnedMessages[pinnedCycleIndex % pinnedMessages.size]
            SirajPinnedBanner(
                messageText = activePinned.text,
                pinnedCount = pinnedMessages.size,
                onClick = { pinnedCycleIndex = (pinnedCycleIndex + 1) % pinnedMessages.size },
            )
        }

        // Messages Stream
        if (displayedMessages.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(24.dp),
                contentAlignment = Alignment.Center,
            ) {
                LanternEmptyCard(
                    icon = Icons.Rounded.Forum,
                    title = if (showInChatSearch) strings.searchEmptyTitle else strings.noMessagesYet,
                    description = if (showInChatSearch) strings.searchEmptyDesc else strings.noMessagesDesc,
                )
            }
        } else {
            LazyColumn(
                state = listState,
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) {
                itemsIndexed(displayedMessages, key = { _, msg -> msg.id }) { idx, msg ->
                    val prev = displayedMessages.getOrNull(idx - 1)
                    val next = displayedMessages.getOrNull(idx + 1)
                    val showDate = prev == null || !isSameDay(prev.createdAtMs, msg.createdAtMs)
                    if (showDate) {
                        SirajDateDivider(
                            label = formatDateHeader(msg.createdAtMs, strings.today, strings.yesterday),
                        )
                    }
                    val msgAttachment = msg.attachment
                    if (msgAttachment != null) {
                        MessageAttachmentCard(
                            messageId = msg.id,
                            attachment = msgAttachment,
                            fromMe = msg.fromMe,
                            playbackState = voicePlayback,
                            onToggleVoice = { id, src -> vm.mediaEngine.toggleVoicePlayback(id, src) },
                            onOpenImage = { viewerImage = it },
                        )
                    }
                    SirajMessageBubble(
                        message = msg,
                        groupedWithPrev = shouldGroupMessages(prev, msg),
                        groupedWithNext = shouldGroupMessages(msg, next),
                        onLongPress = { selectedMsg = msg },
                        onSwipeReply = {
                            editTarget = null
                            replyTarget = ReplyReference(id = msg.id, text = msg.text, fromMe = msg.fromMe)
                        },
                        onReactionTap = { emoji -> vm.toggleReaction(chatId, msg.id, emoji) },
                    )
                }
            }
        }

        // Milestone 7: Quick Media / Voice Action Strip + Live Voice Recorder
        if (voiceRecording.isRecording) {
            VoiceRecordingLiveBar(
                recording = voiceRecording,
                onCancel = { vm.mediaEngine.cancelVoiceRecording() },
                onSendVoice = {
                    val voice = vm.mediaEngine.stopAndFinishVoiceRecording()
                    if (voice != null) vm.sendPreparedAttachment(chatId, voice)
                },
            )
        } else {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(palette.surface)
                    .padding(horizontal = 14.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(
                    onClick = { imagePicker.launch("image/*") },
                    shape = RoundedCornerShape(12.dp),
                    color = palette.elevated,
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Icon(Icons.Rounded.Image, contentDescription = "إرفاق صورة", tint = palette.primary, modifier = Modifier.size(16.dp))
                        Text("صورة", style = MaterialTheme.typography.labelSmall, color = palette.text)
                    }
                }
                Surface(
                    onClick = { filePicker.launch("*/*") },
                    shape = RoundedCornerShape(12.dp),
                    color = palette.elevated,
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Icon(Icons.Rounded.AttachFile, contentDescription = "إرفاق ملف", tint = palette.primary, modifier = Modifier.size(16.dp))
                        Text("ملف", style = MaterialTheme.typography.labelSmall, color = palette.text)
                    }
                }
                Surface(
                    onClick = {
                        val hasMic = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                            PackageManager.PERMISSION_GRANTED
                        if (hasMic) {
                            vm.mediaEngine.startVoiceRecording()
                        } else {
                            micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                        }
                    },
                    shape = RoundedCornerShape(12.dp),
                    color = palette.elevated,
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Icon(Icons.Rounded.Mic, contentDescription = "تسجيل صوتي", tint = palette.mint, modifier = Modifier.size(16.dp))
                        Text("صوتية", style = MaterialTheme.typography.labelSmall, color = palette.text)
                    }
                }
                Surface(
                    onClick = { draft = SirajSpoilerParser.wrapAsSpoiler(draft) },
                    shape = RoundedCornerShape(12.dp),
                    color = palette.elevated,
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Icon(Icons.Rounded.AutoAwesome, contentDescription = "نص مخفي", tint = palette.primary, modifier = Modifier.size(16.dp))
                        Text("مخفي ||", style = MaterialTheme.typography.labelSmall, color = palette.text)
                    }
                }
            }
        }

        // Floating Redesigned Composer
        SirajChatComposer(
            text = draft,
            onTextChange = {
                draft = it
                if (editTarget == null) {
                    vm.saveDraft(chatId, it)
                    vm.notifyTyping(chatId, it.isNotBlank())
                }
            },
            replyPreview = replyTarget?.text,
            onClearReply = { replyTarget = null },
            editingPreview = editTarget?.text,
            onCancelEdit = {
                editTarget = null
                draft = chat?.draftText.orEmpty()
            },
            onOpenTools = { showTools = true },
            onSend = {
                val editing = editTarget
                if (editing != null) {
                    vm.editMessage(chatId, editing.id, draft)
                    editTarget = null
                    draft = ""
                } else {
                    vm.sendMessage(chatId, draft, replyTarget)
                    replyTarget = null
                    draft = ""
                    vm.saveDraft(chatId, "")
                }
            },
        )
    }

    // Message Context Sheet (Reactions, Reply, Edit, Forward, Copy, Pin, Save, Delete)
    selectedMsg?.let { msg ->
        ModalBottomSheet(
            onDismissRequest = { selectedMsg = null },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 10.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    QUICK_REACTIONS.forEach { emoji ->
                        Surface(
                            onClick = {
                                vm.toggleReaction(chatId, msg.id, emoji)
                                selectedMsg = null
                            },
                            shape = CircleShape,
                            color = palette.elevated,
                            modifier = Modifier.size(44.dp),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(emoji, fontSize = 20.sp)
                            }
                        }
                    }
                }
                HorizontalDivider(color = palette.border)
                SheetActionRow(Icons.AutoMirrored.Rounded.Reply, strings.actionReply) {
                    editTarget = null
                    replyTarget = ReplyReference(id = msg.id, text = msg.text, fromMe = msg.fromMe)
                    selectedMsg = null
                }
                if (msg.fromMe) {
                    SheetActionRow(Icons.Rounded.Edit, strings.actionEdit) {
                        replyTarget = null
                        editTarget = msg
                        draft = msg.text
                        selectedMsg = null
                    }
                }
                SheetActionRow(Icons.AutoMirrored.Rounded.Forward, strings.actionForward) {
                    forwardMsg = msg
                    selectedMsg = null
                }
                SheetActionRow(Icons.Rounded.ContentCopy, strings.actionCopy) {
                    val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    cm.setPrimaryClip(ClipData.newPlainText("Siraj Message", msg.text))
                    selectedMsg = null
                }
                SheetActionRow(
                    icon = Icons.Rounded.PushPin,
                    title = if (msg.pinned) strings.actionUnpin else strings.actionPin,
                ) {
                    vm.toggleMessagePinned(chatId, msg.id)
                    selectedMsg = null
                }
                SheetActionRow(
                    icon = if (msg.saved) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                    title = if (msg.saved) strings.actionUnsave else strings.actionSave,
                ) {
                    vm.toggleMessageSaved(chatId, msg.id)
                    selectedMsg = null
                }
                SheetActionRow(
                    icon = Icons.Rounded.Delete,
                    title = strings.actionDelete,
                    tint = palette.danger,
                ) {
                    vm.deleteMessage(chatId, msg.id)
                    selectedMsg = null
                }
            }
        }
    }

    // Forward Destination Picker Sheet
    forwardMsg?.let { msgToForward ->
        val destinations = state.chats.filter { it.id != chatId }
        ModalBottomSheet(
            onDismissRequest = { forwardMsg = null },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(strings.forwardSheetTitle, style = MaterialTheme.typography.titleMedium, color = palette.text)
                if (destinations.isEmpty()) {
                    SirajStatusBanner(message = strings.openNotesCta)
                    TextButton(
                        onClick = {
                            val notesId = vm.openSelfNotes()
                            vm.forwardMessage(chatId, msgToForward.id, notesId)
                            forwardMsg = null
                        },
                    ) {
                        Text(strings.openNotesCta, color = palette.primary)
                    }
                } else {
                    destinations.forEach { dest ->
                        Surface(
                            onClick = {
                                vm.forwardMessage(chatId, msgToForward.id, dest.id)
                                forwardMsg = null
                            },
                            shape = RoundedCornerShape(14.dp),
                            color = palette.elevated,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                AvatarBadge(name = dest.name, colorHex = dest.avatarColorHex, size = 38.dp)
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(dest.name, style = MaterialTheme.typography.titleMedium, color = palette.text)
                                    Text(dest.handle, style = MaterialTheme.typography.bodySmall, color = palette.muted)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Conversation Tools Sheet
    if (showTools && chat != null) {
        ModalBottomSheet(
            onDismissRequest = { showTools = false },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(strings.chatToolsTitle, style = MaterialTheme.typography.titleLarge, color = palette.text)
                Spacer(Modifier.height(8.dp))
                if (chat.isGroup && chat.groupInfo != null) {
                    SheetActionRow(
                        icon = Icons.Rounded.Groups,
                        title = "إدارة المجموعة والأعضاء",
                        tint = palette.primary,
                    ) {
                        showTools = false
                        showGroupMgmt = true
                    }
                }
                SheetActionRow(
                    icon = Icons.Rounded.VerifiedUser,
                    title = "رقم الأمان والتحقق",
                    tint = palette.mint,
                ) {
                    showTools = false
                    showSafetySheet = true
                    safetyLoading = true
                    coroutineScope.launch {
                        safetyInfo = vm.loadSafetyNumberForChat(chat.id)
                        safetyLoading = false
                    }
                }
                SheetActionRow(
                    icon = Icons.Rounded.Timer,
                    title = if (chat.disappearingSeconds == null) strings.disappearing24h else strings.disappearingOff,
                ) {
                    vm.setChatDisappearing24h(chat.id, chat.disappearingSeconds == null)
                    showTools = false
                }
                SheetActionRow(
                    icon = Icons.Rounded.Lock,
                    title = if (chat.hidden) strings.removeFromVault else strings.moveToVault,
                ) {
                    vm.setChatHidden(chat.id, !chat.hidden)
                    showTools = false
                }
                SheetActionRow(
                    icon = if (chat.muted) Icons.Rounded.NotificationsActive else Icons.Rounded.NotificationsOff,
                    title = if (chat.muted) strings.unmuteChat else strings.muteChat,
                ) {
                    vm.setChatMuted(chat.id, !chat.muted)
                    showTools = false
                }
                SheetActionRow(
                    icon = Icons.Rounded.Delete,
                    title = strings.deleteChat,
                    tint = palette.danger,
                ) {
                    vm.deleteChat(chat.id)
                    showTools = false
                    onBack()
                }
            }
        }
    }

    // Milestone 6: E2EE Safety Number Verification Sheet (60 digits + QR)
    if (showSafetySheet && chat != null) {
        ModalBottomSheet(
            onDismissRequest = { showSafetySheet = false },
            containerColor = palette.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("التحقق من رقم الأمان", style = MaterialTheme.typography.titleLarge, color = palette.text)
                Text(
                    "قارن هذا الرقم مع صديقك للتأكد من أن محادثتكما مشفّرة بين جهازيكما فقط.",
                    style = MaterialTheme.typography.labelSmall,
                    color = palette.muted,
                    textAlign = TextAlign.Center,
                )
                if (safetyLoading) {
                    CircularProgressIndicator(color = palette.primary, modifier = Modifier.padding(24.dp))
                } else {
                    val info = safetyInfo
                    if (info == null) {
                        SirajStatusBanner(
                            message = "الطرف الآخر (${chat.handle}) لم يفعّل مفاتيح التشفير المتقدم على جهازه بعد.",
                            isError = false,
                        )
                        Text(
                            "بصمة جهازك المحلية: ${vm.localIdentityShortFingerprint()}",
                            style = MaterialTheme.typography.bodySmall,
                            fontFamily = FontFamily.Monospace,
                            color = palette.text,
                        )
                    } else {
                        if (info.keyChangedWarning) {
                            SirajStatusBanner(
                                message = "تحذير أمني: تغيّر مفتاح هوية ${info.peerHandle} منذ آخر تحقق! تأكد منه عبر قناة مباشرة قبل المتابعة.",
                                isError = true,
                            )
                        } else if (info.peerVerified) {
                            SirajStatusBanner(
                                message = "تم التحقق من تطابق رقم الأمان مع ${info.peerHandle}.",
                                isError = false,
                            )
                        }
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = palette.elevated,
                            border = BorderStroke(1.dp, palette.border),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                info.groups.chunked(4).forEach { rowGroups ->
                                    Text(
                                        text = rowGroups.joinToString("   "),
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 15.sp,
                                        color = palette.text,
                                    )
                                }
                            }
                        }
                        SirajQrShareCard(
                            value = info.qrPayload,
                            title = "رمز التحقق مع ${info.peerHandle}",
                            subtitle = "قارن الأرقام الـ 60 أو امسح الرمز وجهاً لوجه",
                            shareMessage = "رقم أمان سراج مع ${info.peerHandle}: ${info.formatted60Digits}",
                            qrSize = 136.dp,
                        )
                        Button(
                            onClick = {
                                vm.markPeerSafetyNumberVerified(info.peerHandle, info.formatted60Digits)
                                safetyInfo = info.copy(peerVerified = true, keyChangedWarning = false)
                            },
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (info.peerVerified) palette.mint else palette.primary,
                                contentColor = palette.primaryInk,
                            ),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text(if (info.peerVerified) "الهوية موثّقة ✓" else "تأكيد تطابق الرقم وتوثيق الهوية")
                        }
                    }
                }
            }
        }
    }

    viewerImage?.let { img ->
        FullScreenImageViewerDialog(
            attachment = img,
            onDismiss = { viewerImage = null },
        )
    }

    if (showGroupMgmt && chat != null && chat.groupInfo != null) {
        GroupManagementSheet(
            vm = vm,
            chat = chat,
            onDismiss = { showGroupMgmt = false },
        )
    }
}
