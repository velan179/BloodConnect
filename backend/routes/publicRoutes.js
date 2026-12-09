import express from 'express';
import { body } from 'express-validator';
import {
  getPlatformStats,
  getVerifiedHospitals,
  submitContactInquiry,
} from '../controllers/publicController.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/stats', getPlatformStats);
router.get('/hospitals', getVerifiedHospitals);

router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').trim().isLength({ min: 3 }).withMessage('Subject is required'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
  ],
  validateRequest,
  submitContactInquiry
);

export default router;
