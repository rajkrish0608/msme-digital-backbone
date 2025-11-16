import { Response } from 'express';

export interface ValidationError {
    field: string;
    message: string;
}

export interface ErrorResponse {
    success: false;
    message: string;
    errors?: ValidationError[];
    code?: string;
}

export interface SuccessResponse<T = any> {
    success: true;
    data: T;
    message?: string;
}

/**
 * Custom error classes for different HTTP status codes
 */
export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public code?: string
    ) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class ValidationErrorClass extends AppError {
    constructor(
        public message: string,
        public errors: ValidationError[]
    ) {
        super(400, message);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized') {
        super(401, message, 'UNAUTHORIZED');
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(404, message, 'NOT_FOUND');
    }
}

export class ConflictError extends AppError {
    constructor(message = 'Resource already exists') {
        super(409, message, 'CONFLICT');
    }
}

export class InternalError extends AppError {
    constructor(message = 'Internal server error') {
        super(500, message, 'INTERNAL_ERROR');
    }
}

/**
 * Send a success response
 */
export function sendSuccess<T>(
    res: Response,
    data: T,
    message?: string,
    statusCode = 200
): Response {
    const response: SuccessResponse<T> = {
        success: true,
        data,
        ...(message && { message }),
    };
    return res.status(statusCode).json(response);
}

/**
 * Send an error response
 */
export function sendError(
    res: Response,
    statusCode: number,
    message: string,
    errors?: ValidationError[],
    code?: string
): Response {
    const response: ErrorResponse = {
        success: false,
        message,
        ...(errors && { errors }),
        ...(code && { code }),
    };
    return res.status(statusCode).json(response);
}
