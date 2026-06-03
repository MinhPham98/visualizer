# Hướng Dẫn Sử Dụng & Thông Tin Dự Án (MATH INTEGRATION VISUALIZER)

Chào mừng bạn đến với ứng dụng **Trực quan hóa Miền Tích phân Đa biến 3D (Multivariable Integration Visualizer)**! Dưới đây là thông tin chi tiết và hướng dẫn sử dụng các chức năng mới tích hợp:

---

## 🌟 Chức năng nổi bật

### 1. Phân Tích Bất Phương Trình Thông Minh
- Tự động nhận diện phương trình nhập vào:
  - Dạng Shorthand tiện dụng: Bạn có thể gõ trực tiếp `x2 + y2 <= 2` mà không cần dùng ký tự mũ. Hệ thống sẽ tự dịch sang `x^2 + y^2 <= 2`.
  - Hỗ trợ các miền chuẩn: Khối cầu, Khối trụ, Hình nón (Cone), Paraboloid, và các vùng tự định nghĩa.
  - Phân tích và tự động ánh xạ sang hệ tọa độ tối ưu (Cực, Trụ, Cầu, Dirichlet) cùng các tham số tương ứng.

### 2. Bàn Phím Ảo Toán Học (Virtual Math Keyboard)
Ngay dưới ô nhập liệu có tích hợp bàn phím ảo giúp bạn thao tác nhanh trên cả máy tính lẫn điện thoại di động:
- **Ký hiệu & Phép tính nâng cao (Hàng 1)**: `∫` (Tích phân), `x²`, `y²`, `z²`, `√` (Căn bậc hai), `^` (Mũ), `log` (Logarit), `π`, `≤`, `≥`.
- **Toán tử & Biến số (Hàng 2)**: Các dấu cơ bản `+`, `-`, `×`, `÷`, đóng mở ngoặc `(`, `)` và phím chèn nhanh các biến hay dùng `x`, `y`, `z`.
- **Bàn phím số (Hàng 3)**: Các số từ `0` đến `9`.

### 3. Biểu Thức Mẫu Chọn Nhanh (Templates Selection)
- Bổ sung thanh chọn nhanh các dạng miền thường gặp: *Hình Cầu*, *Hình Trụ*, *Hình Nón*, *Paraboloid*, *Cầu lệch tâm*.
- Click chọn sẽ nạp ngay biểu thức và tự động bôi đen ô nhập liệu giúp bạn dễ dàng chỉnh sửa lại bán kính hoặc tâm dịch theo nhu cầu.

### 4. Hiển Thị Công Thức Xem Trước & Kết Quả Chuẩn LaTeX
- **Xem trước LaTeX trực tiếp**: Hiển thị công thức toán dạng LaTeX động khi bạn đang nhập liệu.
- **Hệ thức Jacobi lệch tâm**: Tự động cập nhật công thức Jacobi thực tế dựa trên độ lệch tâm $a, b, c$ mà bạn cấu hình.
- **Tích phân chuyển đổi**: Hiển thị chuẩn dòng tích phân đa lớp trên một hàng ngang đẹp mắt như các tài liệu khoa học và giáo trình đại học.

---

## 🚀 Hướng dẫn chạy dự án cục bộ

Dự án sử dụng **React**, **Vite** và **Three.js** (`three`, `@react-three/fiber`, `@react-three/drei`).

1. **Cài đặt các gói thư viện phụ thuộc**:
   ```bash
   npm install
   ```
2. **Khởi động server phát triển cục bộ**:
   ```bash
   npm run dev
   ```
   Ứng dụng sẽ được mở tại: `http://localhost:5173/`

3. **Tạo bản build sản phẩm**:
   ```bash
   npm run build
   ```

Chúc bạn có những trải nghiệm trực quan hóa miền tích phân thật thú vị và trực quan!
