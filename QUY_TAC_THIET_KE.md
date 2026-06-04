# Quy Tắc Thiết Kế Chung Cho Các Trang Trực Quan Hóa (Visualizer Design Guidelines)

Tài liệu này định nghĩa cấu trúc giao diện (Layout), kiểu dáng (Styling), chủ đề (Theme) và bộ quy tắc tương tác chung cho tất cả các trang trực quan hóa công thức Toán - Lý thuộc dự án **Minh Pham Digital**.

---

## 1. Cấu Trúc Bố Cục Giao Diện (Layout Template)

Tất cả các trang mô phỏng trực quan đều áp dụng cấu trúc Flexbox toàn màn hình (`100vw` x `100vh`) và chia thành 2 khu vực chính:

```
+-----------------------------------------------------------------------------------+
|  [Menu Expand Button]                                                             |
|  +-------------------+  +----------------------------------+  +----------------+  |
|  | SIDEBAR (LEFT)    |  | Top-Left Overlay                 |  | Top-Right      |  |
|  | - Header & Back   |  | (So sánh, đối chiếu công thức)   |  | (Chú thích/    |  |
|  | - Theme Toggle    |  +----------------------------------+  |  Legend)       |  |
|  | - Collapse Button |                                        +----------------+  |
|  |                   |                                                            |
|  | - Section 1       |                 CANVAS / VIEWPORT                          |
|  |   (Collapsible)   |                 (Không gian mô phỏng)                      |
|  |                   |                                                            |
|  | - Section 2       |  +----------------------------------+  +----------------+  |
|  |   (Collapsible)   |  | Bottom-Left Controls             |  | Bottom-Right   |  |
|  |                   |  | (Khóa xoay, Chạy/Dừng, Zoom)     |  | (Tùy chỉnh riêng|  |
|  +-------------------+  +----------------------------------+  |  của dự án)    |  |
|                                                               +----------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Chi Tiết Các Khu Vực Tương Tác

### A. Bảng Điều Khiển Sidebar (Bên Trái)
* **Kích thước**: Chiều rộng cố định `460px` khi mở rộng, trượt ẩn mượt mà (`transition: width 0.3s ease-in-out`).
* **Header**:
  - Nút quay lại trang chủ (Icon `ArrowLeft` hoặc `ChevronLeft`) chuyển hướng về `/`.
  - Tiêu đề dự án h1 và mô tả phụ.
  - Công tắc chuyển đổi giao diện Sáng/Tối (`theme` & `toggleTheme`).
  - Nút thu gọn toàn bộ Sidebar (`ChevronLeft`) để tối đa hóa không gian Viewport.
* **Nút Expand**: Khi Sidebar ẩn, nút Menu (icon Hamburger `Menu`) xuất hiện ở góc trên bên trái của Canvas để mở lại Sidebar.
* **Các Section cấu hình**:
  - Mỗi nhóm tham số (Sliders, Công thức, Lịch sử) đặt trong một `.card.glass-card`. Có thể đóng gói các **Biểu đồ (Canvas nhỏ)** vào bên trong Card để tiết kiệm không gian Viewport.
  - Có tiêu đề rõ ràng kèm icon chỉ dẫn.
  - Sử dụng nút con mắt (`Eye` / `EyeOff`) ở góc phải tiêu đề để thu gọn/mở rộng riêng từng Section.

### B. Khu Vực Trực Quan Hóa (Canvas / Viewport - Ở Giữa)
* Đảm bảo co giãn linh hoạt (`min-width: 0`, `flex-grow: 1`) không bị tràn chiều rộng màn hình.
* Có 4 góc Overlay tương tác nổi trên Canvas (`position: absolute`, `z-index: 90` trở lên):
  1. **Góc Trên Bên Trái (Top-Left)**: Khu vực so sánh, đối chiếu công thức hoặc so sánh trạng thái.
  2. **Góc Trên Bên Phải (Top-Right)**: Chú thích màu sắc (Legend) biểu diễn vector, hệ toạ độ.
  3. **Góc Dưới Bên Trái (Bottom-Left)**:
     - Chứa cụm phím tắt điều khiển Viewport trực tiếp (Khóa xoay, Chạy/Dừng, Zoom, Modal Bàn Phím).
  4. **Góc Dưới Bên Phải (Bottom-Right)**: Bảng tùy chỉnh hiển thị nâng cao (Vector, lưới toạ độ, Preset).

---

## 3. Quy Tắc Giao Diện Sáng/Tối (Theme & Style CSS)

* **Thiết lập biến CSS toàn cục**: Định nghĩa các token màu sắc đồng bộ tại `index.css`:
  - Trạng thái Dark Mode: Nền tối kết hợp kính mờ glassmorphism viền neon mảnh (`border: 1px solid rgba(255,255,255,0.08)`).
  - Trạng thái Light Mode: Tông màu sáng ấm, bóng đổ mềm mịn.
* **Nguyên tắc phối màu**:
  - Toán học (Math): Màu xanh Cyan tươi trẻ (`#06b6d4`).
  - Vật lý học (Physics): Màu tím tinh tế (`#a855f7`).
  - Không sử dụng màu sắc chói thô, ưu tiên mã màu cao cấp có background trong suốt (VD: `rgba(168, 85, 247, 0.15)`).

