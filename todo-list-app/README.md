<div align="center">

<img src="assets/hero-banner.svg" alt="To Do List App Banner" width="100%" />

<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=20&duration=2800&pause=900&color=7F8AE6&center=true&vCenter=true&width=760&height=34&lines=⚡+Crafted+with+React+Native+%2B+Expo+SDK+58;🗂️+Smart+Lists%2C+Nested+Steps+%26+Auto-Archiving;📅+Interactive+Calendar+%26+Task+Details+Panel;🛡️+Salted+SHA-256+Auth+%26+Real-Time+Redux+Sync" alt="Typing SVG" />
  </a>
  <br />
  <img src="https://img.shields.io/badge/React_Native-0.88-1c1f29?style=for-the-badge&logo=react&logoColor=7F8AE6" height="25" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-58-222630?style=for-the-badge&logo=expo&logoColor=white" height="25" alt="Expo" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" height="25" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Redux-2.17-764ABC?style=for-the-badge&logo=redux&logoColor=white" height="25" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/Axios-1.23-64A6A6?style=for-the-badge&logo=axios&logoColor=white" height="25" alt="Axios" />
  <img src="https://img.shields.io/badge/Android%20%7C%20iOS%20%7C%20Web-7F8AE6?style=for-the-badge" height="25" alt="Platforms" />
</p>

<img src="assets/divider.svg" width="100%" alt="Divider" />

</div>

## 📑 Table of Contents

<div align="center">

