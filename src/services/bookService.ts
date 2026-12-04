import axiosClient from './axiosClient';
import type { ApiResponse, PageResponse } from '../types/common';
import type { BookResponse } from '../types/book';

export interface BookSummary {
    id: number;
    title: string;
    author: string;
    categoryId: number | null;  
    categoryName: string;
    quantity: number;
    publicationYear: number;
}

export interface BookCreationRequest {
    title: string;
    author: string;
    categoryId: number;
    quantity: number;
    publicationYear: number;
}

export interface BookUpdationRequest {
    title?: string;
    author?: string;
    categoryId?: number;
    quantity?: number;
    publicationYear?: number;
}

export const bookService = {
    // GET /books - Lấy danh sách sách
    getAllBooks: async (
        keyword?: string,
        categoryId?: number,
        page: number = 1,
        size: number = 10
    ): Promise<PageResponse<BookSummary>> => {
        const response = await axiosClient.get<
            ApiResponse<PageResponse<BookSummary>>
        >('/books', {
            params: {
                keyword,
                categoryId,
                page,
                size,
            },
        });
        console.log('API /books trả về:', response.data);
        return response.data.result;
    },

    // GET /books/{id} - Lấy chi tiết sách
    getBookById: async (id: number): Promise<BookResponse> => {
        const response = await axiosClient.get<ApiResponse<BookResponse>>(
            `/books/${id}`
        );

        return response.data.result;
    },

    // POST /books - Admin tạo sách mới 
    createBook: async (data: BookCreationRequest) => {
        const response = await axiosClient.post<ApiResponse<unknown>>(
        '/books', data);
        return response.data.result;
    },

    // PUT /books/{id} - Admin cập nhật sách 
    updateBook: async (id: number, data: BookUpdationRequest): Promise<BookResponse> => {
        const response = await axiosClient.put<ApiResponse<BookResponse>>(
            `/books/${id}`, data);
        return response.data.result;    
    },

    // DELETE /books/{id} - Admin xóa sách
    deleteBook: async (id: number): Promise<void> => {
        await axiosClient.delete(`/books/${id}`);
    }
};
