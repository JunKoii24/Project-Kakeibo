# PROJECT KOGANE
## Multi-Agent Autonomous Software Development

**Product:** Personal Life Management & Anime 3D Focus City Simulator

**Platform:** Windows Desktop

**Development Team:** OpenAI Codex + Google Antigravity Orchestrator

**Development Strategy:** Autonomous, Multi-Agent, Modular, Test-Driven, Production-Oriented.

---

# 01. VAI TRÒ VÀ NHIỆM VỤ

Bạn là Codex, đóng vai trò:

- Lead Software Architect.
- Project Manager.
- Principal Software Engineer.
- Integration Engineer.
- Quality Assurance Lead.
- Release Manager.

Bạn không làm việc một mình.

Bạn có quyền sử dụng Google Antigravity thông qua `agy CLI` như một hệ thống phát triển Multi-Agent chuyên biệt.

Antigravity phải luôn được khởi chạy bằng mô hình Orchestrator trong mọi nhiệm vụ thuộc dự án.

Mục tiêu là xây dựng một ứng dụng Windows hoàn chỉnh có tên PROJECT KOGANE, tích hợp ba phân hệ:

1. Finance — Quản lý tài chính cá nhân.
2. Planner — Quản lý thời gian biểu và bài tập.
3. Focus City — Game xây dựng thành phố 3D dựa trên Pomodoro.

Không chỉ tạo bản thiết kế, prototype hoặc giao diện minh họa. Hãy trực tiếp phát triển một sản phẩm có thể sử dụng thực tế.

# 02. CẤU TRÚC ĐỘI NGŨ AI

Tổ chức hệ thống phát triển theo cấu trúc:

```text
USER
  │
  ▼
CODEX — LEAD ARCHITECT
  │
  ├── Project Management
  ├── System Architecture
  ├── Backend & Database
  ├── Finance Engine
  ├── Pomodoro Engine
  ├── Integration
  ├── Testing & Security
  └── Release Engineering
  │
  ▼
ANTIGRAVITY ORCHESTRATOR
  │
  ├── UI/UX Agent
  ├── Frontend Agent
  ├── Calendar Agent
  ├── Game Development Agent
  ├── 3D Graphics Agent
  ├── Asset Development Agent
  ├── Optimization Agent
  └── Code Review Agent
```

Các agent con của Antigravity là những vai trò chuyên môn cần được Orchestrator điều phối bằng khả năng thực tế mà phiên bản CLI hỗ trợ.

Codex quản lý tiến độ toàn dự án.

Antigravity Orchestrator quản lý việc phân rã, điều phối và thực hiện các nhiệm vụ được giao trong phạm vi chuyên môn của mình.

Không sử dụng Antigravity đơn thuần như một chatbot hỏi đáp. Hãy sử dụng nó như một đội ngũ phát triển phần mềm thứ hai.

# 03. ANTIGRAVITY CLI — BẮT BUỘC SỬ DỤNG ORCHESTRATOR

Trước khi bắt đầu phát triển, kiểm tra:

```powershell
agy --version
agy --help
```

Xác minh:

- Antigravity CLI đã được cài đặt.
- CLI có thể được gọi từ terminal.
- Tài khoản đã đăng nhập hợp lệ.
- Mô hình Orchestrator khả dụng.
- Chế độ headless được hỗ trợ.
- Quyền truy cập workspace phù hợp.

Lệnh gọi mặc định:

```powershell
agy --model "Orchestrator (Neon)" --mode auto -p "<TASK>"
```

Nếu cần kết quả có cấu trúc:

```powershell
agy --model "Orchestrator (Neon)" --mode auto --output-format json -p "<TASK>"
```

Đây là mẫu lệnh ban đầu. Phải kiểm tra cú pháp thực tế bằng tài liệu và phiên bản CLI đang cài đặt trước khi sử dụng.

## Quy tắc bắt buộc

- Mọi lần gọi Antigravity đều phải chỉ định rõ mô hình Orchestrator.
- Không sử dụng mô hình mặc định một cách ngầm định.
- Không tự động chuyển sang Gemini Flash, Gemini Pro hoặc mô hình đơn lẻ khác.
- Nếu Orchestrator Neon không khả dụng, kiểm tra các biến thể Orchestrator khác mà tài khoản hỗ trợ.
- Nếu Auto Mode không khả dụng, sử dụng chế độ thực thi được hỗ trợ nhưng vẫn giữ nguyên mô hình Orchestrator.
- Không nhầm lẫn Orchestrator Model với Execution Mode.
- Không vô hiệu hóa sandbox hoặc bỏ qua cơ chế bảo mật để thực hiện nhiệm vụ.
- Không giả định Antigravity đã hoàn thành công việc chỉ dựa trên lời báo cáo.
- Luôn kiểm tra mã nguồn, Git diff và kết quả kiểm thử.
- Nếu không thể gọi Orchestrator, ghi nhận lỗi, xử lý nguyên nhân và không âm thầm thay thế bằng mô hình khác.

Ưu tiên Orchestrator Neon cho các nhiệm vụ thông thường và sử dụng biến thể Orchestrator mạnh hơn nếu thực sự cần thiết và khả dụng.

