import express from 'express';
import { body, param } from 'express-validator';
import {
  createHospital,
  deleteHospital,
  getAccountReports,
  getAdminDashboard,
  getAdminRequests,
  getAllDonors,
  getAllUsers,
  getHospitals,
  resolveAccountReport,
  updateDonorVerification,
  updateHospital,
  updateUserAccountStatus,
} from '../controllers/adminController.js';
import { ACCOUNT_STATUS, USER_ROLES } from '../config/constants.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect, authorizeRoles(USER_ROLES.ADMIN));

router.get('/dashboard', getAdminDashboard);

router.get('/users', getAllUsers);
router.put(
  '/users/:id/status',
  [
    param('id').isMongoId(),
    body('accountStatus').isIn(Object.values(ACCOUNT_STATUS)),
  ],
  validateRequest,
  updateUserAccountStatus
);

router.get('/donors', getAllDonors);
router.put(
  '/donors/:id/verification',
  [
    param('id').isMongoId(),
    body('verificationStatus').isIn(['unverified', 'pending', 'verified']),
  ],
  validateRequest,
  updateDonorVerification
);

router.get('/requests', getAdminRequests);

router.get('/hospitals', getHospitals);
router.post(
  '/hospitals',
  [
    body('name').trim().isLength({ min: 2 }),
    body('address').trim().isLength({ min: 3 }),
    body('city').trim().isLength({ min: 2 }),
    body('phone').trim().isLength({ min: 6 }),
    body('coordinates').isArray({ min: 2, max: 2 }),
  ],
  validateRequest,
  createHospital
);
router.put('/hospitals/:id', [param('id').isMongoId()], validateRequest, updateHospital);
router.delete('/hospitals/:id', [param('id').isMongoId()], validateRequest, deleteHospital);

router.get('/reports', getAccountReports);
router.put(
  '/reports/:id',
  [
    param('id').isMongoId(),
    body('status').isIn(['open', 'under_review', 'resolved', 'dismissed']),
  ],
  validateRequest,
  resolveAccountReport
);

export default router;
