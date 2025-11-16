import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateRegistration, validateLogin } from '../middleware/validation.middleware.js';

const router = Router();

// Public routes
router.post('/register', validateRegistration, authController.registerController);
router.post('/login', validateLogin, authController.loginController);

// Protected routes
router.get('/me', authenticate, authController.getMeController);

export default router;
