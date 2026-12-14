# CHANGELOG.md

## [1.1.0] - 2026-12-15
### Added & Improved
- **Bento UI & Motion System (`src/design-system/motion.tsx`):** Nâng cấp bố cục Bento Soft Daylight / Obsidian, `<AnimatedNumber>`, `<SegmentedControl>` trượt spring, sidebar active indicator, chuyển tab & modal/toast mượt mà với `prefers-reduced-motion`.
- **Biểu đồ chi tiêu theo tháng 5 ô Liquid Glass (`src/features/finance/MonthlyExpenseChart.tsx`):**
  - Tổng chi 6/12 tháng hiển thị kẹp giữa hai cung cong gradient.
  - Tháng đỉnh & đường sóng cầu vồng nối đỉnh kèm chấm đỏ nổi bật trên tháng chi tiêu mạnh.
  - Cột pill bo tròn (xanh dương bình thường, **đỏ** cảnh báo vượt ngưỡng `1.35 × TB` hoặc ngưỡng tùy chỉnh), bấm vào cột để lọc giao dịch tháng đó.
  - Ô cảnh báo chi tiêu mạnh & ngưỡng giới hạn tháng.

## [1.0.0] - 2026-12-14
### Added
- Khởi tạo toàn bộ nền tảng Tauri 2 + React 18 + TypeScript + Rust + SQLite (WAL, foreign keys).
- Module **Finance**: Biểu đồ Donut tổng tài sản, Quick Entry thu/chi VND, tìm kiếm/lọc, mục tiêu tiết kiệm với kiểm tra số dư khả dụng.
- Module **Planner**: FullCalendar (Tháng/Tuần/Ngày/Danh sách), kéo thả/resize sự kiện, lặp lại, nhắc nhở, Assignment Tracker tự động phân loại và chiếu deadline lên lịch.
- Module **Pomodoro**: Wall-clock timer chính xác khi chạy nền/sleep, khôi phục phiên đang chạy, thưởng tài nguyên idempotent (`focus_rewards.session_id UNIQUE`).
- Module **Focus City 3D**: 30 công trình phong cách Nhật Bản cel-shaded qua 8 Chapters hoàn chỉnh, camera Isometric, hiệu ứng ngày/hoàng hôn/đêm, hoa anh đào, xe di chuyển, âm thanh môi trường tùy chọn và khóa xây dựng trong Focus Mode.
- **Settings & Backup**: Light/Dark/System theme, chất lượng đồ họa Low/Medium/High, 30/60 FPS, sao lưu/khôi phục `.db` và xuất CSV.
