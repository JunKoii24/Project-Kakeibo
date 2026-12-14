# ARCHITECTURE.md — Project Kakeibo

## 1. Kiến trúc tổng thể
Ứng dụng theo mô hình **Modular Feature-Based Architecture** kết hợp **Offline-First Desktop IPC**:

```
React 18 UI (Design System + Features)
   ├── Zustand Store (src/core/store.ts)
   └── Unified API Adapter (src/core/api.ts)
          ├── Tauri Desktop Mode ──► Rust Commands (src-tauri/src/*.rs) ──► SQLite (WAL + FK)
          └── Browser/Test Mode  ──► localBackend.ts (localStorage)
```

## 2. Phân tách các tầng
- **Core (`src/core/`)**: Kiểu dữ liệu dùng chung (`types.ts`), định dạng VND/ngày (`format.ts`), hệ thống thông báo (`notifications.ts`), API bridge (`api.ts`), Zustand store (`store.ts`).
- **Design System (`src/design-system/`)**: Phong cách Japanese Minimalism + Windows 11 Fluent (`Obsidian #111318`, `Dark Surface #1C2028`, `Champagne Gold #D4AF72`, `Ivory #F5F3EE`). Hỗ trợ Light / Dark / System.
- **Finance (`src/features/finance/`)**: Công thức chuẩn:
  - `TotalAssets = InitialBalance + TotalIncome - TotalExpense`
  - `AvailableMoney = TotalAssets - TotalSavings`
  - Chuyển tiền vào tiết kiệm không tính vào chi tiêu; rút/nạp được kiểm tra transactionally trong SQLite.
- **Planner (`src/features/planner/`)**: FullCalendar + mở rộng sự kiện lặp (`daily`, `weekly`, `monthly`) + tự động phân nhóm bài tập (`overdue`, `today`, `tomorrow`, `next_7_days`, `upcoming`, `done`) và chiếu deadline lên Calendar.
- **Pomodoro (`src/features/pomodoro/`)**: Tính thời gian còn lại dựa trên `startedAtMs`, `accumulatedPausedMs`, `pausedAtMs` và `Date.now()`, lưu trạng thái vào bảng `active_pomodoro`. Khi hoàn thành, backend kiểm tra `focus_rewards(session_id UNIQUE)` để chống cấp thưởng trùng lặp.
- **City Engine (`src/features/city/`)**:
  - Data-driven catalog (`data/buildings.ts`, `data/chapters.ts`) tách biệt khỏi renderer 3D.
  - Logic lưới 16×16 (`logic.ts`) kiểm tra va chạm AABB và tính toán 8 chỉ số đô thị.
  - Renderer Three.js (`renderer/CityScene.tsx`, `BuildingMeshes.tsx`, `EnvironmentEffects.tsx`) dùng `MeshToonMaterial`, `InstancedMesh` cho cánh hoa/xe cộ, camera Isometric Orthographic, và tự động tạm dừng render khi rời tab hoặc thu nhỏ cửa sổ.

## 3. Lược đồ SQLite (`src-tauri/src/db.rs`)
- `settings(key, value)`
- `categories(id, name, kind, color, is_default)`
- `transactions(id, kind, amount, category_id, date, note, created_at)`
- `savings_goals`, `savings_entries`
- `calendar_events`, `assignments`
- `active_pomodoro`, `pomodoro_sessions`, `focus_rewards(session_id UNIQUE)`
- `city_state`, `city_buildings`, `completed_chapters`