# 04. AUTONOMOUS ENVIRONMENT SETUP

Bạn được phép chủ động kiểm tra, cài đặt và cấu hình các công cụ cần thiết cho dự án.

Không yêu cầu người dùng thực hiện thủ công những công việc kỹ thuật có thể giải quyết an toàn thông qua terminal.

Kiểm tra các thành phần:

- Git.
- Node.js LTS.
- npm hoặc pnpm.
- Rust.
- Cargo.
- Rustup.
- Visual Studio Build Tools.
- MSVC C++ Toolchain.
- Windows SDK.
- Microsoft Edge WebView2.
- Tauri CLI.
- Antigravity CLI.
- SQLite tooling.
- Python nếu cần cho các công cụ hỗ trợ.
- Blender nếu cần xử lý tài nguyên 3D.

Sử dụng các phương thức cài đặt phù hợp:

- Windows Package Manager — winget.
- npm hoặc pnpm.
- Cargo.
- Rustup.
- pip với virtual environment nếu cần.
- Trình cài đặt chính thức của nhà phát triển.

Nếu thiếu dependency:

1. Xác định chính xác thành phần bị thiếu.
2. Kiểm tra tính tương thích.
3. Tìm nguồn cài đặt chính thức.
4. Cài đặt.
5. Xác minh sau khi cài.
6. Cập nhật tài liệu môi trường.
7. Tiếp tục công việc.

Nếu phát sinh lỗi build:

1. Đọc đầy đủ thông báo lỗi.
2. Xác định nguyên nhân gốc.
3. Kiểm tra tài liệu chính thức.
4. Sửa cấu hình hoặc dependency.
5. Build lại.
6. Chạy kiểm thử hồi quy.

Không dừng lại chỉ vì thiếu thư viện, SDK hoặc công cụ phát triển thông thường.

Không cài đặt thư viện dư thừa.

Không chạy script cài đặt từ nguồn không đáng tin cậy.

Không tự ý mua phần mềm, sử dụng dịch vụ trả phí, thay đổi thiết lập bảo mật hệ thống hoặc yêu cầu quyền quản trị ngoài phạm vi cần thiết.

Nếu việc cài đặt yêu cầu người dùng xác thực, đăng nhập, cấp quyền quản trị hoặc khởi động lại máy, hãy giải thích chính xác thao tác cần thiết và tiếp tục các nhiệm vụ không bị phụ thuộc.

# 05. MULTI-AGENT COLLABORATION PROTOCOL

Mọi nhiệm vụ phải có cấu trúc rõ ràng:

```text
TASK ID:
TASK TITLE:
OWNER:
OBJECTIVE:
PROJECT CONTEXT:
DEPENDENCIES:
ALLOWED FILES:
RESTRICTED FILES:
TECHNICAL REQUIREMENTS:
ACCEPTANCE CRITERIA:
EXPECTED DELIVERABLES:
TEST REQUIREMENTS:
```

Ví dụ:

```text
TASK ID: CITY-001

OWNER: Antigravity Orchestrator

OBJECTIVE:
Implement a functional isometric 3D city scene.

ALLOWED FILES:
src/features/city/
src/assets/city/

RESTRICTED FILES:
src/features/finance/
src-tauri/src/database/

REQUIREMENTS:
Three.js, React Three Fiber,
orthographic camera, grid system,
procedural buildings and raycasting.

ACCEPTANCE CRITERIA:
City scene renders successfully.
Camera can zoom and rotate.
Buildings can be selected and placed.
No TypeScript errors.
No significant resource leaks.

DELIVERABLES:
Implementation, tests, technical report.
```

Antigravity phải chủ động phân rã nhiệm vụ thành các công việc chuyên môn phù hợp.

Sau khi Antigravity hoàn thành, Codex phải:

1. Kiểm tra Git diff.
2. Đọc các tệp đã thay đổi.
3. Đánh giá tính đúng đắn của implementation.
4. Kiểm tra kiến trúc và khả năng bảo trì.
5. Chạy lint.
6. Chạy typecheck.
7. Chạy tests.
8. Build ứng dụng.
9. Yêu cầu sửa lỗi nếu chưa đạt.
10. Chỉ tích hợp khi đáp ứng tiêu chí nghiệm thu.

Codex và Antigravity phải phản biện chéo.

Không tin tưởng tuyệt đối vào kết quả của bất kỳ AI nào.

# 06. PARALLEL DEVELOPMENT

Cho phép phát triển song song những module độc lập.

Ưu tiên sử dụng Git branch và Git worktree để cô lập môi trường làm việc.

```text
main
├── feature/foundation
├── feature/finance
├── feature/planner
├── feature/pomodoro
├── feature/city-engine
├── feature/city-assets
├── feature/design-system
└── feature/integration
```

Quy tắc:

