import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util.js';
import { UnauthorizedError } from '../utils/response.util.js';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user data to request
 */
export function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    try {
        // Extract token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedError('No token provided');
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const decoded = verifyToken(token);

        // Attach user data to request
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
        };

        next();
    } catch (error) {
        if (error instanceof UnauthorizedError) {
            next(error);
        } else if (error instanceof Error) {
            next(new UnauthorizedError(error.message));
        } else {
            next(new UnauthorizedError('Authentication failed'));
        }
    }
}
