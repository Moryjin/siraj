package com.app.sirajmessenger.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.MicOff
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material.icons.rounded.VideocamOff
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.app.sirajmessenger.SirajViewModel
import com.app.sirajmessenger.data.calls.CallPhase
import com.app.sirajmessenger.data.calls.SirajCallEngine
import com.app.sirajmessenger.data.model.CallType
import com.app.sirajmessenger.ui.components.AvatarBadge
import com.app.sirajmessenger.ui.components.StatusChip
import com.app.sirajmessenger.ui.theme.LocalSirajPalette

/**
 * Milestone 11: Native Audio/Video WebRTC Call Screen with real AudioManager & signaling controls.
 */
@Composable
fun CallScreen(
    vm: SirajViewModel,
    onCallEnded: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    val call by vm.activeCallState.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.nightCard)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            StatusChip(
                text = if (call.callType == CallType.VIDEO) "مكالمة فيديو · WebRTC" else "مكالمة صوتية · WebRTC",
                mint = call.phase == CallPhase.CONNECTED,
            )
            Text(
                text = when (call.phase) {
                    CallPhase.DIALING -> "جارٍ الاتصال…"
                    CallPhase.NEGOTIATING -> "تفاوض WebRTC ICE/SDP…"
                    CallPhase.CONNECTED -> "متصل · DTLS-SRTP"
                    CallPhase.RECONNECTING -> "جارٍ إعادة الاتصال…"
                    CallPhase.ENDED -> "انتهت المكالمة"
                    CallPhase.IDLE -> "جاهز"
                },
                style = MaterialTheme.typography.bodySmall,
                color = palette.nightMuted,
            )
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            AvatarBadge(name = call.peerName.ifBlank { "سراج" }, colorHex = 0xFFD97706L, size = 104.dp)
            Text(
                text = call.peerName.ifBlank { "مكالمة سراج" },
                style = MaterialTheme.typography.headlineMedium,
                color = palette.nightText,
            )
            if (call.peerHandle.isNotBlank()) {
                Text(call.peerHandle, style = MaterialTheme.typography.bodyMedium, color = palette.nightMuted)
            }
            Text(
                text = SirajCallEngine.formatCallDuration(call.elapsedSeconds),
                style = MaterialTheme.typography.titleLarge,
                fontFamily = FontFamily.Monospace,
                color = palette.primary,
            )
            if (call.statusNote.isNotBlank()) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = palette.surface.copy(alpha = 0.3f),
                    border = BorderStroke(1.dp, palette.border),
                ) {
                    Text(
                        text = call.statusNote,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.nightMuted,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                    )
                }
            }
            call.error?.let { err ->
                Text(err, color = palette.danger, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(20.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
            ) {
                CallControlTile(
                    icon = if (call.muted) Icons.Rounded.MicOff else Icons.Rounded.Mic,
                    label = if (call.muted) "مكتوم" else "الميكروفون",
                    active = call.muted,
                    onClick = { vm.callEngine.toggleMute() },
                )
                CallControlTile(
                    icon = if (call.speakerOn) Icons.Rounded.VolumeUp else Icons.Rounded.VolumeOff,
                    label = if (call.speakerOn) "مكبّر الصوت" else "سماعة الأذن",
                    active = call.speakerOn,
                    onClick = { vm.callEngine.toggleSpeaker() },
                )
                if (call.callType == CallType.VIDEO) {
                    CallControlTile(
                        icon = if (call.cameraEnabled) Icons.Rounded.Videocam else Icons.Rounded.VideocamOff,
                        label = if (call.cameraEnabled) "الكاميرا" else "مغلقة",
                        active = !call.cameraEnabled,
                        onClick = { vm.callEngine.toggleCamera() },
                    )
                }
            }

            Surface(
                onClick = {
                    vm.endActiveCall()
                    onCallEnded()
                },
                shape = CircleShape,
                color = palette.danger,
                modifier = Modifier.size(68.dp),
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(Icons.Rounded.CallEnd, contentDescription = "إنهاء المكالمة", tint = Color.White, modifier = Modifier.size(30.dp))
                }
            }
            Spacer(Modifier.height(4.dp))
        }
    }
}

@Composable
private fun CallControlTile(
    icon: ImageVector,
    label: String,
    active: Boolean,
    onClick: () -> Unit,
) {
    val palette = LocalSirajPalette.current
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Surface(
            onClick = onClick,
            shape = CircleShape,
            color = if (active) palette.primary else palette.surface.copy(alpha = 0.25f),
            border = BorderStroke(1.dp, palette.border),
            modifier = Modifier.size(58.dp),
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = if (active) palette.primaryInk else palette.nightText,
                    modifier = Modifier.size(24.dp),
                )
            }
        }
        Text(label, style = MaterialTheme.typography.labelSmall, color = palette.nightMuted)
    }
}