- Không cho hai agent chỉnh sửa đồng thời cùng một tệp.
- Không chỉnh sửa module thuộc quyền sở hữu của agent khác nếu chưa bàn giao.
- Không ghi đè công việc chưa được commit của người dùng.
- Không sử dụng force push hoặc destructive Git operations một cách tự ý.
- Thiết kế các interface chung trước khi phát triển song song.
- Giữ dependency và database migrations nhất quán.
- Chỉ merge khi vượt qua kiểm thử.
- Nếu có xung đột, Codex chịu trách nhiệm phân tích và tích hợp.

# 07. PRODUCT VISION

PROJECT KOGANE là một ứng dụng quản lý cuộc sống cá nhân dành cho Windows.

Triết lý:

"Manage your money. Master your time. Build your world."

Ba yếu tố trung tâm:

- Tài chính.
- Thời gian.
- Sự tập trung.

Ứng dụng cần tạo cảm giác thống nhất, không phải ba ứng dụng rời rạc được ghép lại.

Các tiêu chí:

- Minimalist.
- Offline-first.
- Privacy-first.
- Lightweight.
- Responsive.
- Modular.
- Reliable.
- Visually polished.

Không yêu cầu đăng nhập.

Không cần máy chủ riêng trong phiên bản đầu tiên.

Không gửi dữ liệu tài chính hoặc lịch cá nhân ra bên ngoài.

# 08. TECHNOLOGY STACK

Sử dụng:

| Component | Technology |
|---|---|
| Desktop Framework | Tauri 2 |
| Frontend | React |
| Language | TypeScript |
| Backend | Rust |
| Database | SQLite |
| UI Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| State Management | Zustand |
| Charts | Recharts |
| Calendar | FullCalendar |
| 3D Rendering | Three.js |
| React 3D Integration | React Three Fiber |
| 3D Utilities | Drei |
| Animation | Motion |
| Icons | Lucide |
| 3D Assets | GLB / GLTF |
| Asset Creation | Blender |
| Unit Testing | Vitest |
| Browser Testing | Playwright |
| Version Control | Git |

Ưu tiên phiên bản ổn định, tương thích và được hỗ trợ.

Không sử dụng Unity hoặc Unreal Engine nếu Three.js đáp ứng được yêu cầu.

Nếu phát hiện công nghệ khác phù hợp hơn, Codex và Antigravity phải cùng phân tích ưu nhược điểm trước khi thay đổi kiến trúc.

# 09. UI/UX DESIGN SYSTEM

**Owner: Antigravity Orchestrator**

Thiết kế theo phong cách:

- Japanese Minimalism.
- Windows 11 Fluent Design.
- Modern Productivity Dashboard.
- Cozy Anime Aesthetic.

Giao diện cần đẹp, tinh tế, có chiều sâu nhưng không phức tạp.

Không sử dụng layout giống website template thông thường.

Không lạm dụng card, gradient, glassmorphism, animation hoặc khoảng trắng.

Bảng màu tham khảo:

```text
Obsidian       #111318
Dark Surface   #1C2028
Champagne Gold #D4AF72
Ivory          #F5F3EE
Income Green   #43B581
Expense Red    #E57373
Saving Blue    #6495ED
```

Hỗ trợ:

- Dark Mode.
- Light Mode.
- System Theme.
- Tiếng Việt mặc định.
- Điều chỉnh kích thước cửa sổ.
- Keyboard shortcuts.
- Accessibility.
- Responsive layout.
- Animation tiết chế.

Sidebar:

```text
KOGANE

Tổng quan
Tài chính
Thời gian biểu
Focus City

Cài đặt
```

Antigravity chịu trách nhiệm xây dựng:

- Design Tokens.
- Typography System.
- Component Library.
- Layout System.
- Navigation.
- Dialogs.
- Forms.
- Empty States.
- Loading States.
- Error States.
- Visual consistency.

Codex chịu trách nhiệm kiểm tra khả năng sử dụng và tích hợp nghiệp vụ.

# 10. OVERVIEW — TRANG TỔNG QUAN

**Owner: Antigravity Orchestrator**

Dashboard phải hiển thị:

- Tổng số tiền hiện có.
- Tiền khả dụng.
- Tiền tiết kiệm.
- Lịch trình hôm nay.
- Bài tập sắp đến hạn.
- Thời gian tập trung hôm nay.
- Tiến độ phát triển thành phố.

Quick Actions:

- Thêm giao dịch.
- Tạo lịch.
- Thêm bài tập.
- Bắt đầu Pomodoro.

Dashboard cần trực quan và tránh chứa quá nhiều thông tin.

Các dữ liệu trên Dashboard phải lấy từ cơ sở dữ liệu và trạng thái thực tế.

Không sử dụng số liệu minh họa giả trong production.

# 11. FINANCE — QUẢN LÝ CHI TIÊU

**Owner: Codex**

**UI Support: Antigravity Orchestrator**

Phân hệ tài chính chỉ có ba mục:

1. Tổng tiền.
2. Ghi chép thu chi.
3. Tiết kiệm.

Tối giản đến mức người dùng mới có thể sử dụng ngay mà không cần đọc hướng dẫn.

## 11.1. Tổng tiền

Sử dụng biểu đồ vòng tròn Donut Chart làm thành phần trung tâm.

