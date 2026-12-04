import axiosClient from './axiosClient';
import type { LoginRequest, AuthResponse } from '../types/auth';
import type { UserResponse } from '../types/user';
import type { ApiResponse } from '../types/common';


export interface ForgotPasswordPayload {
    email: string;
}

export interface VerifyOtpPayload {
    email: string;
    otpCode: string;
}

export interface ResetPasswordPayload {
    email: string;
    otpCode: string;
    newPassword: string;
    confirmPassword: string;
}

export const authService = {
    // POST /auth/login
    login: async (data: LoginRequest): Promise<AuthResponse> => {
        const response = await axiosClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
        return response.data.result;
    },

    // POST /auth/logout 
    logout: async (token: string): Promise<void> => {
        await axiosClient.post<ApiResponse<void>>('/auth/logout', { token });
    },

    // GET /users/my-profile
    getMyProfile: async (): Promise<UserResponse> => {
        const response = await axiosClient.get<ApiResponse<UserResponse>>('/users/my-profile');
        return response.data.result;
    },

    // 1. POST /auth/forgot-password - Gửi mã OTP 6 số về email
    forgotPassword: async (data: ForgotPasswordPayload): Promise<string> => {
        const response = await axiosClient.post<ApiResponse<void>>('/auth/forgot-password', data);
        return response.data.message || 'Mã OTP đã được gửi tới email của bạn';
    },

    // 2. POST /auth/verify-otp - Kiểm tra mã OTP 6 số
    verifyOtp: async (data: VerifyOtpPayload): Promise<string> => {
        const response = await axiosClient.post<ApiResponse<void>>('/auth/verify-otp', data);
        return response.data.message || 'Xác thực OTP thành công';
    },

    // 3. POST /auth/reset-password - Đặt lại mật khẩu mới
    resetPassword: async (data: ResetPasswordPayload): Promise<string> => {
        const response = await axiosClient.post<ApiResponse<void>>('/auth/reset-password', data);
        return response.data.message || 'Đặt lại mật khẩu thành công';
    },
};