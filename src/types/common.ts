// Khớp với ApiResponse<T> của Spring Boot 
export interface ApiResponse<T> {
    code: number;
    message?: string;
    result: T;
}

// Khớp với cấu trúc phân trang nếu backend trả về PageResponse
export interface PageResponse<T> {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    items: T[];
}


