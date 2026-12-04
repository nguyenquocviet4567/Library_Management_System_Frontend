export type OrderStatus = 'PENDING' | 'APPROVED' | 'RETURNED' | 'REJECTED';


export interface BorrowOrderSummary {
    id: number;
    borrowDate: string;
    dueDate: string;
    returnDate?: string;
    userId: number;
    orderStatus: OrderStatus;
    userFullName: string;
    totalBooks: number;
}