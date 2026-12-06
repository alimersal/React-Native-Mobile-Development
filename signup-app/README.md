1<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0A7BB3,50:10A2C4,100:0AC5CF&height=210&section=header&text=Sign%20Up%20UI%20App&fontSize=52&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=React%20Native%20%E2%80%A2%20Expo%20%E2%80%A2%20TypeScript%20%E2%80%A2%20Live%20Form%20Validation&descAlignY=62&descSize=17" width="100%" alt="Sign Up UI App Header" />

<!-- Animated Typing SVG -->
<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=21&duration=3000&pause=900&color=119CA4&center=true&vCenter=true&width=640&lines=%E2%9C%A8+Modern+Gradient+Sign+Up+Screen+in+React+Native;%F0%9F%9B%A1%EF%B8%8F+Real-time+Email+%26+Password+Match+Validation;%F0%9F%93%B1+Built+with+Expo+SDK+58%2C+TypeScript+%26+Linear+Gradient" alt="Typing SVG" />
</a>

<br />

<!-- Tech Stack Badges -->
![React Native](https://img.shields.io/badge/React_Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/Platforms-Android%20%7C%20iOS%20%7C%20Web-10A2C4?style=for-the-badge)

</div>

---

## ✨ Overview

A clean, modern **Sign Up** mobile & web screen built with **React Native (Expo)** and **TypeScript**.  
Designed with a vibrant cyan-to-blue gradient backdrop, a soft-gradient rounded card, pill-shaped inputs, and real-time form validation.

---

## 🎨 UI Preview

<div align="center">
  <img src="./assets/preview.jpg" alt="Sign Up Screen Design" width="280" />
</div>

---

## 🚀 Key Features

- 🌈 **Gradient Backdrop & Card**: Smooth `expo-linear-gradient` background (`#0A7BB3` → `#10A2C4` → `#088EBB`) with a soft off-white-to-white card.
- 💊 **Pill-Shaped Inputs**: Clean, rounded input fields (`e-mail`, `password`, `repeat password`) with subtle elevation shadows.
- 🛡️ **Real-Time Validation**:
  - **Email**: Required check + valid email format (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`).
  - **Password**: Required check + minimum **6 characters**.
  - **Repeat Password**: Must **match** the password field (`Passwords do not match.`).
- ⚡ **Smart Error Feedback**: Validates on blur and submit, updating live as the user corrects input.
- 📜 **Interactive License Modal**: Tapping **Read User License Agreement** opens a clean modal dialog.
- 📱 **Cross-Platform**: Runs seamlessly on **Android**, **iOS**, and **Web** (`react-native-web`).

---

## 🛡️ Validation Rules

| Field | Rule | Error Message |
| :--- | :--- | :--- |
| 📧 **e-mail** | Non-empty & valid format | `Please enter a valid e-mail address.` |
| 🔒 **password** | Non-empty & `>= 6` chars | `Password must be at least 6 characters.` |
| 🔁 **repeat password** | Non-empty & matches `password` | `Passwords do not match.` |

---

## 🛠️ Getting Started

### 1️⃣ Install Dependencies

```bash
cd signup-app
npm install
```

### 2️⃣ Run the App

```bash
# 🌐 Run on Web
npm run web

# 🤖 Run on Android
npm run android

# 🍎 Run on iOS (macOS)
npm run ios

# 🚀 Start Expo Dev Server
npx expo start
```

### 3️⃣ Type Check

```bash
cd signup-app
npx tsc --noEmit
```

---

## 📁 Folder Structure

```text
.
├── 📄 README.md                       # Project documentation
├── 🖼️ Screenshot 2026-12-06 215900.png # Reference UI design
└── 📁 signup-app/                     # Expo React Native application
    ├── 📄 App.tsx                     # Sign Up UI, gradients, validation & modal
    ├── 📄 AGENTS.md                   # Development & Expo guidelines
    ├── 📄 README.md                   # App-level documentation
    ├── 📄 package.json                # Dependencies & scripts
    └── 📄 tsconfig.json               # TypeScript configuration
```

---

<div align="center">

<!-- Animated Wave Footer -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0AC5CF,50:10A2C4,100:0A7BB3&height=120&section=footer" width="100%" alt="Footer Wave" />

Made with 💙 using **React Native & Expo**

</div>
