# Siraj

**Language:** [العربية](README.md) · [English](README_EN.md)

> [!IMPORTANT]
> ## Prototype · Open-source messaging foundation
>
> **Siraj is not a finished product and is not intended to compete with existing messaging applications.**
>
> Its purpose is to offer an open-source prototype that explores different ideas and experiences for Arabic messaging, and gives developers a foundation they can extend or reuse in other projects.

![Siraj logo](assets/images/icon.png)

> An Arabic project from **Libya**, created by **Abdulazim Alshurayqi**.

| Status | Technology | License | Website |
|---|---|---|---|
| **Learning and development prototype**, with no API keys committed | Expo SDK 54 · React Native · TypeScript | [MIT](LICENSE) | [Siraj website](https://sirajmsg-enbwj2m8.manus.space/website) |
| **Supported languages** | Arabic RTL · English · French · Turkish · Spanish | Language preference is saved locally | Extensible |

![Siraj website preview](docs/images/siraj-website-preview.webp)

## A foundation you can build on

Siraj is not merely a screen template. It is a **practical foundation for a complete messaging application**: it includes an Expo and React Native structure, local state management, and flows for conversations, groups, files, privacy, calls, and communities. These layers can be expanded with account services, real-time messaging, media storage, and a security review to become a real multi-user product.

| What you get | What it means |
|---|---|
| **Arabic-first starting point** | RTL layouts, wording, and user experience designed for a modern Arabic messaging application |
| **Adaptable prototype** | Features can be separated, replaced, or reused as a foundation for another app |
| **Foundation for full messaging** | UI, state, and user flows ready to be connected later to accounts, real-time messaging, and media services |
| **Standalone website** | A static website lives in [`website`](website) and can be deployed without Expo or an API |
| **Explicit boundaries** | The repository distinguishes what works locally from what needs a server before real users are invited |

### Network and core roadmap

The [Siraj Network and Siraj Core roadmap](docs/SIRAJ_TRUSTLESS_NETWORK_EN.md) describes Siraj's future direction as a messaging protocol plus a reference application: servers without default trust, portable identity, local connectivity and opt-in relays, and proof instead of “trust.” This is a **carefully scoped roadmap**, not a claim that a production network or finished encryption exists in the current prototype.

A standalone [Siraj Core package](siraj-core) now lives in the repository with a dedicated [English guide](docs/SIRAJ_CORE_EN.md). It provides identity/device, message-envelope, transport, audit, and capability contracts, and local sends receive content-free Core metadata. The package alone does not claim a working production network or encryption.

See the [privacy and emergency-mode changes](docs/PRIVACY_EMERGENCY_CHANGES_EN.md) for capture protection, copy controls, local wiping, and the practical boundary of every change.

## Project status

> **Important:** Siraj is a prototype for experimentation, learning, and exploring ideas. It is not a production messaging product and should not be relied upon to protect sensitive information or to promise end-to-end encryption or real-time synchronization before the server architecture is built and independently reviewed for security.

You may use, modify, and reuse the code in other applications under the [MIT license](LICENSE). When distributing a copy or a substantial portion of the project, keep the copyright notice and license text as required by MIT. We also ask that you clearly acknowledge **Siraj** and link to the original repository: `https://github.com/Moryjin/siraj`.

Suggested attribution: `Built from the Siraj prototype — https://github.com/Moryjin/siraj`.

## Quick overview

Siraj is not a clone of an existing messaging application. It is an extensible Arabic space that brings together private conversations, groups, a lightweight social feed, an optional assistant, RTL-aware layout, and calm motion. Explore the landing website through the [public Siraj website](https://sirajmsg-enbwj2m8.manus.space/website); the multi-user version of the application still requires server-side work.

| Area | Included in the current version |
|---|---|
| Account and profile | Local email sign-up or sign-in, avatar, English Siraj ID, and clear cooldowns for changing the name and ID |
| Conversations | One-to-one conversations, replies and reactions, pinning and saving, muting, in-chat search, local disappearing-message timer, and send/read states |
| Media | Image and video selection, direct camera capture, pre-send preview, quality choices, and press-and-hold voice messages |
| Privacy | A hidden-chat space with a local passcode, read receipts, blocking, reporting, and understandable privacy controls |
| Community | Groups up to 1,000 members, roles, stories, a For You feed, text and image posts, local scheduling, and a local owner role |
| Local connectivity | Local-network and Bluetooth room interfaces plus file and image transfer progress; field testing on two devices is required before production use |
| Experience | Arabic RTL, English, French, Turkish, and Spanish; dark and AMOLED modes; an in-app browser; and full-screen YouTube |
| AI | An assistant interface through the server only. The key is optional and is never included in the public user release or client bundle |

## Full feature catalogue

> **Status key:** “Local or UI” means the feature can be explored in the current version and is stored on the device or demonstrates its user flow. “Server required” means the interface exists, but sharing results across users or devices needs the infrastructure described in the next section.

### Account, identity, and privacy

| Feature | Details | Status |
|---|---|---|
| Sign-in and account creation | Clear email forms, field validation, and a local sign-in flow | Local or UI |
| Profile | Display name, avatar, and editable account data | Local or UI |
| Siraj ID | English ID of at least two characters, instant validation, and selectable suggestions | Local or UI |
| Identity-change limits | Name change every 7 days and ID change every 30 days with the next available time | Local or UI |
| ID sharing | Copy the ID and begin the add-friend flow | Local or UI |
| Hidden chats | A separate area protected by a local passcode | Local or UI |
| Blocking and reporting | Account blocking, reporting actions, and understandable privacy settings | Local or UI |
| Owner account | Local owner account, verification badge, and post/comment management panel | Local or UI |
| Privacy policy and agreement | Documentation for security boundaries, fair use, and responsible disclosure | Documented |

### Conversations, messages, and media

| Feature | Details | Status |
|---|---|---|
| One-to-one conversations | Conversation list, search, starting a conversation, and last-message display | Local or UI |
| Text messages | Local sending and receiving, send/read states, and a typing indicator | Server required for synchronization |
| Replies and reactions | Reply context, quick reactions, copying, and sharing | Local or UI |
| Conversation organization | Pin messages, save them, mute conversations, mark unread, and search in chat | Local or UI |
| Disappearing messages | A local expiry timer for new messages | Server required for shared deletion |
| Scheduled messages | Schedule a message or post and cancel it before its due time | Local or UI |
| Images and video | Device selection, pre-send preview, and data-saver, balanced, or high quality choices | Server required for upload and sharing |
| Direct camera | Capture photos or video from the device camera with clear permissions | Local or UI |
| Voice messages | Press-and-hold recording, clear cancellation, and playback | Server required for sharing |
| File sharing | Attachments, files, and images with loading state and retry | Storage and a server required |

### Groups, community, and content

| Feature | Details | Status |
|---|---|---|
| Groups | Create groups up to 1,000 members with owner, admin, and member roles and join rules | Server required for real members |
| Member management | Member screen, join requests, and basic permissions | Server required for shared permissions |
| For You feed | Text and image posts, reactions, comments, and saving | Local or UI |
| Post privacy | Only me, friends, or everyone, with a default setting | Server required to enforce it between accounts |
| Stories | Text or image stories with a defined display period | Server required for shared viewing |
| Interests | Topic selection and an explainable local ranking of For You posts | Local or UI |
| Feed loading | Incremental loading, calm waiting motion, and an end-of-content message | Local or UI |
| Communities | A dedicated tab with a smooth swipe transition from and to For You | Local or UI |
| Content moderation | Pin posts, delete local posts/comments, and show a “Site admin” verification hint | Server required for global moderation |

### Local connectivity, devices, and calls

| Feature | Details | Status |
|---|---|---|
| Local rooms | Create or join a room on the same network without the internet | Requires two-device field testing |
| Local file transfer | Transfer photos and files with a progress bar, completion percentage, retry, and image compression | Requires physical-device testing |
| Local delete for everyone | Broadcast a message or file deletion command to room peers | Requires physical-device testing |
| Bluetooth | Android Bluetooth Classic discovery, connection, and chat states | Requires physical-device testing |
| Voice and video calls | Full call interface, camera, microphone, mute, speaker, camera switch, and hang-up controls | WebRTC and a signaling server required |
| Call history | Name, call type, date, duration, and status | Local or UI |
| Local notifications | Mute controls and local-notification entry points | Local or UI |

### Experience, appearance, and exploration

| Feature | Details | Status |
|---|---|---|
| Multilingual experience | Arabic RTL alignment, ordering, scrolling, and controls, plus English, French, Turkish, and Spanish | Local or UI |
| Themes | Light, dark, AMOLED, and OLED modes with saved preference | Local or UI |
| Motion | Calm entry transitions, haptic feedback, and swiping between Communities and For You | Local or UI |
| AI assistant | Assistant shortcut in the conversation list and an interaction screen with loading and error states | Server and server-held key required |
| YouTube | In-app full-screen search and viewing, skeleton loading, quality preference, and data saving | Uses the web and depends on YouTube |
| Mini browser | Google search, load progress, history, favorites, retry, and open externally | Local or UI |
| Settings | Account, security, notifications, privacy, appearance, languages, media, devices, and data sections | Local or UI |
| Siraj website | A responsive standalone Arabic static website in `website` | Ready to deploy |

## What needs a server for everyone to benefit

Large parts of Siraj work locally so the experience can be explored without operational infrastructure. However, if more than one person must create accounts and see the same messages and posts across devices, a shared server, database, and storage are required.

| Feature | Current prototype state | What is required for shared use |
|---|---|---|
| Account creation and sign-in | Local UI and validation | Secure identity provider, protected passwords or social sign-in, and an accounts database |
| Private messages and groups | Local UI data | Authenticated API, messages database, and a real-time channel such as WebSocket |
| Online, read, and typing state | Local display | Real-time presence server, conversation channels, and authorization policy |
| Posts, comments, and communities | Local feed and interactions | Content database, viewing permissions, and moderation/reporting tools |
| Images, video, and files | Device selection and preview | Object storage, signed upload, file-type and size checks, and secure download URLs |
| AI assistant | UI and optional server layer | A server that holds the key, rate limits, safe logs, and error handling |
| Voice and video calls | Local UI and camera preview | WebRTC, a signaling service, and STUN/TURN servers for cross-network calls |
| Local rooms and Bluetooth | Works within the device or local network scope | No server is needed for the local scenario, but it does not automatically become global messaging |

> Do not use the current version for sensitive conversations or real data until accounts, synchronization, encryption, and security review are complete.

## Why Siraj

| Design value | Practical meaning |
|---|---|
| **Arabic first** | Ordering, alignment, and controls designed for RTL use rather than simply translated text |
| **Intentional calm** | Cards, spacing, and short motion that do not compete with the content |
| **Explicit privacy** | No claim of full end-to-end encryption until a reviewed key design and independent security review exist |
| **Learnable and contributable** | Open source with operating, security, and hosting documentation so the project can evolve transparently |

## Run locally

The project requires **Node.js 22** and **pnpm**. No API key is required to run the interface or test most local flows.

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj
pnpm install
pnpm dev
```

Open the local web interface from the URL provided by Expo. The companion website inside the application is available at `/website`.

### Quality checks

```bash
pnpm check
pnpm lint
pnpm test
```

## Free website hosting with GitHub Pages

A standalone static website exists in [`website`](website). It includes no server, database, or secret. Once **GitHub Pages** is enabled with the **GitHub Actions** source, [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) automatically publishes this folder whenever website files change on the `main` branch.

| GitHub Pages is suitable for | GitHub Pages is not suitable for |
|---|---|
| Landing page, documentation, download links, and public project presentation | Real accounts, cross-device sync, WebSocket, database, media upload, or a messaging API |

> The real messaging server is not part of GitHub Pages. See [Arabic hosting options](docs/HOSTING_OPTIONS_AR.md) and [Arabic free-hosting options](docs/FREE_HOSTING_OPTIONS_AR.md) for free paths and their limits.

### Standalone Siraj website files

You can take the [`website`](website) folder and deploy it unchanged to any static-hosting provider. It does not need `pnpm`, Expo, or a database. See the [standalone Siraj website guide](website/README.md) for its files, local preview, and deployment.

## Security and privacy

### What the public repository protects

The published user release contains no environment files, runtime logs, private configuration, or live Gemini-key credential test. Do not put API keys in the source, chat messages, or any file tracked by Git.

### What the project does not claim yet

Siraj does **not** claim full end-to-end encryption at this stage. Production encryption requires a reviewed protocol, per-device key management, identity verification, safe recovery, and independent security review. Read the [security policy](SECURITY.md) before opening a sensitive report or publishing a server.

## Key feature status

| Feature | Current state | Note |
|---|---|---|
| Messaging interface and RTL experience | Ready for preview and development | This version uses local data |
| Voice, image, and video sending | UI and device flows are ready | Upload and sync need separate server setup |
| Voice and video calls | Local interface and camera preview | Device-to-device media needs WebRTC and safe signaling |
| Local rooms and Bluetooth | Dedicated paths and interfaces | Physical-device testing is required before adoption |
| AI assistant | Optional through the server | No key belongs in the client |
| GitHub Pages | Static website ready to publish | It does not run the app API |

## Documentation map

| Document | Purpose |
|---|---|
| [Contribution guide](CONTRIBUTING.md) | Rules for proposals, changes, and review |
| [Security policy](SECURITY.md) | Responsible disclosure and current protection boundaries |
| [Arabic fair-use agreement](docs/USER_AGREEMENT_AR.md) | User rights, duties, usage, and reporting |
| [Local messaging](docs/LOCAL_MESSAGING.md) | Practical constraints and a same-network testing plan |
| [Arabic Bluetooth chat guide](docs/BLUETOOTH_CHAT_AR.md) | Android Bluetooth instructions and experiments |
| [Hosting options](docs/HOSTING_OPTIONS_AR.md) | Comparison of Oracle, Koyeb, Firebase, Appwrite, and GitHub |
| [Build and run guide](docs/BUILD_AND_RUN_EN.md) | Install Siraj, run it, build web and Android, and understand shared-operation limits |
| [Standalone Siraj Core](docs/SIRAJ_CORE_EN.md) | The separate package, its identity/message/transport/audit/capability contracts, and its boundaries |
| [v1.2.0 release notes](docs/RELEASE_NOTES_v1.2.0_EN.md) | What was added to the complete Siraj application and Siraj Core, with release boundaries |
| [Standalone Siraj website](website/README.md) | Static-site files and how to preview or deploy them without running the app |

## Contributing

Improvements, ideas, translations, and responsible security review are welcome. Start with the [contribution guide](CONTRIBUTING.md), then open an issue that describes the problem or idea and verification steps. Never include personal data, keys, or sensitive logs in issues or pull requests.

## License and reuse

This project is licensed under [MIT](LICENSE), which permits use, copying, modification, and publication under its terms. Keep the copyright notice and license in distributed copies or substantial portions, and add clear attribution to the original Siraj project when reusing it in another project.
