import axiosClient from './axiosClient';
import type { ApiResponse } from '../types/common';
import type { 
    CategoryResponse,
    CategoryCreationRequest,
    CategoryUpdationRequest,
    CategoryPageResponse,
} from '../types/category';

export const categoryService = {
    // Lấy danh sách danh mục có phân trang
    getAllCategories: async (
        page = 1,
        size = 10,
    ): Promise<CategoryPageResponse> => {
        const response = await axiosClient.get<
            ApiResponse<CategoryPageResponse>
        >('/categories', {
            params: {page, size},
        });

        return response.data.result;
    },

    // Thêm danh mục
    createCategory: async (
        data: CategoryCreationRequest
    ): Promise<CategoryResponse> => {
        const response = await axiosClient.post<
            ApiResponse<CategoryResponse>
        >('/categories', data);

        return response.data.result;
    },

    // Cập nhật danh mục 
    updateCategory: async (
        id: number,
        data: CategoryUpdationRequest
    ): Promise<CategoryResponse> => {
        const response = await axiosClient.put<
            ApiResponse<CategoryResponse>
        >(`/categories/${id}`, data);

        return response.data.result;
    },

    // Xóa danh mục
    deleteCategory: async (
        id: number
    ): Promise<void> => {
        await axiosClient.delete(`/categories/${id}`);
    }
};