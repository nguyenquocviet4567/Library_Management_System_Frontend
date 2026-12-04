import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface PrivateRouteProps {
    requiredRole?: "ADMIN" | "USER";
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ requiredRole }) => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    // 1. Nếu đang tải thông tin user -> Hiển thị Loading màn hình, KHÔNG redirect
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <p className="text-lg font-medium text-gray-600">Đang tải hệ thống...</p>
            </div>
        );
    }

    // 2. Chưa đăng nhập -> Chuyển về Login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // 3. Kiểm tra quyền ADMIN an toàn
    if (requiredRole === "ADMIN") {
        const isAdmin = user?.roles?.some(
            (role) => role === "ADMIN" || role === "ROLE_ADMIN" || role.includes("ADMIN")
        );

        if (!isAdmin) {
            return <Navigate to="/" replace />;
        }
    }

    return <Outlet />;
};