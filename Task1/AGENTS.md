# 🤖 AGENTS.md — ProfileCard (Expo + React Native + TypeScript)

This is a cross-platform **Expo / React Native** application targeting **Web, Android, and iOS**. Prioritize mobile-first patterns, clean TypeScript types, and cross-platform compatibility.

---

## 📁 Project Layout & Conventions

- `index.ts` — App entry point (`registerRootComponent`).
- `App.tsx` — Main screen (`Our Team` directory layout).
- `theme.ts` — Centralized **Midnight Obsidian & Emerald-Cyan** color tokens (`colors`).
- `components/` — Reusable UI components (e.g. `components/ProfileCard.tsx`).
- `app.json` — Expo & platform configuration.

**Design Rules:**
- 🎨 **No hardcoded colors**: Always import color tokens from `theme.ts`.
- 📱 **Cross-platform UI**: Ensure components render cleanly on Web (`react-native-web`) as well as iOS/Android (e.g., constrain desktop widths with `maxWidth` + `alignSelf: 'center'`).
- 🧩 **Component structure**: Keep screens in `App.tsx` (or `screens/` if expanded) and reusable UI in `components/`.

---

## ⚠️ Expo SDK Discipline

Expo ships breaking changes every SDK release. Before using or modifying Expo / React Native APIs:

1. Check the `expo` version in `package.json` (currently **SDK 58**).
2. Verify against the matching versioned docs: `https://docs.expo.dev/versions/v58.0.0/`
3. Reference index for LLM corrections: `https://docs.expo.dev/llms.txt`

---

## 🛠️ Commands

```bash
npx expo install <package>   # Always use instead of npm install for Expo-compatible versions
npx expo start --web         # Start Web + Metro dev server
npx expo start               # Start native dev server (Expo Go)
npx tsc --noEmit             # TypeScript typecheck (must pass before finishing)
npx expo-doctor              # Diagnose dependency and config issues
npx expo install --fix       # Fix incompatible package versions
```

> ✅ **Always run `npx tsc --noEmit` before declaring any code task done.**

---

## ⚙️ Native & Build Rules

- **CNG (`ios/` & `android/`)**: Do not create or edit `ios/` or `android/` by hand — configure native behavior in `app.json` and config plugins.
- **Native modules**: Expo Go only includes bundled native modules. Adding custom native code requires a development build (`npx expo run:ios|android` or `eas build --profile development`).
- **EAS Cloud Builds**: Run `npx eas-cli@latest <command>` (`build`, `submit`, `update`) for cloud builds and OTA updates. Docs: https://docs.expo.dev/eas/index.md
