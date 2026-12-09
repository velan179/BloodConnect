import express from 'express';
import { body } from 'express-validator';
import { createAccountReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('reportedUserId').isMongoId().withMessage('Valid reportedUserId is required'),
    body('reason').trim().isLength({ min: 3, max: 200 }).withMessage('Reason is required'),
    body('details').optional().isString().isLength({ max: 500 }),
  ],
  validateRequest,
  createAccountReport
);

export default router;
