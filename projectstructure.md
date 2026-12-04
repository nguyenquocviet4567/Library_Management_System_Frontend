src/
├── assets/                 # Hình ảnh, icon, file tĩnh (hero.png, react.svg...)
├── components/             # Các component dùng chung (Atomic/Shared components)
│   ├── common/             # Button, Input, Modal, Table, Pagination, Badge...
│   └── layout/             # Khung layout chính (AdminLayout, ReaderLayout, AuthLayout, Header, Sidebar, Footer)
├── context/                # React Context (AuthContext quản lý trạng thái đăng nhập, ThemeContext...)
├── pages/                  # Các trang màn hình chính (chia theo phân quyền)
│   ├── admin/              # Màn hình dành cho Admin / Thủ thư
│   │   ├── DashboardPage.tsx
│   │   ├── BookManagementPage.tsx
│   │   ├── CategoryManagementPage.tsx
│   │   ├── BorrowOrderManagementPage.tsx # Duyệt đơn, gia hạn
│   │   └── UserManagementPage.tsx
│   ├── auth/               # Màn hình xác thực
│   │   ├── LoginPage.tsx
│   │   └── RegisterPage.tsx
│   └── reader/             # Màn hình dành cho Độc giả
│       ├── BookCatalogPage.tsx     # Tìm kiếm, lọc thể loại, phân trang
│       ├── BookDetailPage.tsx      # Xem chi tiết sách
│       ├── MyBorrowOrdersPage.tsx  # Lịch sử/Quản lý đơn mượn cá nhân
│       └── UserProfilePage.tsx     # Xem/sửa thông tin cá nhân, đổi mật khẩu
├── routes/                 # Định nghĩa hệ thống đường dẫn & Bảo vệ Route (ProtectedRoute)
│   ├── AppRoutes.tsx
│   └── PrivateRoute.tsx
├── services/               # Nơi cấu hình Axios và gọi API kết nối Backend Spring Boot
│   ├── axiosClient.ts      # Cấu hình base URL, Interceptor gắn Bearer Token & bắt lỗi 401/403
│   ├── authService.ts
│   ├── bookService.ts
│   ├── categoryService.ts
│   ├── borrowOrderService.ts
│   └── userService.ts
├── types/                  # Định nghĩa kiểu dữ liệu TypeScript (Interface/Type) khớp DTO Backend
│   ├── auth.ts
│   ├── book.ts
│   ├── category.ts
│   ├── borrowOrder.ts
│   └── user.ts
├── utils/                  # Hàm tiện ích dùng chung (format ngày tháng, format tiền tệ, xử lý lỗi chung...)
├── App.css
├── App.tsx
└── main.tsx