import axiosClient from './axiosClient';
import type { ApiResponse, PageResponse } from '../types/common';
import type { BorrowOrderSummary, OrderStatus } from '../types/borrowOrder';

export interface BorrowOrderDetailRequest {
    bookId: number;
    quantity: number;
}

export interface BorrowOrderCreationRequest {
    dueDate: string;
    items: BorrowOrderDetailRequest[];
}

export const borrowOrderService = {
    // Các hàm của User
    // POST /borrow-orders - Tạo yêu cầu mượn sách
    createOrder: async (data: BorrowOrderCreationRequest) => {
        const response = await axiosClient.post<ApiResponse<unknown>>(
            '/borrow-orders',
            data
        );

        return response.data.result;
    },

    // GET /borrow-orders/my-orders - Xem đơn mượn của chính mình
    getMyOrdersSummary: async (
        status?: OrderStatus | '',
        page: number = 1,
        size: number = 10
    ): Promise<PageResponse<BorrowOrderSummary>> => {
        const response = await axiosClient.get<
            ApiResponse<PageResponse<BorrowOrderSummary>>
        >('/borrow-orders/my-orders', {
            params: {
                status: status || undefined,
                page,
                size,
            },
        });

        return response.data.result;
    },

    // Các hàm của Admin
    // GET /borrow-orders - Lấy tất cả đơn mượn của hệ thống 
    getAllOrdersForAdmin: async (
        status?: OrderStatus | '',
        page: number = 1,
        size: number = 10
    ): Promise<PageResponse<BorrowOrderSummary>> => {
        const response = await axiosClient.get<
            ApiResponse<PageResponse<BorrowOrderSummary>>>
            ('/borrow-orders', {
                params: {
                    status: status || undefined,
                    page,
                    size
                }
            });

        return response.data.result;
    },


    // PATCH /borrow-orders/{id}/status?orderStatus=...
    updateOrderStatus: async (
        orderId: number,
        newStatus: OrderStatus
    ): Promise<BorrowOrderSummary> => {
        const response = await axiosClient.patch<
            ApiResponse<BorrowOrderSummary>
        >(
            `/borrow-orders/${orderId}/status`,
            null,
            {
                params: { orderStatus: newStatus },
            }
        );

        return response.data.result;
    },

    // PATCH /borrow-orders/{id}/due-date
    updateOrderDueDate: async (
        orderId: number,
        newDueDate: string
    ): Promise<BorrowOrderSummary> => {
        const response = await axiosClient.patch<
            ApiResponse<BorrowOrderSummary>
        >(
            `/borrow-orders/${orderId}/due-date`,
            { dueDate: newDueDate }
        );

        return response.data.result;
    },

};
