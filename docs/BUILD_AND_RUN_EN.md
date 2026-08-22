# Build and Run Siraj

**Language:** [العربية](BUILD_AND_RUN_AR.md) · [English](BUILD_AND_RUN_EN.md)

> [!IMPORTANT]
> Siraj is an open-source prototype for learning and building on, not a production-ready messaging application. Many parts run locally, but shared accounts, real-time messages, cloud media, and cross-network calls require separate server infrastructure before inviting real users.

## 1. What can run now

You can run the Siraj interface locally on the web and explore local flows such as conversations, profile, community, settings, media, browser, and YouTube. The project also provides an Express server for health and tRPC endpoints, as well as a standalone static companion website.

| Part | Command or route | Important notes |
|---|---|---|
| Web app in development | `pnpm dev` | Starts Expo Web and the Node server together |
| Siraj landing website | `/website` or the `website/` folder | Static website; no API or database needed |
| Production web build | `pnpm build` then `pnpm start` | Exports the app to `dist/app` and serves it from `/app` |
| Android in development | `pnpm android` | Requires Android SDK and an emulator or connected phone |
| iOS in development | `pnpm ios` | Requires macOS and Xcode |
| Quality checks | `pnpm check && pnpm lint && pnpm test` | Run before a pull request or release |

## 2. Requirements

| Requirement | Version or purpose |
|---|---|
| Git | Clone and update the repository |
| Node.js | Version 22 |
| Corepack and pnpm | The project uses `pnpm@9.12.0` |
| Modern browser | Test the web version |
| Android Studio and Android SDK | Optional for local Android testing |
| macOS and Xcode | Optional for local iOS testing |

After installing Node.js, check your versions:

```bash
node --version
corepack enable
pnpm --version
```

If pnpm does not match the project version, activate it with Corepack:

```bash
corepack prepare pnpm@9.12.0 --activate
```

## 3. Clone the project and install dependencies

Clone the repository and install packages. Do not commit `node_modules` or environment files to Git.

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj
corepack enable
pnpm install
```

When installation is complete, run an initial check:

```bash
pnpm check
pnpm lint
pnpm test
```

**Illustration — after local startup:** this shows Siraj's account creation screen in the browser. Use it to confirm that Expo Web started and RTL is rendering correctly.

![Siraj local app after starting development](images/build-01-local-app.png)

> If installation fails because of a Node.js or pnpm version, correct the version first, remove `node_modules`, and run `pnpm install` again. Do not copy `node_modules` from another machine.

## 4. Optional secrets and environment variables

No API key is needed to run the interface or explore most local features. The AI assistant is optional, and its key is read by the server only.

```bash
cp ENVIRONMENT_TEMPLATE.txt .env
```

The template contains only:

```dotenv
GEMINI_API_KEY=
```

Set a local value only when needed. Never commit `.env`, put a key in UI code, paste it into a message, or include it in an issue. Without the key, the Siraj interface still runs, while the external assistant request remains unavailable.

## 5. Run Siraj locally

From the project root, run:

```bash
pnpm dev
```

This starts two processes: the Node server in development mode and Expo Web on port `8081` by default. The server selects port `3000`, or the first available port after it. Open the Expo URL printed in the terminal.

| Local route | Purpose |
|---|---|
| `/` | App interface in development mode |
| `/website` | Companion Arabic landing website |
| `/api/health` | Node-server readiness check; returns an object with `ok` and a timestamp |
| `/api/trpc` | tRPC endpoint for client/server use, not a direct usage page |

Press `Ctrl + C` in the terminal to stop the processes.

**Illustration — standalone website:** open `/website` to verify the Arabic landing site that can be published independently of the API.

![Siraj standalone website](images/build-02-website.png)

## 6. Test Android and iOS

### Android

Install Android Studio and the Android SDK, start an emulator or connect an Android phone with USB debugging enabled, then run:

```bash
pnpm android
```

Features such as Bluetooth Classic, TCP, and local connectivity require a **custom development build or APK** and testing on two real devices. Do not assume they work in the browser or plain Expo Go. Grant camera, microphone, and Bluetooth permissions only for testing, and verify denied-permission states clearly.

### iOS

On macOS with Xcode, run:

```bash
pnpm ios
```

Some Android-local capabilities, such as Bluetooth Classic, do not have an equivalent iOS experience. Test every native feature on the target platform rather than relying on the web preview.

### Privacy and emergency-mode testing

After creating an account, open **Profile** and scroll to the privacy section. In the enhanced build, conversation and call screens request platform-level screen-capture protection on Android and iOS where supported, while the message interface blocks direct copy and sharing actions. Profile includes an emergency mode that clears Siraj local data only after two explicit confirmations.

![Siraj profile and privacy controls](images/build-03-privacy-profile.png)

> An app cannot reliably control a screenshot made with an external camera or browser-level capture, uninstall itself, or delete remote data from a server it is not connected to.

## 7. Build and run a production web version

The build command creates three outputs: the Expo Web application in `dist/app`, the Node server bundle in `dist`, and a copy of the standalone Siraj website in `dist/website`.

```bash
pnpm build
pnpm start
```

After the production server starts, use these routes:

| Route | Content |
|---|---|
| `/app` | Exported Expo Web application |
| `/website` | Standalone static Siraj website |
| `/api/health` | Server health check |
| `/api/trpc` | Application API endpoint |

Set `PORT` in the environment if needed. If it is unavailable, the server starts at `3000` and looks for the next free port. Do not place secrets in launch commands or build logs.

## 8. Build Android for release

The project includes the core Expo and Android settings for the app name, icons, Internet, camera, microphone, and Bluetooth permissions. Before creating a real APK or AAB:

1. Review `app.config.ts`, especially the package name, icon settings, and permissions.
2. Create and test a development build on real devices first.
3. Keep signing keys and server secrets in a secure secrets service, not in Git.
4. Build an APK or AAB using an Expo/EAS build service or Android pipeline that you control.
5. Test installation, permissions, camera, microphone, and media flows before sharing a build.

> The public repository deliberately contains no signing certificate, Google Play key, or final APK.

## 9. Standalone static website

The [`website`](../website) folder is Siraj’s companion landing site and does not depend on Expo or the API server. Preview it locally with:

```bash
python3 -m http.server 8080 --directory website
```

Then open `http://localhost:8080`. The folder can be deployed unchanged to GitHub Pages or any static-hosting service. See the [standalone website guide](../website/README.md) for details.

