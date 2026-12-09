import express from 'express';
import { param } from 'express-validator';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllNotificationsRead);
router.put(
  '/:id/read',
  [param('id').isMongoId().withMessage('Invalid notification ID')],
  validateRequest,
  markNotificationRead
);

export default router;
