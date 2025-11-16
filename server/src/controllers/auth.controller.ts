import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Register a new user
 * POST /api/auth/register
 */
export async function registerController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { businessName, email, password, gstNumber } = req.body;

        const result = await authService.register({
            businessName,
            email,
            password,
            gstNumber,
        });

        sendSuccess(res, result, 'Registration successful', 201);
    } catch (error) {
        next(error);
    }
}

/**
 * Login an existing user
 * POST /api/auth/login
 */
export async function loginController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { email, password } = req.body;

        const result = await authService.login({ email, password });

        sendSuccess(res, result, 'Login successful');
    } catch (error) {
        next(error);
    }
}

/**
 * Get current user profile
 * GET /api/auth/me
 */
export async function getMeController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.user) {
            throw new Error('User not authenticated');
        }

        const user = await authService.getUserById(req.user.userId);

        sendSuccess(res, user);
    } catch (error) {
        next(error);
    }
}
