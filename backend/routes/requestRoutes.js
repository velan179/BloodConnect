import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createBloodRequest,
  getRequestById,
  getRequestMatchedDonors,
  getRequests,
  searchNearbyDonorsPreview,
  updateRequestStatus,
} from '../controllers/requestController.js';
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  REQUEST_STATUS,
  URGENCY_LEVELS,
  USER_ROLES,
} from '../config/constants.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get(
  '/search-donors',
  authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN),
  [
    query('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Valid bloodGroup query param is required'),
    query('bloodComponent').optional().isIn(BLOOD_COMPONENTS),
    query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid lng is required'),
    query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid lat is required'),
  ],
  validateRequest,
  searchNearbyDonorsPreview
);

router.post(
  '/',
  authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN),
  [
    body('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Valid blood group is required'),
    body('bloodComponent').optional().isIn(BLOOD_COMPONENTS),
    body('unitsRequired')
      .isInt({ min: 1, max: 20 })
      .withMessage('Units required must be between 1 and 20'),
    body('hospitalName').trim().isLength({ min: 2 }).withMessage('Hospital name is required'),
    body('hospitalAddress').trim().isLength({ min: 3 }).withMessage('Hospital address is required'),
    body('hospitalCoordinates')
      .isArray({ min: 2, max: 2 })
      .withMessage('Hospital coordinates [longitude, latitude] are required'),
    body('urgency').optional().isIn(URGENCY_LEVELS),
    body('searchRadius').optional().isFloat({ min: 1, max: 50 }),
  ],
  validateRequest,
  createBloodRequest
);

router.get('/', authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN), getRequests);

router.get(
  '/:id',
  authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN),
  [param('id').isMongoId().withMessage('Invalid request ID')],
  validateRequest,
  getRequestById
);

router.put(
  '/:id/status',
  authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN),
  [
    param('id').isMongoId().withMessage('Invalid request ID'),
    body('status')
      .isIn(Object.values(REQUEST_STATUS))
      .withMessage('Invalid blood request status'),
  ],
  validateRequest,
  updateRequestStatus
);

router.get(
  '/:id/donors',
  authorizeRoles(USER_ROLES.RECEIVER, USER_ROLES.ADMIN),
  [param('id').isMongoId().withMessage('Invalid request ID')],
  validateRequest,
  getRequestMatchedDonors
);

export default router;
