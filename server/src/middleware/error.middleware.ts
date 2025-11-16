import { Request, Response, NextFunction } from 'express';
import {
    AppError,
    ValidationErrorClass,
    UnauthorizedError,
    NotFoundError,
    ConflictError,
    sendError,
} from '../utils/response.util.js';

/**
 * Global error handling middleware
 * Catches all errors and sends standardized error responses
 */
export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    // Log error for debugging (don't expose to client)
    console.error('Error:', err);

    // Handle known error types
    if (err instanceof ValidationErrorClass) {
        sendError(res, err.statusCode, err.message, err.errors);
        return;
    }

    if (err instanceof UnauthorizedError) {
        sendError(res, err.statusCode, err.message, undefined, err.code);
        return;
    }

    if (err instanceof NotFoundError) {
        sendError(res, err.statusCode, err.message, undefined, err.code);
        return;
    }

    if (err instanceof ConflictError) {
        sendError(res, err.statusCode, err.message, undefined, err.code);
        return;
    }

    if (err instanceof AppError) {
        sendError(res, err.statusCode, err.message, undefined, err.code);
        return;
    }

    // Handle unknown errors
    sendError(
        res,
        500,
        process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message,
        undefined,
        'INTERNAL_ERROR'
    );
}

/**
 * 404 Not Found handler for undefined routes
 */
export function notFoundHandler(_req: Request, res: Response): void {
    sendError(res, 404, 'Route not found', undefined, 'NOT_FOUND');
}
