# Project Kakeibo — Kogane
*Manage your money. Master your time. Build your world.*

Ứng dụng desktop Windows kết hợp **Quản lý tài chính cá nhân (Kakeibo)**, **Quản lý thời gian biểu & bài tập**, và **Focus City** — game xây dựng thành phố Nhật Bản 3D bằng thời gian tập trung Pomodoro.

## Tính năng chính
- **Tổng quan (Dashboard):** Số dư, lịch hôm nay, bài tập sắp đến hạn, thời gian tập trung và tiến độ Chapter Focus City.
- **Tài chính (Finance):** Biểu đồ Donut phân bổ tài sản (Khả dụng vs Tiết kiệm), Quick Entry thu/chi (VND), tìm kiếm/lọc, mục tiêu tiết kiệm (Nạp/Rút/Hoàn thành).
- **Thời gian biểu (Planner):** FullCalendar (Ngày/Tuần/Tháng/Danh sách), kéo thả đổi giờ, sự kiện lặp lại, nhắc nhở, đồng bộ tự động deadline từ Assignment Tracker và nút **Focus** gắn trực tiếp bài tập.
- **Focus City (Pomodoro 3D):** Đồng hồ Pomodoro theo wall-clock timestamp chính xác kể cả khi chạy nền/sleep, thưởng Focus Energy, Kogane Coins & City XP không trùng lặp, 30+ công trình Nhật Bản low-poly cel-shaded qua 8 Chapters, chu kỳ ngày/hoàng hôn/đêm, hiệu ứng hoa anh đào, xe cộ và âm thanh môi trường tùy chọn.
- **Offline-first & Sao lưu:** SQLite với WAL & Foreign Keys, hỗ trợ sao lưu `.db`, khôi phục `.db` và xuất `.csv`.

## Khởi chạy & Build
```powershell
npm install
npm test
npm run build
npm run tauri dev
npm run tauri build
```