---

## 4. Cấu Trúc Pop-up Modal

Khi cần hiển thị Modal (Tùy chọn phím tắt, cấu hình giới hạn thanh trượt):
* Sử dụng lớp `.modal-backdrop` tối mờ bao phủ toàn màn hình (`z-index: 999999999`).
* Hộp thoại `.modal-container.glass-card` đặt ở tâm màn hình gồm:
  - **Header**: Tiêu đề có icon minh họa bên trái và nút đóng `X` bên phải.
  - **Body**: Nội dung cuộn dạng cột, có giải thích ngắn phía trên (`fontSize: 11px`).
  - **Footer**: Chứa các nút hành động (Khôi phục mặc định, Hủy, Lưu).

---

## 5. Quy Tắc Ký Hiệu (Math & Icons)

* **Nhãn công thức**: Bắt buộc sử dụng công cụ kết xuất **LaTeX** (thông qua thư viện KaTeX) để hiển thị công thức chuẩn khoa học.
* **Chú thích Icon**: Tất cả các nút bấm tương tác không có văn bản đi kèm bắt buộc phải cấu hình thuộc tính `title` để hiển thị tooltip.

---

## 6. Quy Tắc Phím Tắt & Tương Tác Bàn Phím (Shortcuts)

Để tăng hiệu suất tương tác, các trang mô phỏng cần hỗ trợ các phím tắt hệ thống thường dùng:
* **Modal Tuỳ Chỉnh**: Luôn có một Modal quản lý phím tắt (Mở bằng nút icon Keyboard ở Bottom-Left) cho phép người dùng thay đổi phím tuỳ ý. Lưu cấu hình vào `localStorage`.
* **Phím tắt mặc định dùng chung**:
  - `Space`: Dừng/Chạy mô phỏng.
  - `R`: Đặt lại trạng thái (Reset).
  - `+` / `-`: Thu/Phóng (Zoom).
  - `B`: Đóng/Mở thanh Sidebar bên trái.
  - Các số `1`, `2`, `3`...: Đóng mở các thẻ Card tham số bên trong Sidebar.
* **Nguyên tắc kỹ thuật**: Lắng nghe sự kiện `keydown` trên `window`. Bỏ qua sự kiện nếu người dùng đang focus vào ô nhập liệu (`input`, `textarea`) hoặc khi Modal đang mở.

---

## 7. Quy Tắc Dán Nhãn Trạng Thái (Badges & Tags)

Hệ thống nhãn dán (Badges) được sử dụng để làm nổi bật trạng thái của các đại lượng trên giao diện:
* **Vị trí**: Đặt cạnh tiêu đề của Card hoặc bên trong các giá trị kết quả tính toán.
* **Quy chuẩn màu sắc**:
  - **Góc Nhỏ / An toàn**: Sử dụng màu Xanh lá (`#4ade80`), nền nhạt `rgba(34, 197, 94, 0.15)`.
  - **Góc Lớn / Cảnh báo**: Sử dụng màu Vàng (`#fbbf24`) hoặc Cam.
  - **Định danh / Tùy chỉnh**: Sử dụng màu Tím, Cyan, hoặc Đỏ theo chủ đề.
* **Kiểu dáng**: Chữ in hoa (uppercase), font size nhỏ (`9px`-`10px`), font-weight `bold`, bo góc `4px` hoặc `6px`, có viền `border` đồng màu nhưng độ mờ 50%.
