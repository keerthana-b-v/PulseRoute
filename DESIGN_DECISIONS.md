# PulseRoute: Design Decisions & Architectural Choices

This document details the architectural selection, performance optimizations, and offline engineering strategies implemented in the PulseRoute last-mile delivery application.

---

## 1. Local Storage Engine Selection: React Native MMKV

### Options Considered
- **WatermelonDB / SQLite**: Excellent for large relational databases with thousands of items, but requires JNI bridging overhead, schema compilation, migrations, and synchronous file-locking.
- **React Native MMKV**: A C++ JSI (JavaScript Interface) wrapper around Tencent's MMKV.

### Decision & Rationale
We selected **React Native MMKV** as the primary storage layer.
- **JSI Performance**: Unlike traditional storage engines that bridge data asynchronously via JSON string serialization over the bridge, MMKV binds directly to the JavaScript context. Writes operate synchronously in C++ and finish in **< 0.15ms**.
- **Ingestion Budget**: The Telemetry Generator writes mock GPS logs every 500ms. With a frame budget of **16.6ms** (to maintain 60 FPS), MMKV's low-latency writes comfortably execute without dropping a single UI frame.
- **Eviction Cap**: To prevent infinite storage growth and memory bloat, we implemented a **FIFO Ring Buffer** capping telemetry logs at 100 entries (~50 seconds of history), ensuring deterministic memory usage.

---

## 2. State Management & Offline Queue Architecture: Zustand

### Decision & Rationale
We utilized **Zustand** for state management, configured with MMKV persistent storage.
- **Atomic Selectors**: Zustand allows components to select only the specific slices of state they need (e.g., `isOffline`). This prevents unnecessary global re-renders when local state or the sync queue changes.
- **The Sequential Mutation Queue**:
  - When the app is in **Offline Mode**, user actions (e.g., completing a delivery) bypass remote API calls. The UI updates instantly (optimistic state), the item is flagged as **"Pending Sync"**, and the action is pushed to the `syncQueue`.
  - When the app transitions to **Online Mode**, the `SyncManager` is triggered.

### Chronological Order & Fault Tolerance
- **Sequential Processing**: To prevent race conditions (e.g., marking a package failed before it is in transit), the queue is processed strictly sequentially.
- **Max-3-Retry Strategy**: If a network request fails due to flakiness, the sync worker retries up to 3 times.
- **Stall & Recovery**: If all retries fail, the mutation is flagged as "Failed Sync" and queue processing is halted to maintain strict chronological order. It auto-retries on the next offline-to-online switch, or via a manual **Reset Feed** trigger.

---

## 3. UI Thread Protection & List Optimizations

### Virtualization via Shopify FlashList
Instead of the standard React Native `FlatList`, which mounts/unmounts components dynamically and causes garbage collection spikes, we implemented `@shopify/flash-list`.
- **Cell Recycling**: FlashList recycles native cell views, reducing layout thrashing.
- **Estimated Size**: By setting `estimatedItemSize={120}`, the native side calculates layout bounds in advance, ensuring 60 FPS scrolling even when telemetry logs are actively writing in the background.

### Telemetry Isolation
To prevent the high-frequency 500ms telemetry loops from causing UI lag on the dashboard:
- The telemetry background loop writes directly to the MMKV log store.
- The `FlashList` on the Dashboard screen does not subscribe to the telemetry logs.
- Only the `LogViewer` and `LeafletMap` on the Detail Screen subscribe to the telemetry key via `useMMKVObject`. This restricts high-frequency updates to the detail view only.

---

## 4. Map Implementation & WebView Performance

### WebView Flashing Resolution
Traditional React Native WebViews reload the entire page if the `source` prop changes reference.
- **The Glitch**: Initially, the HTML source string embedded coordinates dynamically. This caused a full document reload every 500ms, making the map flash "on/off".
- **The Fix**: We memoized the `source` prop object using `useMemo` so that the object reference remains identical across renders.
- **Bridge Injection**: Coordinate updates are pushed smoothly by injecting script execution directly into the active browser instance: `webViewRef.current.injectJavaScript(window.updateMarker(lat, lon))`.

### Offline Fallback (Vector Radar Canvas)
Since OpenStreetMap tiles cannot load offline, a standard map would show a blank browser error page.
- We implemented an offline fallback view that loads an inline HTML canvas radar sweep. 
- This requires **zero internet access**, runs locally at 60 FPS, and visualizes the active telemetry coordinates in a terminal-themed aesthetic, ensuring the app maintains a polished UX in cellular dead zones.
