# PulseRoute: Offline-First Last-Mile Delivery App

PulseRoute is a high-performance React Native application designed for last-mile delivery couriers working in challenging cellular dead zones. It features an offline-first sync queue, live telemetry simulation, and fluid interactions.

## 🚀 Key Features

*   **Sticky Network Status Indicator**: Toggle manually between **Online** and **Offline** modes in the header.
*   **Reset Feed Button**: Tap "Reset Feed" at any time to clear the MMKV cache and return all packages back to Pending.
*   **Virtualized Run-Sheet Feed**: Renders assigned packages using `@shopify/flash-list` for a fluid 60 FPS scrolling experience.
*   **Swipe Gestures (Screen 1)**: Swipe right to complete delivery; swipe left to fail delivery (triggers a confirmation prompt).
*   **Direct Tap Actions (Screen 2)**: Action buttons ("Complete Delivery" and "Mark Failed") inside the Detail screen for easy click testing.
*   **Live Tracking Map (Online)**: A real-time updating map powered by LeafletJS and OpenStreetMap.
*   **Vector Radar Canvas (Offline)**: A local HTML canvas radar sweep displaying live GPS telemetry offline without loading errors.
*   **Write Throughput Action Terminal**: Prints real-time database metrics like write latency (`W: 0.12ms`) and payload size.

---

## 🛠️ Architecture & Tech Stack

1.  **Framework**: React Native with TypeScript.
2.  **Navigation**: React Navigation (Native Stack).
3.  **Local Storage**: React Native MMKV (JSI-powered high-speed key-value storage).
4.  **State Management**: Zustand (backed by MMKV for sync queue).
5.  **Animations**: React Native Reanimated + Gesture Handler (runs on UI thread).

### Design Decision Highlights
- **MMKV for Storage**: MMKV is chosen over SQLite or WatermelonDB because JSI writes take `< 0.15ms`. This allows the 500ms telemetry write loop to run safely within the 16ms frame budget, avoiding UI thread stutters.
- **WebView Glitch Fix**: Memoized the WebView source prop to prevent native WebView reloads during coordinate updates.
- **Offline Safety**: Sequential synchronization queue using a sequential processor with a Max-3-retry backoff strategy to maintain chronological transaction order when coming online.

---

## 🏃 Getting Started

### Prerequisites
Make sure your [React Native Environment Setup](https://reactnative.dev/docs/environment-setup) is complete.

### Step 1: Start the Metro Bundler
```sh
npm install
npm start -- --reset-cache
```

### Step 2: Build & Run the App (Android)
Ensure an Android emulator is running or a device is connected:
```sh
npm run android
```

### Step 3: Test Actions
- Tap **"Reset Feed"** in the header to return all packages to their initial state.
- Swipe right/left on list items or tap into details to complete/fail deliveries.
- Turn the **"Offline"** switch ON, complete some deliveries (they will queue as *Pending Sync*), and turn it OFF to see them automatically sync to the server.