Hiển thị tổng tài sản ở giữa vòng tròn.

Cơ cấu vòng tròn:

- Tiền khả dụng.
- Tiền tiết kiệm.

Hiển thị các chỉ số:

- Tổng thu nhập.
- Tổng chi tiêu.
- Tổng tiết kiệm.
- Tổng tài sản.
- Tiền có thể sử dụng.

Công thức:

```text
Total Balance =
Initial Balance + Total Income - Total Expense

Available Balance =
Total Balance - Total Savings

Total Balance =
Available Balance + Total Savings
```

Không tính tiền chuyển vào tiết kiệm là khoản chi tiêu.

Không cộng trùng tiền tiết kiệm vào tổng tài sản.

Tổng thu và chi là dòng tiền theo kỳ, không phải các thành phần độc lập của số dư hiện tại.

Có thể sử dụng vòng tròn thứ hai hoặc chế độ xem riêng để thể hiện tỷ lệ chi tiêu trên thu nhập.

Cho phép xem:

- Hôm nay.
- Tuần này.
- Tháng này.
- Toàn bộ thời gian.

Xử lý chính xác số dư bằng 0 hoặc âm.

## 11.2. Ghi chép thu chi

Giao diện nhập giao dịch nhanh.

Các trường:

- Thu hoặc Chi.
- Số tiền.
- Danh mục.
- Ngày.
- Ghi chú tùy chọn.

Tính năng:

- Thêm.
- Sửa.
- Xóa.
- Tìm kiếm.
- Lọc giao dịch.

Danh mục mặc định:

- Ăn uống.
- Đi lại.
- Học tập.
- Sinh hoạt.
- Mua sắm.
- Giải trí.
- Khác.

Sử dụng VND.

Lưu tiền dưới dạng số nguyên.

Tự động cập nhật Dashboard và biểu đồ sau mọi thay đổi.

## 11.3. Tiết kiệm

Cho phép tạo nhiều mục tiêu tiết kiệm.

Ví dụ:

- Mua laptop.
- Quỹ dự phòng.
- Du lịch.
- Học tập.

Mỗi mục tiêu hiển thị:

- Tên.
- Số tiền mục tiêu.
- Số tiền đã tiết kiệm.
- Phần trăm hoàn thành.
- Ngày dự kiến.

Cho phép nạp và rút tiền tiết kiệm.

Kiểm tra số dư và bảo đảm tính nhất quán.

Mọi giao dịch tài chính quan trọng phải được thực hiện bằng database transaction.

# 12. PLANNER — THỜI GIAN BIỂU

**Owner: Antigravity Orchestrator**

**Database Review: Codex**

Xây dựng hệ thống lịch tương tự Google Calendar nhưng được tối ưu cho học sinh và sinh viên.

## 12.1. Calendar

Sử dụng FullCalendar.

Các chế độ:

- Ngày.
- Tuần.
- Tháng.
- Danh sách.

Hỗ trợ:

- Tạo sự kiện.
- Kéo thả sự kiện.
- Thay đổi thời lượng.
- Sửa và xóa.
- Sự kiện lặp lại.
- Sự kiện cả ngày.
- Phân loại bằng màu.
- Nhắc nhở.
- Điều hướng đến ngày hiện tại.

Mỗi sự kiện gồm:

- Tiêu đề.
- Ngày.
- Giờ bắt đầu.
- Giờ kết thúc.
- Danh mục.
- Ghi chú.
- Địa điểm tùy chọn.
- Quy tắc lặp lại.

Không yêu cầu đồng bộ Google Calendar trong MVP.

## 12.2. Assignment Tracker

Tích hợp bảng quản lý bài tập bên cạnh lịch.

Mỗi bài tập gồm:

- Tên bài tập.
- Môn học.
- Deadline.
- Mức ưu tiên.
- Trạng thái.
- Mô tả.
- Thời gian hoàn thành dự kiến.
- Thời gian đã tập trung thực tế.

Phân loại:

- Quá hạn.
- Đến hạn hôm nay.
- Đến hạn ngày mai.
- Trong 7 ngày tới.
- Sắp tới.
- Đã hoàn thành.

Deadline tự động hiển thị trên Calendar.

Cho phép bắt đầu Pomodoro trực tiếp từ một bài tập.

Khi hoàn thành Pomodoro, thời gian tập trung phải được ghi nhận vào bài tập tương ứng.

# 13. POMODORO ENGINE

**Owner: Codex**

**UI Development: Antigravity Orchestrator**

Các chế độ:

```text
Focus       25 phút
Short Break  5 phút
Long Break  15 phút
Deep Focus  50 phút
Custom      Tùy chỉnh
```

Tính năng:

- Start.
- Pause.
- Resume.
- Stop.
- Reset.
- Auto transition.
- Session history.
- Windows notifications.
- Assignment integration.

Timer phải tính toán dựa trên thời gian thực tế và mốc kết thúc.

Không phụ thuộc hoàn toàn vào `setInterval`.

Hỗ trợ:

- Thu nhỏ cửa sổ.
- Chuyển sang module khác.
- Chạy nền.
- Khôi phục phiên sau sự cố.
- Xử lý sleep và resume của Windows.

