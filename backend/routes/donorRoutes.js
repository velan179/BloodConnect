import express from 'express';
import { body, param } from 'express-validator';
import {
  getDonationHistory,
  getDonorProfile,
  getNearbyRequests,
  respondToBloodRequest,
  updateDonorAvailability,
  updateDonorProfile,
} from '../controllers/donorController.js';
import { BLOOD_GROUPS, USER_ROLES } from '../config/constants.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect, authorizeRoles(USER_ROLES.DONOR));

router.get('/profile', getDonorProfile);

router.put(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional().trim().isLength({ min: 7, max: 20 }),
    body('bloodGroup').optional().isIn(BLOOD_GROUPS),
    body('coordinates')
      .optional()
      .isArray({ min: 2, max: 2 })
      .withMessage('Coordinates must be [longitude, latitude]'),
    body('locationConsentGiven').optional().isBoolean(),
  ],
  validateRequest,
  updateDonorProfile
);

router.put(
  '/availability',
  [
    body('availability')
      .isIn(['available', 'unavailable', 'cooldown'])
      .withMessage('Availability must be available, unavailable, or cooldown'),
  ],
  validateRequest,
  updateDonorAvailability
);

router.get('/nearby-requests', getNearbyRequests);

router.post(
  '/requests/:requestId/respond',
  [
    param('requestId').isMongoId().withMessage('Invalid request ID'),
    body('decision')
      .isIn(['accepted', 'rejected'])
      .withMessage('Decision must be accepted or rejected'),
    body('note').optional().isString().isLength({ max: 250 }),
  ],
  validateRequest,
  respondToBloodRequest
);

router.get('/history', getDonationHistory);

export default router;
