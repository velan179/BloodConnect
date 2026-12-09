import express from 'express';
import { body } from 'express-validator';
import {
  getMe,
  login,
  register,
  updateFcmToken,
} from '../controllers/authController.js';
import { BLOOD_GROUPS } from '../config/constants.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('role')
      .optional()
      .isIn(['donor', 'receiver'])
      .withMessage('Role must be donor or receiver'),
    body('bloodGroup')
      .optional()
      .isIn(BLOOD_GROUPS)
      .withMessage(`Blood group must be one of: ${BLOOD_GROUPS.join(', ')}`),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.get('/me', protect, getMe);

router.put(
  '/fcm-token',
  protect,
  [body('fcmToken').optional({ nullable: true }).isString()],
  validateRequest,
  updateFcmToken
);

export default router;