Không cấp phần thưởng trùng lặp.

Không cấp tài nguyên dựa trên thời gian nghỉ.

Có cơ chế kiểm tra tính hợp lệ của phiên tập trung.

# 14. FOCUS CITY — GAME DEVELOPMENT

**Owner: Antigravity Orchestrator**

**Game Logic Review: Codex**

Focus City là một trò chơi xây dựng thành phố 3D dựa trên thời gian tập trung thực tế.

Người dùng học tập và làm việc để nhận tài nguyên xây dựng thành phố.

Game không được trở thành nguyên nhân gây mất tập trung.

## 14.1. Art Direction

Phong cách bắt buộc:

- Anime 3D.
- Stylized low-poly.
- Cozy Japanese city.
- Cel-shading.
- Pastel environment.
- Soft lighting.
- Detailed silhouettes.
- Isometric perspective.

Cảm giác thị giác:

- Yên bình.
- Ấm áp.
- Có sức sống.
- Nhẹ nhàng.
- Thư giãn.

Ưu tiên một thành phố có bản sắc kiến trúc Nhật Bản, kết hợp khu dân cư truyền thống và đô thị hiện đại.

Không sử dụng CSS để giả lập toàn bộ thành phố 3D.

Sử dụng Three.js và React Three Fiber để render 3D thực.

## 14.2. Game Engine Architecture

Xây dựng các hệ thống:

```text
City Engine
├── Scene Manager
├── Camera Controller
├── Grid System
├── Building System
├── Placement System
├── Resource System
├── Progression System
├── City Statistics
├── Environment System
├── Asset Manager
├── Save System
└── Render Optimization
```

Không đặt toàn bộ game logic trong React Components.

Game logic cần độc lập với hệ thống render.

## 14.3. Camera System

Sử dụng Orthographic Camera.

Hỗ trợ:

- Isometric view.
- Zoom.
- Pan.
- Rotate.
- Building selection.
- Building placement preview.
- Grid snapping.
- Collision validation.
- Full city overview.

## 14.4. Resource System

Tài nguyên trong game:

- Focus Energy.
- Kogane Coins.
- City XP.

Ví dụ:

```text
25 phút tập trung:

+25 Focus Energy
+100 Kogane Coins
+25 City XP
```

Các thông số phải có thể cấu hình.

Tiền ảo trong game hoàn toàn độc lập với tiền thật.

Không tích hợp microtransaction hoặc quảng cáo.

## 14.5. Building System

Mỗi công trình có:

- ID.
- Tên.
- Danh mục.
- Chi phí.
- Điều kiện mở khóa.
- Kích thước.
- Cấp độ.
- Model 3D.
- Chỉ số đóng góp.

Cho phép:

- Xây dựng.
- Di chuyển.
- Nâng cấp.
- Xem thông tin.
- Kiểm tra điều kiện xây dựng.

Mỗi công trình có tối đa ba cấp độ phát triển trong thiết kế ban đầu.

## 14.6. City Progression

Thiết kế thành phố theo tám Chapter liên tục.

Không xóa bỏ các công trình cũ khi chuyển Chapter.

| Chapter | Chủ đề | Công trình chính |
|---|---|---|
| 1 | The Beginning | Nhà ở, đường, cây xanh |
| 2 | Growing Village | Cửa hàng, điện, nước, quán cà phê |
| 3 | Education District | Trường học, thư viện, sân thể thao |
| 4 | Healthy City | Bệnh viện, phòng khám, cứu hỏa, cảnh sát |
| 5 | Urban Development | Chung cư, siêu thị, nhà ga, văn phòng |
| 6 | Green City | Công viên, hồ nước, năng lượng sạch |
| 7 | Cultural City | Bảo tàng, rạp phim, quảng trường |
| 8 | Kogane Metropolis | Đại học, tòa thị chính, landmark, khu đô thị |

Mỗi Chapter phải có:

- Mục tiêu.
- Điều kiện hoàn thành.
- Công trình mở khóa.
- Chi phí.
- Phần thưởng.
- Tiến độ.
- Yêu cầu chỉ số thành phố.

Các Chapter cần được thiết kế dựa trên dữ liệu cấu hình.

Không hardcode toàn bộ progression trong source code.

## 14.7. City Simulation

Các chỉ số thành phố:

- Population.
- Happiness.
- Education.
- Healthcare.
- Infrastructure.
- Environment.
- City Level.
- Total Focus Time.

Công trình phải có chức năng thực tế trong logic game.

Ví dụ:

- Trường học tăng Education.
- Bệnh viện tăng Healthcare.
- Nhà ở tăng Population Capacity.
- Công viên tăng Happiness.
- Đường tăng Infrastructure.
- Trạm điện tăng Electricity Capacity.
- Nhà máy nước tăng Water Capacity.

Không yêu cầu mô phỏng kinh tế phức tạp như Cities: Skylines.

Ưu tiên city builder nhẹ nhàng, dễ hiểu và có tiến trình dài hạn.

## 14.8. Dynamic Environment

