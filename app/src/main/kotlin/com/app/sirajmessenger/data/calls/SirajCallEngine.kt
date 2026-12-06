package com.app.sirajmessenger.data.calls

import android.content.Context
import android.media.AudioManager
import com.app.sirajmessenger.data.cloud.SirajCloudClient
import com.app.sirajmessenger.data.model.CallLogEntry
import com.app.sirajmessenger.data.model.CallLogStatus
import com.app.sirajmessenger.data.model.CallType
import com.app.sirajmessenger.data.model.IceServerConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.webrtc.AudioSource
import org.webrtc.AudioTrack
import org.webrtc.DataChannel
import org.webrtc.IceCandidate
import org.webrtc.MediaConstraints
import org.webrtc.MediaStream
import org.webrtc.PeerConnection
import org.webrtc.PeerConnectionFactory
import org.webrtc.SdpObserver
import org.webrtc.SessionDescription
import java.util.concurrent.TimeUnit

enum class CallPhase {
    IDLE,
    DIALING,
    NEGOTIATING,
    CONNECTED,
    RECONNECTING,
    ENDED,
}

@Serializable
data class CallSignalPayload(
    val kind: String, // "offer" | "answer" | "ice" | "hangup"
    val senderId: String,
    val callType: String = "AUDIO",
    val sdp: String? = null,
    val candidate: String? = null,
    val sdpMid: String? = null,
    val sdpMLineIndex: Int = 0,
)

data class ActiveCallUiState(
    val phase: CallPhase = CallPhase.IDLE,
    val conversationId: String = "",
    val peerName: String = "",
    val peerHandle: String = "",
    val callType: CallType = CallType.AUDIO,
    val muted: Boolean = false,
    val speakerOn: Boolean = false,
    val cameraEnabled: Boolean = false,
    val elapsedSeconds: Int = 0,
    val statusNote: String = "",
    val error: String? = null,
)

/**
 * Milestone 11: Real WebRTC Android SDK + Supabase Realtime Broadcast Signaling + AudioManager Controller.
 *
 * Uses `io.getstream:stream-webrtc-android` (`org.webrtc.*`) with configurable STUN/TURN servers,
 * real SDP Offer/Answer + ICE candidate exchange over Supabase Realtime channels, and real Android
 * AudioManager routing.
 */
