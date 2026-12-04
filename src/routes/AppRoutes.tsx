import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { PrivateRoute } from "./PrivateRoute";

// Home
import Home from "../pages/Home";

// Layouts
import ReaderLayout from "../components/layout/ReaderLayout";
import AdminLayout from "../components/layout/AdminLayout";

// Auth Pages
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";

// Profile Pages (Bổ sung mới)
import ChangePasswordPage from "../pages/profile/ChangePasswordPage";
import ProfilePage from "../pages/profile/ProfilePage";
import ChangeProfilePage from "../pages/profile/ChangeProfilePage";

// Book Pages (công khai)
import BooksPage from "../pages/books/BooksPage";
import BookDetailPage from "../pages/books/BookDetailPage";

// Reader Pages (cần đăng nhập)
import MyBorrowOrdersPage from "../pages/reader/MyBorrowOrdersPage";
import ReaderHomePage from "../pages/reader/ReaderHomePage";

// Admin Pages
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import BookManagementPage from "../pages/admin/BookManagementPage";
import BorrowOrderManagementPage from "../pages/admin/BorrowOrderManagementPage";

// How To Rent Book Pages
import HowToRentBooksPage from "../pages/how_to_rent_books/HowToRentBooksPage";

// Category Pages
import CategoryManagementPage from "../pages/admin/CategoryManagementPage";
import UserManagementPage from "../pages/admin/UserManagementPage";

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Trang xác thực ĐỘC LẬP (Không nằm trong ReaderLayout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* 2. Các trang công khai dành cho Độc giả */}
        <Route element={<ReaderLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/how-to-rent" element={<HowToRentBooksPage />} />
        </Route>

        {/* 3. Chức năng dành cho USER đã đăng nhập */}
        <Route element={<PrivateRoute requiredRole="USER" />}>
          <Route element={<ReaderLayout />}>
            <Route path="/reader" element={<ReaderHomePage />} />
            <Route path="/my-orders" element={<MyBorrowOrdersPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/change-profile" element={<ChangeProfilePage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        {/* 4. Chức năng dành cho ADMIN */}
        <Route element={<PrivateRoute requiredRole="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/books" element={<BookManagementPage />} />
            <Route
              path="/admin/orders"
              element={<BorrowOrderManagementPage />}
            />
            <Route
              path="/admin/categories"
              element={<CategoryManagementPage />}
            />
            <Route path="/admin/profile" element={<ProfilePage />} />
            <Route
              path="/admin/change-profile"
              element={<ChangeProfilePage />}
            />
            <Route
              path="/admin/change-password"
              element={<ChangePasswordPage />}
            />
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