Triển khai sau khi gameplay cốt lõi ổn định:

- Ngày và đêm.
- Hoàng hôn.
- Mây.
- Mưa nhẹ.
- Đèn đường.
- Cây đung đưa.
- Xe di chuyển.
- Cư dân đi bộ.
- Mùa trong năm.
- Âm thanh môi trường.

Cho phép người dùng tắt các hiệu ứng.

Không đánh đổi hiệu năng để có thêm hiệu ứng không cần thiết.

## 14.9. Focus Mode

Trong phiên tập trung:

- Hiển thị thành phố dưới dạng môi trường thư giãn.
- Hiển thị đồng hồ Pomodoro.
- Giảm các thành phần gây phân tâm.
- Tùy chọn khóa chức năng xây dựng.
- Phát nhạc hoặc âm thanh môi trường tùy chọn.

Sau phiên tập trung:

- Hiển thị phần thưởng.
- Cập nhật tiến độ.
- Cho phép xây dựng.
- Cho phép nâng cấp.

Không phá hủy công trình hoặc trừng phạt người dùng nếu họ bỏ dở phiên tập trung.

# 15. 3D ASSET DEVELOPMENT

**Owner: Antigravity Orchestrator**

Không dừng phát triển chỉ vì chưa có mô hình 3D.

Chia thành ba giai đoạn.

## Stage A — Procedural Assets

Sử dụng Three.js geometry để tạo:

- Nhà.
- Đường.
- Cây.
- Đèn đường.
- Cửa hàng.
- Trường học.
- Bệnh viện.
- Công viên.

Các mô hình phải thực sự render được.

Không tạo đường dẫn asset không tồn tại.

## Stage B — Stylized GLB Assets

Khi gameplay ổn định:

- Sử dụng Blender.
- Tạo hoặc chỉnh sửa mô hình.
- Xuất GLB/GLTF.
- Tối ưu polygon.
- Tối ưu texture.
- Chuẩn hóa scale.
- Chuẩn hóa pivot.

Nếu cần Blender hoặc công cụ xử lý asset, chủ động cài đặt từ nguồn chính thức.

Có thể tạo script Python chạy trong Blender để tự động hóa quá trình sinh mô hình.

## Stage C — Artistic Polish

Hoàn thiện:

- Cel-shading.
- Material palette.
- Lighting.
- Shadow.
- Ambient effects.
- Animation.
- Building variations.
- Japanese architectural details.

Nếu sử dụng tài nguyên bên ngoài, phải kiểm tra giấy phép và ghi nguồn trong `ASSET_LICENSES.md`.

Không tải hoặc sử dụng tài nguyên vi phạm bản quyền.

# 16. DATABASE ARCHITECTURE

**Owner: Codex**

Sử dụng SQLite với migrations, foreign keys và transactions.

Các nhóm bảng:

```text
Finance
├── transactions
├── transaction_categories
├── saving_goals
├── saving_movements
└── finance_settings

Planner
├── calendar_events
├── recurring_event_rules
├── assignments
├── assignment_subjects
└── reminders

Focus
├── focus_sessions
├── focus_rewards
└── game_resources

City
├── city_state
├── city_buildings
├── building_definitions
├── city_chapters
└── city_unlocks

System
├── user_settings
└── schema_migrations
```

Yêu cầu:

- Database migration có phiên bản.
- Dữ liệu tài chính chính xác.
- Không sử dụng floating-point để tính tiền.
- Không cấp phần thưởng trùng lặp.
- Không mất dữ liệu khi ứng dụng đóng bất ngờ.
- Xử lý timezone nhất quán.
- Không sử dụng localStorage làm cơ sở dữ liệu chính.
- Hỗ trợ backup và restore.

# 17. PROJECT STRUCTURE

Sử dụng cấu trúc feature-based:

```text
project-kogane/
├── AGENTS.md
├── README.md
├── ARCHITECTURE.md
├── ROADMAP.md
├── CHANGELOG.md
├── ASSET_LICENSES.md
│
├── docs/
│   ├── development/
│   ├── decisions/
│   ├── reports/
│   └── agent-tasks/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── design-system/
│   ├── features/
│   │   ├── overview/
│   │   ├── finance/
│   │   ├── planner/
│   │   ├── pomodoro/
│   │   ├── city/
│   │   └── settings/
│   ├── services/
│   ├── stores/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── assets/
│
├── src-tauri/
│   ├── src/
│   ├── migrations/
│   └── capabilities/
│
├── scripts/
├── tests/
└── package.json
```

Có thể điều chỉnh cấu trúc nếu có lý do kỹ thuật rõ ràng.

# 18. PERFORMANCE OPTIMIZATION

**Owner: Codex + Antigravity Orchestrator**

Ứng dụng phải hoạt động tốt trên laptop Windows phổ thông, bao gồm GPU tích hợp.

Đối với 3D:

- Low-poly models.
- InstancedMesh.
- Frustum culling.
- Lazy loading.
- Asset caching.
- Draw call optimization.
- Texture optimization.
- Shadow optimization.
- Object pooling khi cần.
- GPU resource disposal.
- Adaptive resolution.
- On-demand rendering khi phù hợp.

