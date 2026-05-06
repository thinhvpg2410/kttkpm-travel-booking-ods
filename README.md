# Travel Booking System - Orchestration-Driven SOA

Hệ thống đặt tour du lịch trực tuyến áp dụng kiến trúc **Orchestration-Driven SOA**. Trong kiến trúc này, Orchestrator đóng vai trò là dịch vụ trung tâm điều phối toàn bộ luồng nghiệp vụ. Các dịch vụ vệ tinh (User, Tour, Booking, Payment) không gọi trực tiếp lẫn nhau mà chỉ nhận và trả kết quả cho Orchestrator.

## 🌟 Chức Năng Chính

1. **Quản lý người dùng (User Service)**
   - Đăng ký, đăng nhập (JWT Authentication).
2. **Quản lý tour (Tour Service)**
   - Xem danh sách tour, tìm kiếm, lọc tour.
   - Xem chi tiết tour.
3. **Đặt tour (Booking Service)**
   - Tạo booking mới.
   - Cập nhật trạng thái booking.
4. **Thanh toán (Payment Service)**
   - Giả lập thanh toán với tỷ lệ thành công ngẫu nhiên.
5. **Điều phối (Orchestrator Service)**
   - Nhận yêu cầu từ Frontend.
   - Điều phối luồng Đặt Tour: Xác thực -> Lấy thông tin -> Tạo Booking -> Thanh toán -> Xác nhận.

## 🏗 Kiến Trúc Hệ Thống & Triển Khai LAN

Các dịch vụ được thiết kế độc lập và chạy trên các port khác nhau (giả lập triển khai LAN IP). Tất cả các backend service đều chạy REST API.

| Thành phần | Vai trò | IP LAN (Yêu cầu) | Port |
|------------|---------|------------------|------|
| **Orchestrator** | Điều phối toàn bộ flow | `192.168.1.10` | `8080` |
| **User Service** | Quản lý user | `192.168.1.11` | `8081` |
| **Tour Service** | Quản lý tour | `192.168.1.12` | `8082` |
| **Booking Service** | Tạo/Cập nhật booking | `192.168.1.13` | `8083` |
| **Payment Service** | Xử lý thanh toán | `192.168.1.14` | `8084` |
| **Frontend** | Giao diện ReactJS | `192.168.1.15` | `3000` |

> **Lưu ý quan trọng**: Frontend **chỉ** giao tiếp với Orchestrator Service (`:8080`). Không có bất kỳ kết nối trực tiếp nào từ Frontend hoặc giữa các service (User, Tour, Booking, Payment) với nhau.

## ⚙️ Hướng Dẫn Cài Đặt & Chạy Hệ Thống

Dự án đã được cấu hình sẵn các script hỗ trợ trên Windows.

### 1. Cài đặt Dependencies
Chạy file `install-all.bat` ở thư mục gốc để tự động cài đặt `node_modules` cho tất cả 6 project.
Hoặc chạy lệnh thủ công trong từng thư mục:
```bash
npm install
```

### 2. Khởi động các Service
Chạy file `start-all.bat` để khởi động đồng loạt 5 backend service và 1 frontend (sẽ mở trong các cửa sổ terminal riêng biệt).
Hoặc khởi động thủ công từng service:
```bash
# Trong mỗi thư mục backend service (user, tour, booking, payment, orchestrator)
npm start

# Trong thư mục frontend
npm run dev
```

### 3. Kiểm tra Health Check
Sau khi khởi động, truy cập endpoint tổng hợp của Orchestrator để kiểm tra trạng thái tất cả các dịch vụ:
👉 **[http://localhost:8080/health/all](http://localhost:8080/health/all)**

### 4. Truy cập Ứng Dụng
Mở trình duyệt và truy cập Frontend tại:
👉 **[http://localhost:3000](http://localhost:3000)** (Mặc định cho môi trường dev, nếu config host thì sẽ là IP LAN tương ứng)

## 🔄 Flow Chi Tiết: Đặt Tour (Book Tour)

Toàn bộ quá trình được Orchestrator điều phối tự động khi Frontend gọi API:
1. **Frontend** gửi yêu cầu `POST /book-tour` tới **Orchestrator**.
2. **Orchestrator** thực hiện tuần tự các bước:
   - Bước 1: Gọi `User Service` để validate JWT Token (xác minh user).
   - Bước 2: Gọi `Tour Service` để lấy thông tin, giá tour và kiểm tra số lượng chỗ trống.
   - Bước 3: Gọi `Booking Service` để tạo record booking mới với trạng thái "pending".
   - Bước 4: Gọi `Payment Service` để thanh toán (tỷ lệ thành công ngẫu nhiên theo biến môi trường `PAYMENT_SUCCESS_RATE`).
   - Bước 5: 
     - Nếu thanh toán thành công: gọi `Booking Service` cập nhật trạng thái booking thành "confirmed".
     - Nếu thanh toán thất bại: gọi `Booking Service` rollback cập nhật trạng thái booking thành "cancelled".
3. **Orchestrator** tổng hợp dữ liệu và trả kết quả cuối cùng về cho **Frontend** (Bao gồm cả Flow Log chi tiết các bước).

## 👥 Seed Data (Dữ Liệu Mẫu)

Mỗi service đều có sẵn in-memory seed data để test ngay khi khởi động.

