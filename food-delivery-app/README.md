<div align="center">

<img src="Assets/hero-banner.svg" alt="Food Delivery App Banner" width="100%" />
<br><br>
<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=20&duration=2800&pause=900&color=F5CA48&center=true&vCenter=true&width=760&height=34&lines=%F0%9F%8D%95+Crafted+with+React+Native+%2B+Expo+SDK+52;%F0%9F%A7%AD+Smooth+Navigation+%26+Category+Filtering;%F0%9F%9B%92+Interactive+Cart%2C+Toasts+%26+Order+History;%F0%9F%94%90+Live+Validation%2C+Remember+Me+%26+json-server+Sync" alt="Typing SVG" />
  </a>
</p>

<img src="Assets/divider.svg" width="100%" alt="Divider" />

</div>

## 📑 Table of Contents

<div align="center">

| № | Section | Description | Jump |
|:-:|:--------|:------------|:----:|
| 01 | 📌 Overview | Purpose, highlights &amp; core capabilities | [Go ↗](#-overview) |
| 02 | 🖼️ App Showcase | Screen gallery &amp; UI breakdown | [Go ↗](#️-app-showcase) |
| 03 | 🍽️ Categories &amp; Flows | Food categories, cart &amp; order history | [Go ↗](#️-categories--flows) |
| 04 | 🛡️ Validation &amp; API | Form rules, persistence &amp; mock backend | [Go ↗](#️-validation--api) |
| 05 | 🚀 Quick Start | Install, start backend &amp; run the app | [Go ↗](#-quick-start) |
| 06 | 🛠️ Tech Stack | Core frameworks, libraries &amp; tooling | [Go ↗](#️-tech-stack) |
| 07 | 📁 Project Structure | Clean modular file organization | [Go ↗](#-project-structure) |
| 08 | 👤 Author | Profile &amp; social links | [Go ↗](#-author) |

</div>

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 📌 Overview

> 🍕 **Food Delivery App** — A cross-platform **React Native (Expo SDK 52)** mobile ordering app built with **TypeScript**, **Redux Toolkit**, **React Navigation**, **Axios + json-server**, and **AsyncStorage**. Designed for effortless browsing, meal details, cart management, and persistent user profiles with order history.

- 🎨 **Warm Modern Theme** — Clean light surface (`#F9F9FB`) accented with golden yellow (`#F5CA48`), coral (`#F26C68`), and orange price tags (`#E4723C`).
- 🗂️ **Category Filtering &amp; Search** — Switch between **Pizza**, **Seafood**, and **Soft Drinks** with instant title search.
- ✅ **Interactive Add-to-Order Toggle** — Each popular card's `+` button turns **green with a check mark** when added, and toggles back on a second tap.
- 🧾 **Meal Details &amp; Real Ingredients** — Shows size, crust/serving, delivery time, weight, star favorites, and visual ingredients matching each dish.
- 👤 **Auth, Avatar Upload &amp; History** — Combined **Sign Up / Login** with optional compressed avatar upload, `Remember me`, expandable **Order History** cards, and **full-screen state persistence**.
- 🔔 **Contextual Toasts** — Full-width bottom/above-total toast banners strictly for key events (account created, photo updated, order placed, sign-in required).

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 🖼️ App Showcase

<div align="center">

<table>
  <tr>
    <th align="center" width="33%">🏠 Home Screen</th>
    <th align="center" width="33%">🍕 Details Screen</th>
    <th align="center" width="33%">🛒 My Orders Screen</th>
  </tr>
  <tr>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/home.png" alt="Home Screen" width="240" />
    </td>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/details.png" alt="Details Screen" width="240" />
    </td>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/orders.png" alt="My Orders Screen" width="240" />
    </td>
  </tr>
</table>

<br />

<table>
  <tr>
    <th align="center" width="33%">📝 Sign Up Screen</th>
    <th align="center" width="33%">🔐 Login Screen</th>
    <th align="center" width="33%">👤 Profile &amp; History</th>
  </tr>
  <tr>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/signup.png" alt="Sign Up Screen" width="240" />
    </td>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/login.png" alt="Login Screen" width="240" />
    </td>
    <td align="center" valign="middle">
      <img src="Assets/screenshots/profile.png" alt="Profile Screen" width="240" />
    </td>
  </tr>
</table>

</div>

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 🍽️ Categories & Flows

| 📋 Category / Feature | ⚙️ Behavior | 💾 Persisted |
| :--- | :--- | :---: |
| **Pizza** | Primavera, Margherita &amp; Mushroom Basil pizzas with accurate toppings | — |
| **Seafood** | Garlic Butter Shrimp &amp; Grilled Salmon with transparent studio PNGs | — |
| **Soft Drinks** | Iced Cola Lemon &amp; Classic Glass Soda with serving info | — |
| **Favorites** | Star toggle in Details screen synced via Redux | ✅ |
| **Cart (`My Orders`)** | Add/toggle, adjust quantity (`-` / `+`), remove &amp; live total calculation | ✅ |
| **Order History** | Expandable cards in Profile showing items, qty, price &amp; `Completed` status | ✅ |
| **Navigation &amp; Auth Tab** | Keeps the exact screen &amp; `Login`/`Sign Up` tab across refreshes | ✅ |

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 🛡️ Validation & API

| 🔑 Field | ✅ Validation Rule | ⚡ Behavior |
| :--- | :--- | :--- |
| **Full Name** | Required, min `3` chars, English letters only | Auto-clears on fix; empty errors fade in `2s` |
| **Email** | Valid format &amp; unique check (Sign Up) / exists check (Login) | Validates immediately on blur &amp; edit |
| **Password** | Min `6` chars with letter + number (Sign Up) | Separate `"Incorrect password"` error on Login |
| **Confirm Password** | Must match `Password` | Live check with brief `1.5s` green match flash |
| **Profile Avatar** | Optional, auto-compressed to `180×180 JPEG` on web | Survives refresh without exceeding `localStorage` |
| **Remember Me** | Checkbox enabled by default (`true`) | Controls whether session stays signed in on reload |

| 🌐 Base URL | 📡 Resources | ⏱️ Timeout | 🔄 Fallback |
| :--- | :--- | :--- | :--- |
| `http://localhost:3001` | `/users` · `/orders` | `4s` | Seamless `AsyncStorage` fallback when offline |

> **Note:** `json-server` serves as a local mock REST API backed by `db.json` for development. Production apps should run authentication, password hashing, and media storage on a secure HTTPS backend.

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start json-server backend (Terminal 1)
npm run server    # http://localhost:3001 (/users, /orders)

# 3. Start Expo dev server (Terminal 2)
npm run web       # Browser preview (http://localhost:8081)
npm start         # Interactive menu (Android / iOS / Web)

# 4. Verify TypeScript types
npx tsc --noEmit
```

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 🛠️ Tech Stack

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-1F2124?style=for-the-badge&logo=react&logoColor=F5CA48" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo_52-222630?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 52" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/React_Navigation-6B52AE?style=for-the-badge&logo=react&logoColor=white" alt="React Navigation" />
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/json--server-22C55E?style=for-the-badge&logo=json&logoColor=white" alt="json-server" />
</p>

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 📁 Project Structure

```text
📦 food-delivery/
│
├── 📂 Assets/
│   ├── 🎨 hero-banner.svg            ← Animated hero banner with phone mockup
│   ├── ✨ divider.svg                ← Glowing gold/coral traveling-pulse divider
│   ├── 👤 author-avatar.svg          ← Counter-rotating AM monogram emblem
│   ├── 🌊 footer-banner.svg          ← Animated wave footer banner
│   ├── 📂 screenshots/               ← Latest app screenshots for README
│   │   ├── home.png
│   │   ├── details.png
│   │   ├── orders.png
│   │   ├── signup.png
│   │   ├── login.png
│   │   └── profile.png
│   └── 🖼️ *.png                      ← Transparent food, drink, icon & ingredient PNGs
│
├── 📂 src/
│   ├── 📂 api/
│   │   └── api.ts                    ← Axios client for json-server & featured API
│   ├── 📂 components/
│   │   ├── CategoryCard.tsx          ← Selectable category card
│   │   ├── PopularCard.tsx           ← Food card with interactive + / ✓ toggle
│   │   └── Toast.tsx                 ← Full-width contextual toast banner
│   ├── 📂 data/
│   │   └── foodData.ts               ← Categories, menu items & matched ingredients
│   ├── 📂 screens/
│   │   ├── HomeScreen.tsx            ← Header, search, categories & popular list
│   │   ├── DetailsScreen.tsx         ← Dish details, ingredients, favorite & order
│   │   ├── OrdersScreen.tsx          ← Cart management, total & checkout guard
│   │   └── SignUpScreen.tsx          ← Sign Up / Login, validation, avatar & profile
│   ├── 📂 store/
│   │   ├── store.ts                  ← Redux store & typed RootState / AppDispatch
│   │   ├── foodSlice.ts              ← Auth, cart, favorites, orders & toast slice
│   │   └── storage.ts                ← AsyncStorage persistence for state & navigation
│   ├── 📂 theme/
│   │   └── colors.ts                 ← App color palette tokens
│   └── 📂 types/
│       └── index.ts                  ← Shared TypeScript types
│
├── 📄 App.tsx                        ← Navigation container, hydration & Redux Provider
├── 📄 db.json                        ← Local json-server database (users & orders)
├── 📄 app.json                       ← Expo configuration
├── 📄 babel.config.js                ← Babel preset for Expo
├── 📄 package.json                   ← Dependencies & npm scripts
├── 📄 tsconfig.json                  ← TypeScript compiler options
└── 📄 README.md                      ← Project documentation
```

<img src="Assets/divider.svg" width="100%" alt="Divider" />

## 👤 Author

<div align="center">

<table>
  <tr>
    <td align="center" valign="middle" width="170">
      <img src="Assets/author-avatar.svg" width="136" alt="Ali Mersal" />
    </td>
    <td align="left" valign="middle">
      <h3>👋 Ali Mersal</h3>
      <p><strong>Mobile &amp; Cross-Platform Developer</strong> &nbsp;·&nbsp; <code>React Native</code> · <code>Expo</code> · <code>TypeScript</code></p>
      <p><em>"Great mobile UI isn't just about how it looks — it's about how effortless every tap feels."</em></p>
      <p>
        <a href="https://www.linkedin.com/in/ali-mersal-7116641bb/"><img src="https://img.shields.io/badge/LinkedIn-Let's_Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
        <a href="https://github.com/alimersal"><img src="https://img.shields.io/badge/GitHub-Explore_Projects-1F2124?style=for-the-badge&logo=github&logoColor=F5CA48" alt="GitHub" /></a>
      </p>
    </td>
  </tr>
</table>

<img src="Assets/footer-banner.svg" alt="Footer Banner" width="100%" />

</div>