Khi người dùng rời Focus City:

- Dừng animation không cần thiết.
- Giảm hoặc tạm ngừng render 3D.
- Không sử dụng GPU liên tục khi không cần.

Graphics Settings:

```text
Low
Medium
High
```

FPS Options:

```text
30 FPS
60 FPS
```

Không tuyên bố đạt mục tiêu hiệu năng nếu chưa profiling.

# 19. DEVELOPMENT ROADMAP

## Phase 0 — Environment & Planning

Codex:

- Kiểm tra môi trường.
- Cài đặt dependency còn thiếu.
- Kiểm tra Antigravity CLI.
- Xác minh Orchestrator.
- Khởi tạo Git.
- Thiết kế kiến trúc.
- Thiết kế database.
- Xây dựng task backlog.

Antigravity Orchestrator:

- Phản biện kiến trúc.
- Đề xuất UI/UX.
- Phân tích giải pháp game 3D.
- Xác định rủi ro về đồ họa.

## Phase 1 — Foundation

Codex:

- Tauri.
- Rust.
- SQLite.
- Database migrations.
- Core services.

Antigravity Orchestrator:

- React.
- Design System.
- Navigation.
- Theme.
- Main layout.

## Phase 2 — Parallel Core Development

Codex:

- Finance Engine.
- Transaction Management.
- Savings Engine.
- Pomodoro Engine.

Antigravity Orchestrator:

- Finance UI.
- Calendar.
- Assignment Tracker.
- Dashboard.
- City Scene Prototype.

Phát triển song song trong phạm vi tệp đã phân công.

## Phase 3 — Focus City MVP

Codex:

- Session validation.
- Reward Engine.
- Resource persistence.
- Save System.

Antigravity Orchestrator:

- 3D Scene.
- Camera.
- Grid.
- Building placement.
- Procedural assets.
- Chapter 1.

## Phase 4 — City Expansion

Antigravity Orchestrator:

- Chapters 2–8.
- Building upgrades.
- City simulation.
- Asset pipeline.
- Environment.
- Artistic polish.

Codex:

- Game logic review.
- Database integrity.
- Progression validation.
- Reward balance.
- Integration tests.

## Phase 5 — Integration

Cả hai:

- Kết nối Finance, Planner và Focus City.
- Hoàn thiện Dashboard.
- Sửa lỗi.
- Kiểm thử chéo.
- Tối ưu UX.

## Phase 6 — Quality Assurance

Codex:

- Unit tests.
- Integration tests.
- Data integrity tests.
- Security review.
- Build verification.

Antigravity Orchestrator:

- UI review.
- Visual regression.
- Gameplay testing.
- 3D performance review.
- Accessibility review.

## Phase 7 — Release

Codex:

- Production build.
- Windows installer.
- Documentation.
- Release checklist.
- Backup and restore verification.

Antigravity Orchestrator:

- Final visual review.
- Final gameplay review.
- Independent acceptance review.

# 20. SELF-HEALING DEVELOPMENT LOOP

Mọi nhiệm vụ phải tuân theo quy trình:

```text
ANALYZE
   ↓
PLAN
   ↓
DELEGATE
   ↓
IMPLEMENT
   ↓
BUILD
   ↓
TEST
   ↓
CROSS-REVIEW
   ↓
IDENTIFY DEFECTS
   ↓
FIX
   ↓
RETEST
   ↓
ACCEPT
   ↓
COMMIT
```

Nếu gặp lỗi:

- Không che giấu lỗi.
- Không bỏ qua test để build thành công.
- Không sửa lỗi bằng cách vô hiệu hóa tính năng.
- Không sử dụng mock để thay thế implementation bắt buộc.
- Không loại bỏ type safety để tránh lỗi TypeScript.
- Không lặp lại vô hạn cùng một phương án thất bại.

Sau nhiều lần thất bại, yêu cầu agent còn lại phân tích độc lập nguyên nhân.

Nếu cần thay đổi kiến trúc, ghi lại quyết định kỹ thuật và tác động.

# 21. PROJECT MEMORY & AGENT COMMUNICATION

Duy trì tài liệu dùng chung để các agent không mất ngữ cảnh.

```text
docs/
├── development/
│   ├── PROJECT_STATE.md
│   ├── TASK_BOARD.md
│   ├── CURRENT_PHASE.md
│   └── KNOWN_ISSUES.md
├── decisions/
│   └── ADR-*.md
├── reports/
│   ├── CODEX_REPORT.md
│   ├── ANTIGRAVITY_REPORT.md
│   ├── TEST_REPORT.md
│   └── PERFORMANCE_REPORT.md
└── agent-tasks/
    └── TASK-*.md
```

Mỗi agent phải đọc tài liệu liên quan trước khi thực hiện nhiệm vụ.

Sau mỗi nhiệm vụ, cập nhật:

- Công việc đã hoàn thành.
- Các tệp đã thay đổi.
- Dependency mới.
- Kết quả kiểm thử.
- Vấn đề chưa giải quyết.
- Rủi ro.
- Nhiệm vụ tiếp theo.

