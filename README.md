# TVK Marappalam Village Grievance Ecosystem

A comprehensive, bilingual (Tamil & English) full-stack grievance registry and community portal developed for **Thamilaga Vetri Kazhagam (TVK)** in **Marappalam Village, Madukkarai, Coimbatore**.

## 🏛️ Ecosystem Architecture
- **backend/**: Node.js Express server with JSON file-based database engine (`db.js`) and Multer file upload handlers.
- **website/**: Vite React.js web portal with bilingual translation context, public news board, upcoming event details, representatives directory, grievance submission, visual tracking status, and admin dashboard.
- **mobile/**: React Native (Expo) app with responsive dark maroon/gold theme, bilingual support, offline-first fallback simulation, mock image presets for simulator testing, status stepper tracker, and local admin console modal.

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) and npm installed.

### 1. Web Portal & Backend Server
To start the backend (port 5000) and website (port 5173) concurrently, run:
```bash
npm run dev
```

### 2. React Native Mobile App
To run the Expo developer tool and Metro Bundler (port 8081), run:
```bash
npm run dev-mobile
```
- Scan the printed QR code using **Expo Go** on your physical phone, or
- Press `a` to launch on an Android Emulator, or `i` for iOS Simulator.

### 🔑 Credentials
- **Admin Username**: `admin`
- **Admin Password**: `tvkmarappalam2026`
