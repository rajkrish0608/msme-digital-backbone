import apiClient from './client';
import { RegisterInput, LoginInput, AuthResponse, User } from '../types/auth.types';

/**
 * Register a new user
 */
export async function register(data: RegisterInput): Promise<AuthResponse> {
    const response = await apiClient.post<{ success: boolean; data: AuthResponse }>(
        '/auth/register',
        data
    );
    return response.data.data;
}

/**
 * Login an existing user
 */
export async function login(data: LoginInput): Promise<AuthResponse> {
    const response = await apiClient.post<{ success: boolean; data: AuthResponse }>(
        '/auth/login',
        data
    );
    return response.data.data;
}

/**
 * Get current user profile
 */
export async function getMe(): Promise<User> {
    const response = await apiClient.get<{ success: boolean; data: User }>('/auth/me');
    return response.data.data;
}
