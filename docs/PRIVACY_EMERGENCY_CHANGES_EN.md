# Siraj Privacy and Emergency-Mode Changes

> **Scope:** This document explains what the prototype now implements and what it cannot guarantee. Siraj does not prevent every possible disclosure, and it does not claim complete end-to-end encryption, remote deletion, or final production-grade protection.

## Change summary

| Change | What it does now | Practical boundary |
|---|---|---|
| Conversation shield | Requests Android and iOS screenshot and screen-recording protection while a conversation is open | It is not reliable browser protection and cannot stop an external camera |
| Call shield | Applies the same protection to local audio and video call screens | Calls are not yet real peer-to-peer calls; WebRTC and secure signaling are required |
| App-switcher privacy | Requests iOS blur protection when the app is backgrounded or shown in the app switcher | Depends on OS and version support |
| Copy and share blocking | Removes direct copy and share actions from the message tray | It cannot prevent retyping or uncontrolled operating-system tools |
| Protected copy attempt | “Protected copy” does not copy text and displays a local attempt notice | It does not notify the other party yet; that needs a shared event log and server synchronization |
| Local emergency mode | Clears local Siraj state, session material, and temporary files after two confirmations | It cannot uninstall the app, remove user-exported files, or delete future remote data |

## How capture protection works

`ConversationPrivacyShield` runs on both the conversation and call screens. On Android it uses window-level capture protection. On iOS it requests capture prevention where the OS supports it and adds an app-switcher privacy blur while the app becomes inactive.[1]

Siraj does not install a screenshot listener at this stage. Older Android versions may require broad media permission for listening, while blocking capture itself does not require that permission. Siraj prioritizes **minimum permission** over requesting access that is not needed for the blocking behavior.[1]

## Copy, sharing, and notices

React Native message text is not rendered as selectable in this screen, and clipboard and direct share functions were removed from the message action tray. Pressing “Protected copy” never transfers message content to the clipboard; it displays a local record that the attempt was blocked.

The local prototype cannot truthfully notify another device because the two devices do not yet share a synchronized channel or event log. A reliable full-version notification needs to:

1. Create a content-free copy-attempt event.
2. Sign the event with the device key and bind it to a message identifier.
3. Deliver it through authenticated synchronization to the other device.
4. Show delivery status without leaking message text or unnecessary metadata.

## Local emergency mode

From **Profile**, the user opens the “Local emergency mode” card. The flow first explains the scope, then unlocks a confirmation field only after the exact Arabic phrase `امسح سراج` is entered, followed by a final destructive confirmation. This protects against accidental activation, but users should still make deliberate backups of data they intend to keep.

Once confirmed, the app performs these actions inside its own sandbox only:

1. Removes Siraj state from AsyncStorage.
2. Removes session token and user information from native secure storage, or local/session storage on the web.[2]
3. Deletes `siraj/` directories from the application cache and document locations when present.[3]
4. Resets the visible state to an empty account with no chats, groups, posts, call log, history, or favorites.
5. Returns the user to the app start screen.

> An iOS or Android app cannot reliably uninstall itself from inside the operating system. Clearing local state also does not delete external exports, cloud backups, or data that has reached a server. A full version needs explicit device-revocation and server-deletion protocols before promising that kind of deletion.[2]

## Security and privacy first

Siraj treats privacy as a design constraint, not an afterthought: less permission, narrower scope, shorter duration, and an explanation for every access. Its full-version direction is “trust does not exist”: a server, device, network, plugin, or contact receives no default trust; the system should require evidence, verified identity, scoped capability, and explainable auditability. See the [Siraj Network and Siraj Core roadmap](SIRAJ_TRUSTLESS_NETWORK_EN.md) for the future stages.

## What a full version still needs

Other-party notices, remote deletion, device verification, and shared messages or calls require separate infrastructure: verifiable identity, a reviewed key protocol, encrypted-envelope storage, authenticated API, real-time channel, and a logged device-revocation system. Those layers are not implemented merely because the prototype exposes related UI.

## References

[1]: https://docs.expo.dev/versions/latest/sdk/screen-capture/ "Expo ScreenCapture"
[2]: https://docs.expo.dev/versions/latest/sdk/securestore/ "Expo SecureStore"
[3]: https://docs.expo.dev/versions/latest/sdk/filesystem/ "Expo FileSystem"