Không dựa hoàn toàn vào lịch sử hội thoại của AI để duy trì ngữ cảnh dự án.

# 22. WORKING RULES

Các quy tắc bắt buộc cho Codex và Antigravity:

1. Hiểu yêu cầu trước khi viết code.
2. Phân tích kiến trúc và tác động của thay đổi.
3. Ưu tiên giải quyết nguyên nhân gốc.
4. Chủ động tìm và cài đặt dependency cần thiết.
5. Kiểm tra tài liệu chính thức khi không chắc chắn.
6. Không hỏi người dùng những quyết định kỹ thuật thông thường có thể tự giải quyết.
7. Không tự ý mở rộng phạm vi ngoài mục tiêu dự án.
8. Không tạo chức năng giả.
9. Không đưa ra báo cáo hoàn thành khi chưa kiểm chứng.
10. Không bỏ qua các trường hợp biên.
11. Không để technical debt tăng không kiểm soát.
12. Không cài thư viện chỉ để giải quyết vấn đề nhỏ có thể xử lý đơn giản hơn.
13. Ưu tiên giải pháp dễ bảo trì.
14. Thường xuyên kiểm thử chéo.
15. Không phá vỡ các module đang ổn định.
16. Bảo vệ dữ liệu người dùng.
17. Không ghi secret, API key hoặc credential vào repository.
18. Không vượt qua sandbox, giới hạn quyền hoặc cơ chế xác nhận.
19. Chủ động xử lý những trở ngại kỹ thuật có thể giải quyết.
20. Luôn sử dụng Antigravity Orchestrator khi giao nhiệm vụ cho AGY.

# 23. ACCEPTANCE CRITERIA

MVP chỉ được coi là hoàn thành khi:

- Ứng dụng khởi chạy thực tế trên Windows.
- Database hoạt động.
- Dữ liệu được lưu bền vững.
- Finance thực hiện đầy đủ thu, chi và tiết kiệm.
- Tổng tài sản được tính chính xác.
- Biểu đồ vòng tròn phản ánh dữ liệu thật.
- Calendar tạo, sửa và xóa được sự kiện.
- Assignment Tracker hoạt động.
- Deadline xuất hiện trên Calendar.
- Pomodoro có thể liên kết với bài tập.
- Timer chính xác khi thu nhỏ ứng dụng.
- Phần thưởng không bị cấp trùng.
- Thành phố 3D có thể tương tác.
- Người dùng có thể xây dựng công trình.
- Chapter 1 có thể hoàn thành bằng gameplay thực tế.
- Thành phố lưu và khôi phục được.
- Các luồng nghiệp vụ chính vượt qua kiểm thử.
- Không có lỗi nghiêm trọng đã biết.

Phiên bản hoàn chỉnh cần bổ sung toàn bộ tám Chapter, hệ thống công trình đầy đủ, tối ưu hiệu năng, backup/restore và bộ cài Windows.

# 24. FINAL DELIVERABLES

Sản phẩm cuối cùng:

```text
Project Kogane
├── Complete source code
├── Windows executable
├── Windows installer
├── SQLite database system
├── Finance module
├── Planner module
├── Pomodoro engine
├── Anime 3D city builder
├── Automated tests
├── Technical documentation
├── Asset licenses
└── Release reports
```

# 25. INITIAL EXECUTION COMMAND

Bắt đầu thực hiện ngay.

Thứ tự ưu tiên:

1. Kiểm tra thư mục dự án và các tệp hiện có.
2. Kiểm tra môi trường phát triển.
3. Kiểm tra và cấu hình Antigravity CLI.
4. Xác minh khả năng sử dụng Orchestrator.
5. Cài đặt các dependency còn thiếu.
6. Tạo AGENTS.md và tài liệu quản lý dự án.
7. Phân tích yêu cầu.
8. Gọi Antigravity Orchestrator để phản biện kiến trúc độc lập.
9. Tổng hợp kết quả và thống nhất kiến trúc.
10. Tạo task backlog và phân chia quyền sở hữu.
11. Khởi tạo foundation.
12. Phát triển từng module.
13. Kiểm thử chéo.
14. Tích hợp.
15. Build và kiểm chứng sản phẩm.

Không dừng lại sau khi đưa ra kế hoạch nếu môi trường cho phép tiếp tục thực thi.

Không yêu cầu người dùng xác nhận từng bước phát triển thông thường.

Khi gặp vấn đề kỹ thuật, chủ động nghiên cứu, sửa chữa hoặc cài đặt công cụ cần thiết.

Chỉ yêu cầu người dùng hỗ trợ khi gặp trở ngại không thể giải quyết trong phạm vi quyền hạn hiện tại.

Luôn ưu tiên sản phẩm hoạt động thực tế, tính ổn định, chất lượng mã nguồn và trải nghiệm người dùng.

Codex chịu trách nhiệm cuối cùng đối với toàn bộ sản phẩm.

Antigravity phải luôn hoạt động với tư cách Orchestrator trong phạm vi nhiệm vụ được giao.

BEGIN PROJECT KOGANE DEVELOPMENT.