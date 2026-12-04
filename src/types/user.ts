export interface UserResponse {
    id: number;
    username: string;
    fullName: string;
    email: string;
    phone?: string;
    roles: string[];
};

export interface UserUpdationPayload {
    fullName?: string;
    email?: string;
    phone?: string;
}

export interface ChangePasswordPayload {
    oldPassword: string;
    newPassword: string;
}