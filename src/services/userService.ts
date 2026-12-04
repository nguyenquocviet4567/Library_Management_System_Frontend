import axiosClient from './axiosClient';
import type { UserResponse } from '../types/user';
import type { ApiResponse, PageResponse } from '../types/common'; // Đảm bảo đã khai báo PageResponse trong types/common

export interface ChangePasswordPayload {
    oldPassword: string;
    newPassword: string;
}

export interface UserUpdationPayload {
    fullName?: string;
    email?: string;
    phone?: string;
}

// Payload dành riêng cho Admin cập nhật người dùng
export interface AdminUserUpdateRequest {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    roles?: number[]; // Mảng danh sách roleId (ví dụ: [1, 2])
}

export const userService = {
    // ==========================================
    // 1. API CÁ NHÂN (USER / READER)
    // ==========================================

    // GET /users/my-profile - Xem thông tin cá nhân
    getMyProfile: async (): Promise<UserResponse> => {
        const response = await axiosClient.get<ApiResponse<UserResponse>>('/users/my-profile');
        return response.data.result;
    },

    // PUT /users/my-profile - Cập nhật thông tin cá nhân (Tên, Email, SDT)
    updateMyProfile: async (data: UserUpdationPayload): Promise<UserResponse> => {
        const response = await axiosClient.put<ApiResponse<UserResponse>>('/users/my-profile', data);
        return response.data.result;
    },

    // PUT /users/change-password - Đổi mật khẩu cá nhân
    changePassword: async (data: ChangePasswordPayload): Promise<void> => {
        await axiosClient.put<ApiResponse<void>>('/users/change-password', data);
    },

    // ==========================================
    // 2. API QUẢN LÝ DÀNH CHO ADMIN
    // ==========================================

    // GET /users?page={page}&size={size} - Admin lấy danh sách người dùng phân trang
    getUsers: async (page = 1, size = 10): Promise<PageResponse<UserResponse>> => {
        const response = await axiosClient.get<ApiResponse<PageResponse<UserResponse>>>('/users', {
            params: { page, size },
        });
        return response.data.result;
    },

    // PUT /users/{id} - Admin cập nhật thông tin/mật khẩu/phân quyền người dùng
    updateUserByAdmin: async (
        userId: number | string,
        data: AdminUserUpdateRequest
    ): Promise<UserResponse> => {
        const response = await axiosClient.put<ApiResponse<UserResponse>>(`/users/${userId}`, data);
        return response.data.result;
    },

    // DELETE /users/{id} - Admin xóa người dùng
    deleteUser: async (userId: number | string): Promise<void> => {
        await axiosClient.delete<ApiResponse<void>>(`/users/${userId}`);
    },
};