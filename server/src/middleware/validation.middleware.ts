import { Request, Response, NextFunction } from 'express';
import { ValidationErrorClass, ValidationError } from '../utils/response.util.js';

/**
 * Validate email format
 */
function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate password strength
 * Minimum 8 characters
 */
function isValidPassword(password: string): boolean {
    return password.length >= 8;
}

/**
 * Validate registration input
 */
export function validateRegistration(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    const { businessName, email, password, gstNumber } = req.body;
    const errors: ValidationError[] = [];

    if (!businessName || businessName.trim().length === 0) {
        errors.push({ field: 'businessName', message: 'Business name is required' });
    }

    if (!email || email.trim().length === 0) {
        errors.push({ field: 'email', message: 'Email is required' });
    } else if (!isValidEmail(email)) {
        errors.push({ field: 'email', message: 'Invalid email format' });
    }

    if (!password || password.length === 0) {
        errors.push({ field: 'password', message: 'Password is required' });
    } else if (!isValidPassword(password)) {
        errors.push({
            field: 'password',
            message: 'Password must be at least 8 characters long',
        });
    }

    if (gstNumber && gstNumber.trim().length > 0 && gstNumber.length !== 15) {
        errors.push({
            field: 'gstNumber',
            message: 'GST number must be 15 characters',
        });
    }

    if (errors.length > 0) {
        throw new ValidationErrorClass('Validation failed', errors);
    }

    next();
}

/**
 * Validate login input
 */
export function validateLogin(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    const { email, password } = req.body;
    const errors: ValidationError[] = [];

    if (!email || email.trim().length === 0) {
        errors.push({ field: 'email', message: 'Email is required' });
    } else if (!isValidEmail(email)) {
        errors.push({ field: 'email', message: 'Invalid email format' });
    }

    if (!password || password.length === 0) {
        errors.push({ field: 'password', message: 'Password is required' });
    }

    if (errors.length > 0) {
        throw new ValidationErrorClass('Validation failed', errors);
    }

    next();
}

/**
 * Validate invoice input
 */
export function validateInvoice(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    const { customerId, invoiceDate, lineItems } = req.body;
    const errors: ValidationError[] = [];

    if (!customerId || customerId.trim().length === 0) {
        errors.push({ field: 'customerId', message: 'Customer ID is required' });
    }

    if (!invoiceDate) {
        errors.push({ field: 'invoiceDate', message: 'Invoice date is required' });
    }

    if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
        errors.push({
            field: 'lineItems',
            message: 'At least one line item is required',
        });
    } else {
        lineItems.forEach((item, index) => {
            if (!item.description || item.description.trim().length === 0) {
                errors.push({
                    field: `lineItems[${index}].description`,
                    message: 'Description is required',
                });
            }
            if (!item.quantity || item.quantity <= 0) {
                errors.push({
                    field: `lineItems[${index}].quantity`,
                    message: 'Quantity must be greater than 0',
                });
            }
            if (!item.rate || item.rate <= 0) {
                errors.push({
                    field: `lineItems[${index}].rate`,
                    message: 'Rate must be greater than 0',
                });
            }
            if (item.gstPercent === undefined || item.gstPercent < 0) {
                errors.push({
                    field: `lineItems[${index}].gstPercent`,
                    message: 'GST percent is required and must be non-negative',
                });
            }
        });
    }

    if (errors.length > 0) {
        throw new ValidationErrorClass('Validation failed', errors);
    }

    next();
}

/**
 * Validate expense input
 */
export function validateExpense(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    const { vendorName, category, amount, expenseDate } = req.body;
    const errors: ValidationError[] = [];

    if (!vendorName || vendorName.trim().length === 0) {
        errors.push({ field: 'vendorName', message: 'Vendor name is required' });
    }

    if (!category || category.trim().length === 0) {
        errors.push({ field: 'category', message: 'Category is required' });
    } else {
        const validCategories = ['RENT', 'SALARY', 'UTILITIES', 'RAW_MATERIAL', 'OTHER'];
        if (!validCategories.includes(category)) {
            errors.push({
                field: 'category',
                message: `Category must be one of: ${validCategories.join(', ')}`,
            });
        }
    }

    if (!amount || amount <= 0) {
        errors.push({
            field: 'amount',
            message: 'Amount is required and must be greater than 0',
        });
    }

    if (!expenseDate) {
        errors.push({ field: 'expenseDate', message: 'Expense date is required' });
    }

    if (errors.length > 0) {
        throw new ValidationErrorClass('Validation failed', errors);
    }

    next();
}
