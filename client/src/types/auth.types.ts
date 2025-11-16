export interface User {
    id: string;
    email: string;
    businessName: string;
    gstNumber: string | null;
}

export interface RegisterInput {
    businessName: string;
    email: string;
    password: string;
    gstNumber?: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}
