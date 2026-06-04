# BỘ QUY TẮC CHUẨN MÃ NGUỒN DỰ ÁN (CODING CONVENTIONS & CLEAN CODE)

Tài liệu này quy định các tiêu chuẩn bắt buộc về đặt tên, cấu trúc và tổ chức mã nguồn nhằm đảm bảo tính đồng bộ, dễ đọc và dễ bảo trì cho toàn bộ dự án.

---

## 1. QUY ƯỚC ĐẶT TÊN (NAMING CONVENTIONS)

### 1.1. Biến và Thuộc tính (Variables & Properties)
* **Định dạng:** Sử dụng `camelCase` (ví dụ trong JavaScript/React) hoặc `snake_case` tùy thuộc ngôn ngữ.
* **Loại từ:** Sử dụng **Danh từ** hoặc **Cụm danh từ**.
* **Yêu cầu:** Tên phải có ý nghĩa rõ ràng. Không đặt tên một ký tự (`a`, `b`) hoặc chung chung (`data`, `temp`).
* **Biến Boolean:** Luôn bắt đầu bằng các tiền tố `is`, `has`, `should`, `can`.
  * *Ví dụ:* `isUserActive`, `hasPermission`, `shouldRender`.

### 1.2. Hàm và Phương thức (Functions & Methods)
* **Định dạng:** Sử dụng `camelCase` hoặc `snake_case`.
* **Loại từ:** Phải bắt đầu bằng một **Động từ** hành động.
* **Cấu trúc:** `động_từ + danh_từ`.
  * *Ví dụ:* `getUserData()`, `calculateTotalPrice()`, `sendNotification()`.

### 1.3. Lớp và Interface (Classes & Interfaces)
* **Định dạng:** Luôn sử dụng `PascalCase`.
* **Loại từ:** Sử dụng **Danh từ** hoặc **Cụm danh từ**.
  * *Ví dụ:* `OrderService`, `ProductController`.
* **Interface (nếu có):** Bắt đầu bằng chữ `I` hoặc kết thúc bằng đuôi `able`.
  * *Ví dụ:* `IUserRepository`, `Renderable`.

### 1.4. Hằng số (Constants)
* **Định dạng:** Luôn sử dụng `UPPER_CASE_SNAKE_CASE`.
  * *Ví dụ:* `MAX_RETRY_ATTEMPTS`, `BASE_API_URL`.

---

## 2. CẤU TRÚC VÀ ĐỊNH DẠNG CODE (CODE FORMATTING)

### 2.1. Quy chuẩn định dạng
* **Thụt lề (Indent):** Sử dụng đồng nhất `Space` (2 spaces cho dự án React/Vite hiện tại). Tuyệt đối không trộn lẫn Tab và Space.
* **Độ dài dòng:** Giới hạn tối đa **100 - 120 ký tự** trên một dòng. Chủ động xuống dòng khi vượt quá giới hạn.
* **Khối lệnh (Braces):** Bắt buộc sử dụng dấu ngoặc nhọn `{}` cho mọi câu lệnh điều kiện (`if`, `else`) và vòng lặp (`for`, `while`), kể cả khi chỉ có một dòng lệnh.

### 2.2. Thiết kế hàm (Function Design)
* **Đơn nhiệm (Single Responsibility):** Một hàm chỉ xử lý duy nhất một nhiệm vụ cụ thể.
* **Số lượng tham số:** Tối đa **3 tham số** truyền vào. Nếu nhiều hơn, phải gom lại thành một Object hoặc Struct.
* **Độ dài hàm:** Hạn chế vượt quá **30 dòng** code xử lý logic để đảm bảo tính dễ đọc.

---

## 3. TỔ CHỨC THƯ MỤC DỰ ÁN (PROJECT STRUCTURE)

* **Tên file và thư mục:** Sử dụng `kebab-case` (chữ thường, phân cách bằng dấu gạch ngang).
  * *Ví dụ:* `user-profile.js`, `auth-helper.ts`.

---

## 4. NGUYÊN TẮC PHÁT TRIỂN (DEVELOPMENT PRINCIPLES)

* **DRY (Don't Repeat Yourself):** Không viết lặp lại code. Nếu một đoạn logic xuất hiện từ 2 lần trở lên, bắt buộc phải tách thành hàm hoặc module dùng chung.
* **Mã nguồn tự giải thích (Self-documenting code):** Đặt tên biến và hàm rõ ràng để người khác đọc vào là hiểu ngay logic. Hạn chế lạm dụng comment giải thích code làm gì (`What`). Chỉ comment để giải thích tại sao lại làm như vậy (`Why`).
* **Sử dụng Công cụ tự động:** Bắt buộc tuân thủ cấu hình của **ESLint** (Lọc lỗi cú pháp) và **Prettier** (Tự động căn chỉnh code) trước khi commit code.