## 10. Run Siraj online

Putting the UI online does not automatically create a complete multi-user messaging service. Shared accounts and messages need a database, identity service, authenticated API, real-time channel, and media storage. Do not use GitHub Pages for an API, WebSocket, or database.

| Goal | What you need |
|---|---|
| Public landing website | The `website` folder and static hosting such as GitHub Pages |
| Prototype web app | `pnpm build` and a Node server hosting `dist` |
| Accounts and messages between friends | Identity provider, database, API, real-time synchronization, and permissions |
| Real images, video, and files | Object storage, signed upload, and type/size validation |
| Cross-network calls | WebRTC, signaling, and STUN/TURN servers |

The [Render and TiDB prototype path](ONLINE_DEPLOYMENT_TIDB_RENDER_AR.md) documents an example Node-server and database route. Never store `DATABASE_URL` or AI keys in the repository or in the client, and do not present this as a permanent production launch without security review.

## 11. Quality checks before contribution or release

Run these commands from the project root:

```bash
pnpm check
pnpm lint
pnpm test
pnpm build
```

Then inspect new files before pushing:

```bash
git status
git diff --check
```

Pay special attention to `.env` files, logs, access tokens, and API keys. Read the [security policy](../SECURITY.md) and [contribution guide](../CONTRIBUTING.md) before opening a pull request.

## 12. Common troubleshooting

| Problem | Suggested action |
|---|---|
| `pnpm` is missing | Run `corepack enable`, then activate the version shown above |
| Dependency installation fails | Check Node 22, remove `node_modules`, then rerun `pnpm install` |
| A port is already in use | Stop the earlier process or run Expo on another port with `EXPO_PORT=8082 pnpm dev` |
| Camera or Bluetooth does not work on the web | Test in an appropriate Android or iOS build on a real device |
| The app works locally but friends cannot see messages | This is expected until a shared database and real-time synchronization are configured |
| AI assistant error | Confirm the key exists only on your server and was never pushed to Git |

## 13. Security and production boundaries

Siraj does not claim full end-to-end encryption or production protection at this stage. Do not use it for sensitive conversations until a reviewed key protocol, reliable synchronization, access controls, security testing, and an independent review are in place. For more information, read the [security policy](../SECURITY.md).

### “Trust does not exist” in the full version

Siraj's roadmap goes beyond conventional Zero Trust language: no server, device, network, plugin, or contact is granted default trust. The future full version should verify **evidence** instead: a verified identity, verified device, authenticated server, time-scoped permission, and source-signed message. This is a **future design objective**, not a claim that the current prototype delivers it completely. See the [Siraj Network and Siraj Core roadmap](SIRAJ_TRUSTLESS_NETWORK_EN.md) for the phased plan.
