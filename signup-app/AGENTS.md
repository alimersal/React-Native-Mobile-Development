# 📱 Expo & React Native Agent Guidelines

> This is an **Expo (SDK 58) / React Native** mobile & web application written in **TypeScript**. Prioritize mobile-first patterns, smooth performance, and cross-platform compatibility (Android, iOS, and Web).

---

## ⚠️ Expo Version Awareness

Expo ships breaking changes with every SDK release. Before writing or modifying code that touches an Expo, EAS, or React Native API:

1. 📦 Check the major version of `expo` in [`package.json`](./package.json) (currently **SDK 58**).
2. 📖 Reference the matching versioned docs: `https://docs.expo.dev/versions/v58.0.0/`
3. 🔍 For general guidance and updated APIs, consult [`https://docs.expo.dev/llms.txt`](https://docs.expo.dev/llms.txt).

---

## 🛠️ Essential Commands

> 💡 Use `bunx` instead of `npx` if a `bun.lock` file is present.

```bash
npx expo install <package>  # ✅ Always use to resolve SDK-compatible package versions
npx expo start              # 🚀 Start the Expo dev server
npx expo start --web        # 🌐 Launch the web preview
npx expo lint               # 🧹 Run ESLint checks
npx tsc --noEmit            # 🔍 Run TypeScript type checking
npx expo-doctor             # 🩺 Diagnose dependency & configuration issues
npx expo install --fix      # 🔧 Fix incompatible package versions
```

✅ Always run **lint** and **typecheck** (`npx tsc --noEmit`) before considering a task complete.

---

## 🧭 Navigation & Routing

- Use **Expo Router** for multi-screen navigation. Routes live in `src/app/`, where each file represents a screen and `_layout.tsx` defines navigators.
- Keep non-route modules (`components/`, `hooks/`, `utils/`) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- 📚 Docs: [Expo Router Introduction](https://docs.expo.dev/router/introduction.md)

---

## 🏗️ Building & Updates with EAS

Use **EAS (Expo Application Services)** to build, sign, and submit apps in the cloud (`eas build`, `eas submit`), and ship OTA updates (`eas update`) without requiring local Xcode or Android Studio.

- Run via `npx eas-cli@latest <command>` (or `bunx eas-cli <command>` in Bun projects).
- 📚 Docs: [EAS Overview](https://docs.expo.dev/eas/index.md)

---

## 📏 Project Rules

- **Continuous Native Generation (CNG)**: If `ios/` and `android/` directories do not exist, they are generated on demand. Never create or edit them manually — configure native behavior in `app.json` and config plugins.
- **Native Modules**: Expo Go only includes bundled native modules. Adding third-party native code requires a development build (`npx expo run:ios|android` locally, or `eas build --profile development`).
- **Recommended Packages**: Prefer official Expo modules (e.g., `expo-linear-gradient`) over third-party alternatives. 📚 [Expo SDK Reference](https://docs.expo.dev/versions/latest/index.md)
