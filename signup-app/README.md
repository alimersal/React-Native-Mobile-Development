<div align="center">

<img src="assets/hero-banner.svg" alt="Sign Up UI App Banner" width="100%" />

<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=20&duration=2800&pause=900&color=22D3EE&center=true&vCenter=true&width=760&lines=⚡+Crafted+with+React+Native+%2B+Expo+SDK+58;🛡️+Instant+Email%2C+Password+%26+Match+Validation;🌐+Live+GitHub+User+API+Powered+by+Axios;🎨+Reusable+Themed+Components+in+TypeScript" alt="Typing SVG" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.88-061826?style=for-the-badge&logo=react&logoColor=22D3EE" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-0A3A5C?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-0B7BA3?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Axios-1.22-0E8FB8?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Platforms-Android%20%7C%20iOS%20%7C%20Web-0AC5CF?style=for-the-badge" alt="Platforms" />
</p>

<img src="assets/divider.svg" width="100%" alt="Divider" />

</div>

## 📑 Table of Contents

<div align="center">

| № | Section | Description | Jump |
|:-:|:--------|:------------|:----:|
| 01 | 📌 Overview | Purpose, highlights &amp; core capabilities | [Go ↗](#-overview) |
| 02 | 🖼️ App Showcase | Interactive screen gallery &amp; UI breakdown | [Go ↗](#️-app-showcase) |
| 03 | 🛡️ Validation &amp; API | Form rules &amp; GitHub REST integration | [Go ↗](#️-validation--api) |
| 04 | 🚀 Quick Start | Install, run &amp; type-check in seconds | [Go ↗](#-quick-start) |
| 05 | 🛠️ Tech Stack | Core frameworks, libraries &amp; tooling | [Go ↗](#️-tech-stack) |
| 06 | 📁 Project Structure | Clean modular file organization | [Go ↗](#-project-structure) |
| 07 | 👤 Author | Profile &amp; social links | [Go ↗](#-author) |

</div>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 📌 Overview

> 🚀 **Sign Up UI App** — A cross-platform **React Native (Expo SDK 58)** app featuring a modern gradient sign-up form, real-time validation, an interactive license modal, and a live **GitHub User API** demo powered by **Axios**.

- 🎨 **Modern Gradient UI** — Multi-stop `expo-linear-gradient` canvas, soft card & pill inputs (`theme.ts`).
- 🧩 **Reusable Components** — Clean, typed `Button` & `Input` components across `Android`, `iOS` & `Web`.
- 🛡️ **Live Validation** — Instant email, password length & match checks on blur and submit.
- 🌐 **Axios Networking** — Fetches `api.github.com/users/{id}` with loading, error & retry states.

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🖼️ App Showcase

<div align="center">

<table>
  <tr>
    <th align="center" width="33%">📝 Sign Up Screen</th>
    <th align="center" width="33%">📜 License Modal</th>
    <th align="center" width="33%">🌐 GitHub API Demo</th>
  </tr>
  <tr>
    <td align="center" valign="middle">
      <img src="assets/signup-screen.png" alt="Sign Up Screen" width="260" />
    </td>
    <td align="center" valign="middle">
      <img src="assets/license-modal.png" alt="User License Agreement Modal" width="260" />
    </td>
    <td align="center" valign="middle">
      <img src="assets/networking-demo-screen.png" alt="GitHub User API Demo Screen" width="260" />
    </td>
  </tr>
  <tr>
    <td align="center"><code>Linear Gradient</code> <code>Validation</code></td>
    <td align="center"><code>Modal</code> <code>Fade Animation</code></td>
    <td align="center"><code>Axios</code> <code>Loading / Retry</code></td>
  </tr>
</table>

</div>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🛡️ Validation & API

<div align="center">

<table>
  <tr>
    <th align="left" width="56%">✅ Form Validation · <a href="./utils/validation.ts"><code>utils/validation.ts</code></a></th>
    <th align="left" width="44%">🌐 GitHub API · <a href="./services/api.ts"><code>services/api.ts</code></a></th>
  </tr>
  <tr>
    <td valign="top" align="left">
      <p>📧 <strong>e-mail</strong> — Valid email format regex<br/><sub><code>Please enter a valid e-mail address.</code></sub></p>
      <p>🔒 <strong>password</strong> — Minimum <strong>6 characters</strong><br/><sub><code>Password must be at least 6 characters.</code></sub></p>
      <p>🔁 <strong>repeat password</strong> — Exact match check<br/><sub><code>Passwords do not match.</code></sub></p>
      <p>⚡ <strong>Live trigger:</strong> on blur, change &amp; submit</p>
    </td>
    <td valign="top" align="left">
      <p>🔗 <strong>Base URL</strong><br/><sub><code>https://api.github.com</code></sub></p>
      <p>📡 <strong>Endpoint</strong><br/><sub><code>GET /users/{userId}</code></sub></p>
      <p>⏱️ <strong>Timeout</strong><br/><sub><code>10,000 ms</code></sub></p>
      <p>🔁 <strong>UX States:</strong> Loading · Typed <code>ApiError</code> · Retry</p>
    </td>
  </tr>
</table>

</div>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npm start

# 3. Launch on your target platform
npm run web       # Browser preview
npm run android   # Android emulator or device
npm run ios       # iOS simulator (macOS)

# 4. Verify TypeScript types
npx tsc --noEmit
```

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🛠️ Tech Stack

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-061826?style=for-the-badge&logo=react&logoColor=22D3EE" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo_58-0A3A5C?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/TypeScript-0B7BA3?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React_19-0E8FB8?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Axios-0AC5CF?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Gradient-0A7BB3?style=for-the-badge&logo=expo&logoColor=white" alt="Expo Linear Gradient" />
  <img src="https://img.shields.io/badge/Web-1486E4?style=for-the-badge&logo=react&logoColor=white" alt="React Native Web" />
</p>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 📁 Project Structure

```text
📦 signup-app/
│
├── 📂 assets/
│   ├── 🎨 hero-banner.svg            ← Animated dark-ocean hero with phone preview
│   ├── ✨ divider.svg                ← Glowing neon-cyan section divider
│   ├── 👤 author-avatar.svg          ← Counter-rotating monogram emblem
│   ├── 🌊 footer-banner.svg          ← Animated aurora wave footer
│   ├── 🖼️ signup-screen.png          ← Sign Up UI screenshot
│   ├── 🖼️ license-modal.png          ← License Agreement modal screenshot
│   └── 🖼️ networking-demo-screen.png ← GitHub User API demo screenshot
│
├── 📂 components/
│   ├── Button.tsx                    ← Reusable gradient & secondary button
│   └── Input.tsx                     ← Pill-shaped input with live error state
│
├── 📂 services/
│   └── api.ts                        ← Typed Axios client & GitHub API fetcher
│
├── 📂 utils/
│   └── validation.ts                 ← Email, password & match validators
│
├── 📄 App.tsx                        ← Main Sign Up screen & license modal
├── 📄 NetworkingScreen.tsx           ← GitHub User API networking screen
├── 📄 theme.ts                       ← Design tokens (colors, spacing, shadows)
├── 📄 app.json                       ← Expo app configuration
├── 📄 package.json                   ← Dependencies & npm scripts
├── 📄 tsconfig.json                  ← TypeScript compiler options
└── 📄 README.md                      ← Project documentation
```

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 👤 Author

<div align="center">

<table>
  <tr>
    <td align="center" valign="middle" width="170">
      <img src="assets/author-avatar.svg" width="136" alt="Ali Mersal" />
    </td>
    <td align="left" valign="middle">
      <h3>👋 Ali Mersal</h3>
      <p><strong>Mobile &amp; Cross-Platform Developer</strong> &nbsp;·&nbsp; <code>React Native</code> · <code>Expo</code> · <code>TypeScript</code></p>
      <p><em>"Great mobile UI isn't just about how it looks — it's about how effortless every tap feels."</em></p>
      <p>
        <a href="https://www.linkedin.com/in/ali-mersal-7116641bb/"><img src="https://img.shields.io/badge/LinkedIn-Let's_Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
        <a href="https://github.com/alimersal"><img src="https://img.shields.io/badge/GitHub-Explore_Projects-061826?style=for-the-badge&logo=github&logoColor=22D3EE" alt="GitHub" /></a>
      </p>
    </td>
  </tr>
</table>

<img src="assets/footer-banner.svg" alt="Footer Banner" width="100%" />

</div>
