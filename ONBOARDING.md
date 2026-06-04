# Hướng Dẫn Phát Triển Dự Án (Onboarding & Training)

Tài liệu này dùng để **đào tạo nhân viên mới (Onboarding)** và làm kim chỉ nam kiểm thử/phát triển cho các module (Vật Lý, Toán Học) thuộc dự án **Visualizer (Minh Pham Digital)**.

## 1. Tổng Quan Kiến Trúc (Architecture Overview)

Dự án là một hệ thống Frontend dựa trên nền tảng **React (Vite)** kết hợp với Canvas API và Three.js (WebGL).
Yêu cầu kết quả của mọi trang mô phỏng là phải mang đến cảm giác mượt mà (60 FPS), tính toán vật lý/toán học thời gian thực (real-time) và một giao diện cao cấp (Premium UI/UX).

### Cấu trúc Thư mục chuẩn
```
D:\MATH\
 ├── src/
 │   ├── App.jsx                   # Component mô phỏng Toán học (Ví dụ: Tích phân)
 │   ├── PendulumVisualizer.jsx    # Component mô phỏng Vật lý (Con lắc đơn RK4)
 │   ├── index.css                 # Chứa tất cả Token màu sắc và Layout Flexbox
 │   └── main.jsx                  # Điểm vào hệ thống
 ├── QUY_TAC_THIET_KE.md           # Chứa các quy định bắt buộc về UI/UX
 └── package.json                  # Cấu trúc Dependencies (KaTeX, Lucide, React)
```

## 2. Tiêu Chuẩn & Yêu Cầu Kết Quả (Expected Results)

Nhân sự phát triển cần đáp ứng các tiêu chuẩn sau khi release một màn hình mô phỏng:

1. **Hiệu năng vật lý/toán học**:
   - Sử dụng các thuật toán tích phân số học độ chính xác cao (như **Runge-Kutta 4** đối với động lực học góc lớn) thay vì công thức xấp xỉ đơn giản.
   - Quản lý vòng lặp vẽ đồ họa bằng `requestAnimationFrame`. Không dùng `setInterval`.
2. **Giao diện Glassmorphism**:
   - Toàn bộ Sidebar, Modal, và Card phải tuân theo phong cách kính mờ (`background: rgba`, `backdrop-filter: blur`, viền mảnh).
3. **Phản hồi người dùng (Interactivity)**:
   - Các đại lượng có thể thay đổi phải hỗ trợ **Slider** HOẶC **Kéo thả trực tiếp (Drag & Drop)** trên Canvas.
   - Bắt buộc có các hệ thống **Phím tắt toàn cục (Shortcuts)** và **Badges** trạng thái để nâng cao UX.
4. **Không gian hiển thị**:
   - Ưu tiên tối đa không gian cho Canvas (Viewport). Đồ thị sóng, phương trình nếu không quan trọng thì gom vào Sidebar (Section Card) có thể thu gọn.

## 3. Hướng Dẫn Kiểm Thử Tính Năng (Testing Guidelines)

Trước khi bàn giao module, nhân viên/Lập trình viên cần điền qua bộ checklist sau (Test Cases):

### A. Kiểm thử Giao diện (UI Testing)
- [ ] Mở ứng dụng, nhấn nút **Đổi Theme (Sáng/Tối)** ở Header. Quan sát toàn bộ thẻ Card, Canvas nền, và màu sắc Vector xem có độ tương phản đúng chuẩn chưa.
- [ ] Bấm nút **Ẩn/Hiện Sidebar**. Sidebar phải trượt ra/vào mượt mà. Nút Hamburger phải hiện ra ở góc Canvas khi Sidebar biến mất.
- [ ] Nhấn nút con Mắt ở các thẻ Card và Legend. Nội dung bên trong phải được ẩn/mở mà không làm vỡ Layout.

### B. Kiểm thử Tương tác (Interaction Testing)
- [ ] **Kéo thả Canvas**: Nhấn chuột vào vật thể (VD: Quả nặng con lắc), giữ và kéo thay đổi vị trí. Góc thả và thông số trên Sidebar phải cập nhật liên tục (Real-time).
- [ ] **Phím tắt**: Vào Modal cài đặt phím tắt (icon Keyboard). Cấu hình lại phím (VD: đổi phím Space thành P). Tắt Modal, bấm P xem hệ thống có nhận diện tính năng Pause/Play hay không. Reset phím tắt về mặc định.
- [ ] **Modals**: Bấm mở tính năng *Sổ tay Công thức (Handbook)*. Đảm bảo z-index cao nhất màn hình, màn hình sau lưng tối đi (`modal-backdrop`). Công thức toán học (KaTeX) render đúng không bị lỗi font chữ.

### C. Kiểm thử Tính toán logic (Logic/Physics Testing)
- [ ] **Độ chính xác**: Test với các giá trị biên (Min/Max). Ví dụ thả con lắc ở góc $90^\circ$, hệ thống RK4 không được văng hay tạo quỹ đạo sai.
- [ ] **Bảo toàn năng lượng**: Động năng và Thế năng phải biến thiên liên tục, Cơ năng E toàn phần phải không đổi (hoặc giảm nhẹ đúng tỷ lệ nếu có Ma sát/Damping).
- [ ] **Badges**: Thử điều chỉnh qua lại giữa trạng thái ổn định và biên hạn. Các Badge (VD: "Góc Nhỏ" -> "Góc Lớn") phải đổi màu sắc Success/Warning đúng theo `QUY_TAC_THIET_KE.md`.

## 4. Quy Trình Làm Việc (Workflow)

1. Phân tích tài liệu HTML/Toán học nguyên thủy (Proof of Concept).
2. Viết **Implementation Plan** để map tính năng nguyên thủy vào hệ thống React theo `QUY_TAC_THIET_KE.md`.
3. Code tính năng (Integrator, React Hooks, Canvas render).
4. Thực hiện đối chiếu với mục *3. Hướng Dẫn Kiểm Thử*.
5. Bàn giao và update Log hệ thống.