| № | Section | Description | Jump |
|:-:|:--------|:------------|:----:|
| 01 | 📌 Overview | Purpose, highlights &amp; core capabilities | [Go ↗](#-overview) |
| 02 | 🖼️ App Showcase | Screen gallery &amp; UI breakdown | [Go ↗](#️-app-showcase) |
| 03 | 🧠 Smart Lists &amp; Logic | Categories, time buckets &amp; task flow | [Go ↗](#-smart-lists--logic) |
| 04 | 🛡️ Validation &amp; Security | Auth hardening, hashing &amp; API rules | [Go ↗](#️-validation--security) |
| 05 | 🚀 Quick Start | Install, start backend &amp; run the app | [Go ↗](#-quick-start) |
| 06 | 🛠️ Tech Stack | Core frameworks, libraries &amp; tooling | [Go ↗](#️-tech-stack) |
| 07 | 📁 Project Structure | Clean modular file organization | [Go ↗](#-project-structure) |
| 08 | 👤 Author | Profile &amp; social links | [Go ↗](#-author) |

</div>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 📌 Overview

> 🚀 **To Do List App** — A cross-platform **React Native (Expo SDK 58)** task manager inspired by Microsoft To Do's dark slate UI, featuring **Redux Toolkit** state management, **Axios + json-server** real-time sync, nested subtasks, a monthly calendar, and hardened client-side auth.

- 🎨 **Modern Dark Theme** — Cohesive dark slate & periwinkle palette (`theme.ts`), pill badges & auto-hiding scrollbars.
- 🧩 **Resizable Workspace** — Draggable left sidebar (`200px–420px`, double-click to reset) & responsive mobile drawer.
- 🌳 **Nested Steps** — Expandable tree-style subtasks under each task with live completion counts (`1/3`).
- 📅 **Calendar & Task Info** — Monthly calendar view + click-to-open details panel with weekday labels, priority, tags & notes.
- 🔔 **Interactive Toasts** — Floating notifications for completion (**Undo**), inline delete confirmation (**Cancel / Delete**) & sync status.

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🖼️ App Showcase

<div align="center">

<table>
  <tr>
    <th align="center" colspan="2">🏠 Main Workspace</th>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="assets/interface.png" alt="To Do List Main Interface" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <code>Resizable Sidebar</code> <code>Nested Steps</code> <code>Pill Badges</code> <code>Progress Bar</code> <code>Smart Lists</code>
    </td>
  </tr>
</table>

<br />

<table>
  <tr>
    <th align="center" width="50%">🔐 Log In Screen</th>
    <th align="center" width="50%">📝 Sign Up Screen</th>
  </tr>
  <tr>
    <td align="center" valign="middle">
      <img src="assets/login.png" alt="Log In Screen" width="420" />
    </td>
    <td align="center" valign="middle">
      <img src="assets/Sign%20up.png" alt="Sign Up Screen" width="420" />
    </td>
  </tr>
  <tr>
    <td align="center"><code>Remember Me</code> <code>Lockout Guard</code> <code>Salted Auth</code></td>
    <td align="center"><code>Live Validation</code> <code>Strength Meter</code> <code>Auto Initials</code></td>
  </tr>
</table>

</div>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🧠 Smart Lists & Logic

| 📋 List | ⚙️ Rule / Behavior | 🔒 Writable |
| :--- | :--- | :---: |
| **My Day** | Shows tasks flagged for today (`dueDate === today`) | ✅ |
| **Important** | Shows starred tasks (`important === true`) | ✅ |
| **Planned** | Opens the **Monthly Calendar** &amp; shows scheduled tasks | ✅ |
| **Assigned to me** | Shows tasks assigned to you (`assignedToMe === true`) | ✅ |
| **Flagged email** | Shows flagged follow-up items (`flagged === true`) | ✅ |
| **Active** | Shows all incomplete tasks (`done === false`) | ✅ |
| **Completed** | Shows all finished tasks (`done === true`) | ✅ |
| **Tasks** | Master view of every task across lists | ✅ |
| **Today / Yesterday / History** | Auto-grouped by age (`<24h` · `24–48h` · `>48h`) | `Today` only |

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🛡️ Validation & Security

| 🔑 Field | ✅ Validation Rule | 🛡️ Protection |
| :--- | :--- | :--- |
| **Full Name** | `2–50` letters, spaces, hyphens or apostrophes | Control-char sanitization |
| **Email** | Valid format, max `100` chars | Lowercase normalization &amp; duplicate check |
| **Password** | Min `8` chars, letters + numbers *(Sign Up)* | Per-user random salt + SHA-256 hash &amp; `safeEqual` |
| **Task / List** | Non-empty, max `120` / `30` chars | Reserved list names blocked &amp; trimmed |
| **Notes / Steps** | Max `1000` / `80` chars | Live counter &amp; multiline sanitization |
| **Login Rate Limit** | Max `5` failed attempts | `30s` temporary lockout with live countdown |

| 🌐 Base URL | 📡 Resources | ⏱️ Timeout | 🔄 Sync |
| :--- | :--- | :--- | :--- |
| `http://localhost:3000` *(Web)* | `/users` · `/tasks` | `6s` | Auto every `5s` + manual button |

> **Note:** `json-server` is used as a local mock REST API for development. Production apps should perform authentication, hashing (Argon2/bcrypt), and session management on a secure HTTPS backend.

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start json-server backend (Terminal 1)
npx json-server@0.17.4 --watch db.json --host 0.0.0.0 --port 3000

# 3. Start Expo dev server (Terminal 2)
npm run web       # Browser preview (http://localhost:8081)
npm start         # Interactive menu (Android / iOS / Web)

# 4. Verify TypeScript types
npx tsc --noEmit
```

> **Physical phone tip:** Change `baseURL` in `src/store.ts` to your PC's local IP (e.g., `http://192.168.1.5:3000`) while on the same Wi-Fi network.

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 🛠️ Tech Stack

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-1c1f29?style=for-the-badge&logo=react&logoColor=7F8AE6" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo_58-222630?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/Axios-64A6A6?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/json--server-7AA889?style=for-the-badge&logo=json&logoColor=white" alt="json-server" />
  <img src="https://img.shields.io/badge/Web-D1929F?style=for-the-badge&logo=react&logoColor=white" alt="React Native Web" />
</p>

<img src="assets/divider.svg" width="100%" alt="Divider" />

## 📁 Project Structure

```text
📦 todo-list-app/
│
├── 📂 assets/
│   ├── 🎨 hero-banner.svg            ← Animated dark-slate hero with app mockup
│   ├── ✨ divider.svg                ← Glowing periwinkle traveling-pulse divider
│   ├── 👤 author-avatar.svg          ← Counter-rotating AM monogram emblem
│   ├── 🌊 footer-banner.svg          ← Animated wave footer banner
│   ├── 🖼️ interface.png              ← Main To Do workspace screenshot
│   ├── 🖼️ login.png                  ← Log In screen screenshot
│   └── 🖼️ Sign up.png                ← Sign Up screen screenshot
│
├── 📂 src/
│   ├── 📂 components/
│   │   ├── CalendarView.tsx          ← Monthly calendar & quick date picker
│   │   ├── TaskDetailsPanel.tsx      ← Task Info panel (schedule, tags, steps, notes)
│   │   └── TaskItem.tsx              ← Task card with pill badges & nested steps
│   ├── 📂 screens/
│   │   ├── Home.tsx                  ← Resizable sidebar, lists, composer & toasts
│   │   └── SignUp.tsx                ← Combined Log In / Sign Up screen
│   ├── 📂 utils/
│   │   ├── storage.ts                ← Local session, last email & custom lists
│   │   └── validation.ts             ← Sanitizers, validators, SHA-256 hash & limits
│   ├── store.ts                      ← Redux slice, async thunks & date helpers
│   └── theme.ts                      ← Dark slate & periwinkle design tokens
│
├── 📄 App.tsx                        ← Root providers, SafeArea & dark web styles
├── 📄 index.ts                       ← Expo entry point
├── 📄 db.json                        ← Local json-server database (users & tasks)
├── 📄 app.json                       ← Expo configuration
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
        <a href="https://github.com/alimersal"><img src="https://img.shields.io/badge/GitHub-Explore_Projects-1c1f29?style=for-the-badge&logo=github&logoColor=7F8AE6" alt="GitHub" /></a>
      </p>
    </td>
  </tr>
</table>

<img src="assets/footer-banner.svg" alt="Footer Banner" width="100%" />

</div>
