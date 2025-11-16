import { PrismaClient, User } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password.util.js';
import { generateToken } from '../utils/jwt.util.js';
import { ConflictError, UnauthorizedError } from '../utils/response.util.js';

const prisma = new PrismaClient();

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
    user: {
        id: string;
        email: string;
        businessName: string;
        gstNumber: string | null;
    };
}

/**
 * Register a new user
 * @param input - Registration data
 * @returns Authentication response with token and user data
 * @throws ConflictError if email already exists
 */
export async function register(input: RegisterInput): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email: input.email },
    });

    if (existingUser) {
        throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await hashPassword(input.password);

    // Create user
    const user = await prisma.user.create({
        data: {
            email: input.email,
            password: hashedPassword,
            businessName: input.businessName,
            gstNumber: input.gstNumber || null,
        },
    });

    // Generate JWT token
    const token = generateToken({
        userId: user.id,
        email: user.email,
    });

    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            businessName: user.businessName,
            gstNumber: user.gstNumber,
        },
    };
}

/**
 * Login an existing user
 * @param input - Login credentials
 * @returns Authentication response with token and user data
 * @throws UnauthorizedError if credentials are invalid
 */
export async function login(input: LoginInput): Promise<AuthResponse> {
    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email: input.email },
    });

    if (!user) {
        throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await comparePassword(input.password, user.password);

    if (!isPasswordValid) {
        throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT token
    const token = generateToken({
        userId: user.id,
        email: user.email,
    });

    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            businessName: user.businessName,
            gstNumber: user.gstNumber,
        },
    };
}

/**
 * Get user by ID
 * @param userId - User ID
 * @returns User data without password
 * @throws NotFoundError if user doesn't exist
 */
export async function getUserById(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            businessName: true,
            gstNumber: true,
            createdAt: true,
        },
    });

    if (!user) {
        throw new UnauthorizedError('User not found');
    }

    return user;
}
