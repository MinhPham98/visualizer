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
  - Mỗi nhóm tham số (Sliders, Công thức, Lịch sử) đặt trong một `.card.glass-card`.
  - Có tiêu đề rõ ràng kèm icon chỉ dẫn.
  - Sử dụng nút con mắt (`Eye` / `EyeOff`) ở góc phải tiêu đề để thu gọn/mở rộng riêng từng Section.

### B. Khu Vực Trực Quan Hóa (Canvas / Viewport - Ở Giữa)
* Đảm bảo co giãn linh hoạt (`min-width: 0`, `flex-grow: 1`) không bị tràn chiều rộng màn hình.
* Có 4 góc Overlay tương tác nổi trên Canvas (`position: absolute`, `z-index: 90` trở lên):
  1. **Góc Trên Bên Trái (Top-Left)**:
     - Khu vực so sánh, đối chiếu công thức hoặc so sánh trạng thái (ví dụ: Bảng so sánh chu kỳ góc nhỏ/góc lớn của con lắc, so sánh các hệ tọa độ).
  2. **Góc Trên Bên Phải (Top-Right)**:
     - Chú thích màu sắc (Legend) biểu diễn các trục, các chỉ số quét, vector lực. Mặc định nên ẩn/thu gọn khi vào trang.
     - Phía ngoài cùng bên phải tiêu đề có nút Con Mắt ẩn/hiện và nút Sliders để mở Modal tùy chỉnh màu sắc.
  3. **Góc Dưới Bên Trái (Bottom-Left)**:
     - Chứa cụm phím tắt điều khiển Viewport trực tiếp dạng cột đứng hoặc khối hộp nằm ngang:
       - **Khóa/Mở khóa góc nhìn** (icon `Lock` / `Unlock`) - cố định camera.
       - **Bắt đầu/Tạm dừng** (icon `Play` / `Pause`) - kiểm soát thời gian chạy mô phỏng.
       - **Đặt lại mặc định** (icon `RotateCw`) - đưa các thanh trượt và camera về ban đầu.
       - **Phóng to/Thu nhỏ** (icon `ZoomIn` / `ZoomOut`) - thay đổi tỉ lệ hiển thị (Canvas Scale hoặc Camera Zoom) kèm chỉ báo phần trăm `%`.
  4. **Góc Dưới Bên Phải (Bottom-Right)**:
     - Bảng tùy chỉnh nâng cao dành riêng cho dự án hiện tại (Ví dụ: Bật/tắt đường gióng điểm $P(x,y,z)$, bật/tắt lưới tọa độ phụ trợ, bộ chọn chế độ hiển thị vật thể Khối đặc / Khung dây / Dạng hạt).

---

## 3. Quy Tắc Giao Diện Sáng/Tối (Theme & Style CSS)

* **Thiết lập biến CSS toàn cục** (CSS Custom Properties): Định nghĩa các token màu sắc đồng bộ tại `index.css` hoặc `App.css`:
  - Trạng thái Dark Mode: Nền tối sâu thẳm kết hợp kính mờ glassmorphism viền neon mảnh (`border: 1px solid rgba(255,255,255,0.08)`).
  - Trạng thái Light Mode: Tông màu sáng ấm (SaaS-like), bóng đổ mềm mịn, chữ sẫm độ tương phản cao.
* **Nguyên tắc phối màu**:
  - Không sử dụng màu sắc chói thô.
  - Sử dụng các mã màu cao cấp đã được chọn lọc:
    - Toán học (Math): Màu xanh Cyan tươi trẻ (`#06b6d4`).
    - Vật lý học (Physics): Màu tím tinh tế (`#a855f7`).
    - Các chỉ số lỗi/cảnh báo: Dùng màu nhấp nháy phát xung mượt mà (Gentle Pulse) thay vì nhấp nháy giật cục.

---

## 4. Cấu Trúc Pop-up Modal

Khi cần hiển thị Modal (Tùy chọn màu sắc, Lưu cấu hình, v.v.):
* Không dùng `alert()` hay `prompt()` mặc định của trình duyệt.
* Sử dụng lớp `.modal-backdrop` tối mờ bao phủ toàn màn hình (`z-index: 999999999` để đè lên các nhãn 3D).
* Hộp thoại `.modal-container.glass-card` đặt ở tâm màn hình gồm 3 phần:
  - **Header**: Tiêu đề có icon minh họa bên trái và nút đóng `X` bên phải.
  - **Body**: Nội dung sắp xếp dạng cột, ô chọn màu, hoặc form nhập liệu bo tròn góc (`borderRadius: '6px'`).
  - **Footer**: Chứa các nút hành động (Hủy bỏ - `btn-secondary` bên trái, Đồng ý/Lưu - `btn-primary` bên phải).

---

## 5. Quy Tắc Ký Hiệu & Nhãn (Math & Icons)

* **Nhãn công thức Toán/Lý**: Bắt buộc sử dụng công cụ kết xuất **LaTeX** (thông qua thư viện KaTeX) để hiển thị công thức chuẩn khoa học.
* **Chú thích Icon**: Tất cả các nút bấm tương tác không có văn bản đi kèm bắt buộc phải cấu hình thuộc tính `title` để hiển thị tooltip hướng dẫn chi tiết khi người dùng di chuột qua (Tooltip).
