<div align="center">

<!-- Animated Typing Header -->
<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=28&duration=3000&pause=1000&color=10B981&center=true&vCenter=true&width=520&lines=ProfileCard+%E2%9C%A8;React+Native+%2B+Expo+%2B+TypeScript;Midnight+Obsidian+%26+Emerald+Theme" alt="ProfileCard Header" />

<p>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

✨ **A sleek, dark-themed `ProfileCard` component built with React Native, Expo, and TypeScript.** ✨

</div>

---

## 🎨 Features

- 🌙 **Midnight Obsidian Theme** — Dark slate cards with emerald (`#10B981`) & cyan (`#06B6D4`) accents.
- 🪪 **Smart Initials Avatar** — Automatically generates initials (e.g. `Ali Mersal` → `AM`) with an active status dot.
- 🏷️ **Role & Status Badges** — Clean pill badge for role + footer status indicator.
- 📱 **Cross-Platform** — Runs smoothly on **Web**, **Android**, and **iOS** via Expo.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run on Web
npx expo start --web

# 3. Or run on Mobile (scan QR with Expo Go)
npx expo start
```

---

## 📁 Project Structure

```text
├── App.tsx                  # 🏠 Main screen & team directory layout
├── theme.ts                 # 🎨 Midnight Obsidian & Emerald color tokens
├── components/
│   └── ProfileCard.tsx      # 🪪 Reusable profile card component
├── app.json                 # ⚙️ Expo configuration
└── package.json             # 📦 Dependencies & scripts
```

---

## ❓ What is the difference between Expo and CLI Applications in React Native?

| Aspect | ⚡ Expo (Recommended) | 🛠️ React Native CLI |
|---|---|---|
| **Setup** | Fast, one command; no Android Studio / Xcode needed | Complex; requires Android Studio, Xcode, & JDK |
| **Native Code** | Managed automatically (`npx expo prebuild` when needed) | Direct `android/` & `ios/` access from day one |
| **Testing** | Instant preview via **Expo Go** (QR) or Web | Requires building on an emulator or device |
| **Native Modules** | Built-in Expo SDK; custom native needs Dev Build | Any native library works immediately (manual setup) |
| **Builds & OTA** | Cloud builds (**EAS Build**) & OTA (**EAS Update**) | Local builds or custom CI/CD & manual OTA |

> 💡 **Summary:** Choose **Expo** for faster development and most production apps. Choose **React Native CLI** only if you need heavy custom native code from the start.
