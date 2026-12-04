export interface CategoryResponse {
    id: number;
    name: string;
    description: string;
}

export interface CategoryCreationRequest {
    name: string;
    description: string;
}

export interface CategoryUpdationRequest {
    name: string;
    description: string;
}

export interface CategoryPageResponse {
    items: CategoryResponse [];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;

}