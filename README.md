# 🚀 SmartShop - Premium Multi-Seller E-Commerce Marketplace

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/firebase-%23039BE5.svg?style=for-the-badge&logo=firebase&logoColor=white)](https://firebase.google.com/)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

SmartShop is a sophisticated, high-performance e-commerce platform built with **React 18**, **Vite**, and **Firebase**. It bridges the gap between a standard storefront and a complex marketplace, featuring a distinctive "Shopee-Core" aesthetic optimized for high conversion and seamless user experience.

---

## 💎 Portfolio Highlights

### 🏰 Multi-Seller Infrastructure
Unlike simple one-owner shops, SmartShop implements a **Relational-Logic Architecture** in Firestore. 
- **Atomic Order Splitting**: Single carts can contain items from multiple sellers.
- **Dynamic Attribution**: Sellers automatically see only orders involving their inventory.
- **Role Scalability**: Users can switch between 'Buyer' and 'Seller' profiles instantly.

### 🛡️ Battle-Hardened Security
Infrastructure is protected by **300+ lines of Granular Firestore Security Rules** (ABAC):
- **Identity Integrity**: Enforced server-side checks for `ownerId` and `sellerId`.
- **Relational Guards**: Users can only read orders they own OR sell.
- **Schema Validation**: Every write is validated against strict property types and size constraints.

### 🎭 Visual Excellence
- **Kinetic Hero Engine**: A high-impact hero slider with smooth cross-fade transitions and high-resolution visuals, optimized for zero "black-flash" state changes.
- **Motion-Driven UX**: Utilizing `motion` (Framer) for staggered grid entrances, route transitions, and interactive feedback.
- **Responsive Mastery**: A mobile-first design that scales beautifully from compact phones to 4K ultra-wide monitors.
- **Localization**: Built-in i18n support for English, Malay, and other regional contexts with effortless switching.

---

## ✨ Core Features

### 🛒 For Buyers
- **Discovery Engine**: Dynamic category filtering (Tech, Fashion, Home, Lifestyle, Beauty) and real-time search.
- **Conversion Flow**: Multi-step checkout with bank transfer/receipt upload integration (Cloud Storage).
- **Transparency**: Real-time order tracking with status updates (Pending → Confirmed → Shipped → Delivered).
- **Fall-proof UI**: Context-aware error handling and placeholder management for missing or slow-loading assets.

### 🏪 For Sellers
- **Inventory Control**: Comprehensive product creation and management tools.
- **Sales Tracking**: Dedicated dashboard filtered to individual seller performance.
- **Operations**: Centralized transaction management with detailed order inspection modals.

### 👨‍💼 For Admins
- **Full Spectrum Visibility**: Monitor all transactions, global inventory, and the entire user registry.
- **System Integrity**: Dedicated maintenance panel for database seeding (50+ premium product set) and total wipes.
- **Network Resilience**: Hardened Firestore integration with proactive "unavailable" status handling and delayed connectivity checks.

---

## 🛠️ Tech Stack

- **Frontend**: `React 18`, `TypeScript`, `Tailwind CSS`, `Lucide React (Icons)`.
- **Animation**: `Motion` (formerly Framer Motion).
- **Backend / BaaS**: `Firebase Authentication`, `Cloud Firestore`, `Cloud Storage`.
- **State Management**: Context-based architecture for Auth, Cart, and Localization.
- **Notifications**: `Sonner` (High-performance toast system).

---

## 🚀 Development Quickstart

### Prerequisites
- Node.js (v18+)
- Firebase Project (Firestore, Auth, Storage enabled)

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environmental Setup:
   - Create a `.env` file based on `.env.example`.
   - Provide your Firebase Configuration keys.

4. Start Development Server:
   ```bash
   npm run dev
   ```

### 🧪 Demo Environment
To quickly populate the testing environment:
1. Log in as the Admin (`zikrullahk96@gmail.com`).
2. Navigate to **Dashboard** > **System Maintenance**.
3. Click **"Generate Full Demo Suite"**.
   - This creates demo sellers, luxury inventory, and simulated transaction history.

---

## 📜 License

Distributed under the MIT License. Built with precision for the modern web.

---
*Created by **SmartShop Engineering Team***.