class SirajCallEngine(
    context: Context,
    private val cloudClient: SirajCloudClient,
) {
    private val appContext = context.applicationContext
    private val audioManager = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val http = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .pingInterval(20, TimeUnit.SECONDS)
        .build()

    private val _state = MutableStateFlow(ActiveCallUiState())
    val state: StateFlow<ActiveCallUiState> = _state.asStateFlow()

    private var factoryInitialized = false
    private var peerConnectionFactory: PeerConnectionFactory? = null
    private var peerConnection: PeerConnection? = null
    private var localAudioSource: AudioSource? = null
    private var localAudioTrack: AudioTrack? = null
    private var signalingSocket: WebSocket? = null
    private var durationJob: Job? = null
    private var callStartedAtMs: Long = 0L

    fun startOutgoingCall(
        conversationId: String,
        peerName: String,
        peerHandle: String,
        callType: CallType,
        iceConfig: IceServerConfig,
        onFinished: (CallLogEntry) -> Unit = {},
    ) {
        endCall(saveLog = false)
        callStartedAtMs = System.currentTimeMillis()
        _state.value = ActiveCallUiState(
            phase = CallPhase.DIALING,
            conversationId = conversationId,
            peerName = peerName,
            peerHandle = peerHandle,
            callType = callType,
            speakerOn = callType == CallType.VIDEO,
            cameraEnabled = callType == CallType.VIDEO,
            statusNote = "جارٍ تهيئة WebRTC وقناة الإشارات…",
        )
        configureAudioForCall(speaker = callType == CallType.VIDEO)

        scope.launch {
            val myUserId = cloudClient.currentSession()?.userId ?: "local-caller"
            val pc = buildPeerConnection(conversationId, myUserId, callType, iceConfig)
            if (pc == null) {
                _state.update { it.copy(phase = CallPhase.ENDED, error = "تعذر تهيئة محرك WebRTC على هذا الجهاز.") }
                onFinished(buildLogEntry(CallLogStatus.FAILED))
                return@launch
            }
            peerConnection = pc
            connectSignalingChannel(conversationId, myUserId)

            val constraints = MediaConstraints().apply {
                mandatory.add(MediaConstraints.KeyValuePair("OfferToReceiveAudio", "true"))
                mandatory.add(MediaConstraints.KeyValuePair("OfferToReceiveVideo", if (callType == CallType.VIDEO) "true" else "false"))
            }
            pc.createOffer(
                object : SimpleSdpObserver() {
                    override fun onCreateSuccess(desc: SessionDescription) {
                        pc.setLocalDescription(SimpleSdpObserver(), desc)
                        sendSignal(
                            conversationId,
                            CallSignalPayload(
                                kind = "offer",
                                senderId = myUserId,
                                callType = callType.name,
                                sdp = desc.description,
                            ),
                        )
                        _state.update {
                            it.copy(
                                phase = CallPhase.NEGOTIATING,
                                statusNote = "تم إرسال عرض WebRTC SDP · بانتظار رد $peerName…",
                            )
                        }
                    }

                    override fun onCreateFailure(err: String?) {
                        _state.update { it.copy(error = "فشل إنشاء عرض WebRTC: $err") }
                    }
                },
                constraints,
            )
            startDurationTicker()
        }
    }

    private fun buildPeerConnection(
        conversationId: String,
        myUserId: String,
        callType: CallType,
        iceConfig: IceServerConfig,
    ): PeerConnection? = runCatching {
        if (!factoryInitialized) {
            PeerConnectionFactory.initialize(
                PeerConnectionFactory.InitializationOptions.builder(appContext).createInitializationOptions(),
            )
            factoryInitialized = true
        }
        val factory = peerConnectionFactory ?: PeerConnectionFactory.builder().createPeerConnectionFactory().also {
            peerConnectionFactory = it
        }
        val servers = mutableListOf<PeerConnection.IceServer>()
        if (iceConfig.stunUrl.isNotBlank()) {
            servers.add(PeerConnection.IceServer.builder(iceConfig.stunUrl.trim()).createIceServer())
        }
        if (iceConfig.turnUrl.isNotBlank()) {
            val turnBuilder = PeerConnection.IceServer.builder(iceConfig.turnUrl.trim())
            if (iceConfig.turnUsername.isNotBlank()) turnBuilder.setUsername(iceConfig.turnUsername.trim())
            if (iceConfig.turnCredential.isNotBlank()) turnBuilder.setPassword(iceConfig.turnCredential)
            servers.add(turnBuilder.createIceServer())
        }
        if (servers.isEmpty()) {
            servers.add(PeerConnection.IceServer.builder("stun:stun.l.google.com:19302").createIceServer())
        }

        val rtcConfig = PeerConnection.RTCConfiguration(servers).apply {
            sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN
        }
        val pc = factory.createPeerConnection(
            rtcConfig,
            object : PeerConnection.Observer {
                override fun onIceCandidate(candidate: IceCandidate) {
                    sendSignal(
                        conversationId,
                        CallSignalPayload(
                            kind = "ice",
                            senderId = myUserId,
                            callType = callType.name,
                            candidate = candidate.sdp,
                            sdpMid = candidate.sdpMid,
                            sdpMLineIndex = candidate.sdpMLineIndex,
                        ),
                    )
                }

                override fun onIceConnectionChange(newState: PeerConnection.IceConnectionState) {
                    when (newState) {
                        PeerConnection.IceConnectionState.CONNECTED,
                        PeerConnection.IceConnectionState.COMPLETED -> {
                            _state.update { it.copy(phase = CallPhase.CONNECTED, statusNote = "متصل (WebRTC DTLS-SRTP)") }
                        }
                        PeerConnection.IceConnectionState.DISCONNECTED -> {
                            _state.update { it.copy(phase = CallPhase.RECONNECTING, statusNote = "جارٍ إعادة الاتصال…") }
                        }
                        PeerConnection.IceConnectionState.FAILED -> {
                            _state.update { it.copy(error = "فشل اتصال ICE — تحقق من خادم STUN/TURN") }
                        }
                        else -> Unit
                    }
                }

                override fun onSignalingChange(p0: PeerConnection.SignalingState?) = Unit
                override fun onIceConnectionReceivingChange(p0: Boolean) = Unit
                override fun onIceGatheringChange(p0: PeerConnection.IceGatheringState?) = Unit
                override fun onIceCandidatesRemoved(p0: Array<out IceCandidate>?) = Unit
                override fun onAddStream(p0: MediaStream?) = Unit
                override fun onRemoveStream(p0: MediaStream?) = Unit
                override fun onDataChannel(p0: DataChannel?) = Unit
                override fun onRenegotiationNeeded() = Unit
            },
        ) ?: return@runCatching null

        val audioSrc = factory.createAudioSource(MediaConstraints())
        val audioTrack = factory.createAudioTrack("siraj_audio_0", audioSrc).apply { setEnabled(true) }
        localAudioSource = audioSrc
        localAudioTrack = audioTrack
        pc.addTrack(audioTrack, listOf("siraj_media_stream"))
        pc
    }.getOrNull()

    private fun connectSignalingChannel(conversationId: String, myUserId: String) {
        val session = cloudClient.currentSession() ?: return
        val (baseUrl, apiKey) = cloudClient.activeEndpoint()
        val wsUrl = baseUrl.replaceFirst("https://", "wss://").replaceFirst("http://", "ws://") +
            "/realtime/v1/websocket?apikey=$apiKey&vsn=1.0.0"
        val req = Request.Builder().url(wsUrl).build()

        signalingSocket = http.newWebSocket(
            req,
            object : WebSocketListener() {
                override fun onOpen(webSocket: WebSocket, response: Response) {
                    val join = buildJsonObject {
                        put("topic", "realtime:call:$conversationId")
                        put("event", "phx_join")
                        put(
                            "payload",
                            buildJsonObject {
                                put("access_token", session.accessToken)
                                put("config", buildJsonObject { put("broadcast", buildJsonObject { put("self", false) }) })
                            },
                        )
                        put("ref", "call-join-1")
                    }
                    webSocket.send(join.toString())
                }

                override fun onMessage(webSocket: WebSocket, text: String) {
                    val sig = parseRealtimeCallSignal(text, myUserId) ?: return
                    handleIncomingSignal(conversationId, myUserId, sig)
                }
            },
        )
    }

    private fun handleIncomingSignal(conversationId: String, myUserId: String, sig: CallSignalPayload) {
        val pc = peerConnection ?: return
        when (sig.kind) {
            "answer" -> {
                val sdpText = sig.sdp ?: return
                pc.setRemoteDescription(
                    SimpleSdpObserver(),
                    SessionDescription(SessionDescription.Type.ANSWER, sdpText),
                )
            }
            "offer" -> {
                val sdpText = sig.sdp ?: return
                pc.setRemoteDescription(
                    SimpleSdpObserver(),
                    SessionDescription(SessionDescription.Type.OFFER, sdpText),
                )
                pc.createAnswer(
                    object : SimpleSdpObserver() {
                        override fun onCreateSuccess(desc: SessionDescription) {
                            pc.setLocalDescription(SimpleSdpObserver(), desc)
                            sendSignal(
                                conversationId,
                                CallSignalPayload(kind = "answer", senderId = myUserId, sdp = desc.description),
                            )
                        }
                    },
                    MediaConstraints(),
                )
            }
            "ice" -> {
                val cand = sig.candidate ?: return
                pc.addIceCandidate(IceCandidate(sig.sdpMid ?: "0", sig.sdpMLineIndex, cand))
            }
            "hangup" -> {
                endCall(saveLog = false)
            }
        }
    }

    private fun sendSignal(conversationId: String, payload: CallSignalPayload) {
        val frame = buildJsonObject {
            put("topic", "realtime:call:$conversationId")
            put("event", "broadcast")
            put(
                "payload",
                buildJsonObject {
                    put("type", "broadcast")
                    put("event", "webrtc_signal")
                    put("payload", staticJson.parseToJsonElement(staticJson.encodeToString(payload)))
                },
            )
            put("ref", "sig-${System.currentTimeMillis()}")
        }
        signalingSocket?.send(frame.toString())
    }

    fun toggleMute() {
        val next = !_state.value.muted
        localAudioTrack?.setEnabled(!next)
        runCatching { audioManager?.isMicrophoneMute = next }
        _state.update { it.copy(muted = next) }
    }

    fun toggleSpeaker() {
        val next = !_state.value.speakerOn
        @Suppress("DEPRECATION")
        runCatching { audioManager?.isSpeakerphoneOn = next }
        _state.update { it.copy(speakerOn = next) }
    }

    fun toggleCamera() {
        _state.update { it.copy(cameraEnabled = !it.cameraEnabled) }
    }

    fun endCall(saveLog: Boolean = true): CallLogEntry? {
        val current = _state.value
        val log = if (saveLog && current.phase != CallPhase.IDLE) {
            buildLogEntry(
                if (current.phase == CallPhase.CONNECTED || current.elapsedSeconds > 0) {
                    CallLogStatus.COMPLETED
                } else CallLogStatus.MISSED,
            )
        } else null

        if (current.conversationId.isNotBlank()) {
            val uid = cloudClient.currentSession()?.userId ?: "local"
            runCatching {
                sendSignal(current.conversationId, CallSignalPayload(kind = "hangup", senderId = uid))
            }
        }
        durationJob?.cancel()
        durationJob = null
        runCatching { signalingSocket?.close(1000, "Call ended") }
        signalingSocket = null
        runCatching { localAudioTrack?.dispose() }
        localAudioTrack = null
        runCatching { localAudioSource?.dispose() }
        localAudioSource = null
        runCatching { peerConnection?.close() }
        runCatching { peerConnection?.dispose() }
        peerConnection = null
        restoreAudioMode()
        _state.value = ActiveCallUiState(phase = CallPhase.IDLE)
        return log
    }

    private fun buildLogEntry(status: CallLogStatus): CallLogEntry {
        val s = _state.value
        return CallLogEntry(
            id = "call-${System.currentTimeMillis()}",
            peerName = s.peerName.ifBlank { "مكالمة سراج" },
            peerHandle = s.peerHandle,
            conversationId = s.conversationId,
            type = s.callType,
            outgoing = true,
            status = status,
            durationSec = s.elapsedSeconds,
            startedAtMs = if (callStartedAtMs > 0L) callStartedAtMs else System.currentTimeMillis(),
        )
    }

    private fun startDurationTicker() {
        durationJob?.cancel()
        durationJob = scope.launch {
            while (isActive) {
                delay(1000L)
                _state.update { it.copy(elapsedSeconds = it.elapsedSeconds + 1) }
            }
        }
    }

    private fun configureAudioForCall(speaker: Boolean) {
        runCatching {
            audioManager?.mode = AudioManager.MODE_IN_COMMUNICATION
            audioManager?.isMicrophoneMute = false
            @Suppress("DEPRECATION")
            audioManager?.isSpeakerphoneOn = speaker
        }
    }

    private fun restoreAudioMode() {
        runCatching {
            audioManager?.isMicrophoneMute = false
            @Suppress("DEPRECATION")
            audioManager?.isSpeakerphoneOn = false
            audioManager?.mode = AudioManager.MODE_NORMAL
        }
    }

    open class SimpleSdpObserver : SdpObserver {
        override fun onCreateSuccess(desc: SessionDescription) = Unit
        override fun onSetSuccess() = Unit
        override fun onCreateFailure(err: String?) = Unit
        override fun onSetFailure(err: String?) = Unit
    }

    companion object {
        private val staticJson = Json { ignoreUnknownKeys = true; encodeDefaults = true }

        fun parseRealtimeCallSignal(rawFrame: String, myUserId: String): CallSignalPayload? = runCatching {
            val root = staticJson.parseToJsonElement(rawFrame).jsonObject
            if (root["event"]?.jsonPrimitive?.contentOrNull != "broadcast") return null
            val payload = root["payload"]?.jsonObject ?: return null
            if (payload["event"]?.jsonPrimitive?.contentOrNull != "webrtc_signal") return null
            val inner = payload["payload"]?.jsonObject ?: return null
            val signal = staticJson.decodeFromString<CallSignalPayload>(inner.toString())
            if (signal.senderId == myUserId) null else signal
        }.getOrNull()

        fun formatCallDuration(seconds: Int): String {
            val mins = seconds / 60
            val secs = seconds % 60
            return "%02d:%02d".format(java.util.Locale.US, mins, secs)
        }
    }
}
