# 📋 Tính năng Quản lý Hộ khẩu

## 🎯 Chức năng đã hoàn thành

### Backend API (ResidencyController.cs)
✅ `GET /api/residency/households` - Lấy tất cả hộ khẩu
✅ `GET /api/residency/households/{soHoKhau}/members` - Lấy thành viên hộ
✅ `POST /api/residency/move` - Chuyển khẩu người dân
✅ `GET /api/residency/history/{cccd}` - Lịch sử cư trú

### Frontend Components
✅ `ResidencyPage.jsx` - Giao diện quản lý hộ khẩu
✅ `residencyService.js` - Service gọi API

---

## 🏗️ Cấu trúc dữ liệu Neo4j

### Nodes
- **Person**: Người dân (có thuộc tính: `ho_ten`, `cccd`, `ngay_sinh`)
- **Household**: Hộ khẩu (có thuộc tính: `so_ho_khau`, `dia_chi`)

### Relationships
- **LIVES_IN**: Người → Hộ khẩu
  - Thuộc tính:
    - `tu_ngay`: Ngày bắt đầu cư trú
    - `den_ngay`: Ngày kết thúc (null nếu đang cư trú)
    - `loai`: "Thường trú" hoặc "Tạm trú"
    - `ly_do_chuyen_di`: Lý do chuyển đi
    - `ly_do_chuyen_den`: Lý do chuyển đến

- **HEAD_OF**: Chủ hộ → Hộ khẩu

---

## 📱 Giao diện ResidencyPage

### 1. Trang chính - Danh sách hộ khẩu
- **Grid Layout** với Ant Design List
- Mỗi Card hiển thị:
  - 📋 Số hộ khẩu + Tag "Thường trú"
  - 👤 Tên chủ hộ (Icon User)
  - 🏠 Địa chỉ (Icon Home)
  - 👥 Tổng số thành viên
  - 2 nút: "Xem chi tiết" và "Tách khẩu"

### 2. Modal "Xem chi tiết"
- **Table** hiển thị danh sách thành viên:
  - Họ tên
  - CCCD
  - Ngày sinh
  - Quan hệ (Chủ hộ/Thành viên) - Tag màu xanh cho chủ hộ
  - Loại cư trú (Thường trú/Tạm trú) - Tag màu
  - Từ ngày

### 3. Modal "Tách khẩu"
- **Form** chuyển khẩu:
  - 🔽 **Select**: Chọn thành viên cần tách (có search)
  - 🏠 **Input**: Mã hộ khẩu đích (ID Neo4j)
  - 📝 **Select**: Loại cư trú (Thường trú/Tạm trú)
  - ✍️ **TextArea**: Lý do chuyển (max 500 ký tự)
  - Nút "Xác nhận chuyển khẩu"

---

## 🔧 Cách sử dụng

### 1. Khởi động Backend
```bash
cd CitizenGraph-Backend
dotnet run
```
Backend chạy tại: `http://localhost:5134`

### 2. Khởi động Frontend
```bash
cd citizen-graph-app
npm run dev
```
Frontend chạy tại: `http://localhost:5173`

### 3. Truy cập trang
Mở trình duyệt: `http://localhost:5173/residency`

---

## 📊 Thống kê hiển thị
- 🏠 **Tổng số hộ khẩu**
- 👥 **Tổng số thành viên** (tất cả hộ)
- 📈 **Trung bình thành viên/hộ**

---

## 🎨 Các tính năng UI/UX

### Loading States
- ⏳ Spinner khi load danh sách hộ
- ⏳ Loading trong modal khi fetch thành viên
- ⏳ Button loading khi submit form

### Messages
- ✅ Thông báo thành công khi chuyển khẩu
- ❌ Thông báo lỗi khi API thất bại
- ℹ️ Empty state khi chưa có dữ liệu

### Responsive Design
- Grid tự động điều chỉnh theo màn hình:
  - Mobile (xs): 1 cột
  - Tablet (sm, md): 2 cột
  - Desktop (lg, xl): 3 cột
  - Large Desktop (xxl): 4 cột

---

## 🔐 Logic chuyển khẩu (Quan trọng!)

### Backend xử lý Transaction
1. **Kiểm tra** người dân và hộ đích tồn tại
2. **Cập nhật** quan hệ LIVES_IN cũ:
   - Set `den_ngay = date()`
   - Set `ly_do_chuyen_di = reason`
3. **Tạo mới** quan hệ LIVES_IN:
   - `tu_ngay = date()`
   - `den_ngay = null`
   - `loai = loaiCuTru`
   - `ly_do_chuyen_den = reason`

### Lưu ý
- ⚠️ **KHÔNG XÓA** quan hệ cũ → Giữ lịch sử cư trú
- ✅ Sử dụng **Transaction** để đảm bảo tính toàn vẹn
- 📜 Có thể truy vấn lịch sử bằng `GET /api/residency/history/{cccd}`

---

## 🐛 Troubleshooting

### Lỗi "The client is unauthorized"
- Kiểm tra Neo4j đang chạy
- Kiểm tra username/password trong `Neo4jConnection.cs`
- Mặc định: user=`neo4j`, pass=`quanlycongdan`

### Lỗi "Cannot connect to backend"
- Kiểm tra backend đang chạy trên port 5134
- Kiểm tra CORS đã được cấu hình đúng

### Modal không hiển thị dữ liệu
- Kiểm tra console browser (F12)
- Kiểm tra API response trong Network tab
- Đảm bảo `so_ho_khau` trong database khớp với input

---

## 📝 Ví dụ Request API

### Lấy tất cả hộ khẩu
```bash
GET http://localhost:5134/api/residency/households
```

### Lấy thành viên hộ
```bash
GET http://localhost:5134/api/residency/households/HK001/members
```

### Chuyển khẩu
```bash
POST http://localhost:5134/api/residency/move
Content-Type: application/json

{
  "cccd": "001234567890",
  "targetHouseholdId": "4:abc123:456",
  "reason": "Chuyển công tác",
  "loaiCuTru": "Tạm trú"
}
```

---

## 🎯 TODO - Tính năng mở rộng

- [ ] Tìm kiếm hộ khẩu theo số HK, địa chỉ, tên chủ hộ
- [ ] Lọc theo loại cư trú, số lượng thành viên
- [ ] Export danh sách ra Excel/PDF
- [ ] Thêm thành viên mới vào hộ
- [ ] Xóa hộ khẩu (soft delete)
- [ ] Chỉnh sửa thông tin hộ
- [ ] Xem biểu đồ thống kê phân bố hộ theo khu vực
- [ ] Timeline lịch sử cư trú (visualization)

---

**Tạo bởi**: GitHub Copilot  
**Ngày**: 25/11/2025
