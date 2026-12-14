# PROJECT_SUMMARY.md — Tóm tắt Dự án & Kiến trúc Project Kakeibo (Kogane)

## 1. Mục tiêu sản phẩm
**Project Kakeibo (Kogane)** là ứng dụng desktop Windows offline-first kết hợp 3 trụ cột:
1. **Finance:** Quản lý tài chính cá nhân tối giản theo tinh thần Kakeibo (Tổng tài sản, Tiền khả dụng, Tiết kiệm, Quick Entry VND, biểu đồ chi tiêu theo tháng 5 ô Liquid Glass có sóng nối đỉnh và cảnh báo đỏ tháng chi tiêu mạnh).
2. **Planner:** Lịch biểu tương tác (FullCalendar) gắn liền Assignment Tracker và liên kết trực tiếp với Pomodoro.
3. **Focus City:** Game xây dựng thành phố Nhật Bản 3D phong cách Anime Low-poly Cel-shaded phát triển qua **8 Chapters**, tích lũy tài nguyên từ thời gian tập trung thực tế.

## 2. Stack công nghệ thực tế
- **Desktop & Backend:** Tauri 2, Rust, SQLite (`rusqlite` bundled, WAL mode, Foreign Keys).
- **Frontend:** React 18, TypeScript, Tailwind CSS, Zustand, Motion, Lucide Icons.
- **Visualization & Planner:** Recharts (Donut Chart), FullCalendar v6 (Month/Week/Day/List + Drag & Drop).
- **3D Engine:** Three.js + React Three Fiber + Drei (`OrthographicCamera`, `MeshToonMaterial`, `InstancedMesh`).
- **Testing & Knowledge Graph:** Vitest, Cargo Test, Graphify.

## 3. Luồng dữ liệu & Kiến trúc
```
UI Components (Overview / Finance / Planner / Focus City / Settings)
   │
   ▼
Zustand App Store (src/core/store.ts)
   │
   ▼
Unified IPC Bridge (src/core/api.ts)
   ├── Desktop (Tauri) ──► Rust Commands (src-tauri/src/*.rs) ──► SQLite (kakeibo.db)
   └── Web / Test      ──► localBackend.ts (localStorage)
```

## 4. Điểm nhấn kỹ thuật & Độ tin cậy
- **Chính xác tài chính:** Lưu tiền số nguyên VND (`i64`), tách biệt dòng tiền Thu/Chi với chuyển tiền Tiết kiệm, không cộng trùng tiết kiệm vào tổng tài sản, hỗ trợ số dư `0` hoặc âm.
- **Pomodoro chống gian lận & chạy nền:** Tính toán theo mốc thời gian thực (`startedAtMs`, `accumulatedPausedMs`, `pausedAtMs`) giúp đồng hồ chuẩn xác qua chế độ ngủ Windows hoặc chuyển tab; cấp thưởng qua bảng `focus_rewards` với ràng buộc `UNIQUE(session_id)` ngăn chặn nhận thưởng trùng lặp.
- **Tối ưu GPU tích hợp:** Tự động tạm dừng render khi rời trang Focus City hoặc ẩn cửa sổ; cung cấp tùy chọn chất lượng (`Low / Medium / High`) và tắt hiệu ứng môi trường.
- **An toàn dữ liệu:** Hỗ trợ sao lưu nóng SQLite (`VACUUM INTO`), kiểm tra toàn vẹn `PRAGMA integrity_check` khi khôi phục, và xuất giao dịch ra CSV UTF-8 BOM.
