export const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const BLOOD_COMPONENTS = ['WHOLE_BLOOD', 'PRBC', 'PLATELETS', 'PLASMA'];

export const BLOOD_COMPONENT_LABELS = {
  WHOLE_BLOOD: 'Whole Blood',
  PRBC: 'Packed Red Blood Cells (PRBC)',
  PLATELETS: 'Platelets',
  PLASMA: 'Fresh Frozen Plasma (FFP)',
};

export const USER_ROLES = {
  DONOR: 'donor',
  RECEIVER: 'receiver',
  ADMIN: 'admin',
};

export const ACCOUNT_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
};

export const SEARCH_RADIUS_TIERS_KM = [5, 10, 20];
export const MAX_SEARCH_RADIUS_KM = 50;
export const MIN_CANDIDATES_THRESHOLD = 3;

export const REQUEST_STATUS = {
  OPEN: 'open',
  MATCHING: 'matching',
  PARTIALLY_FULFILLED: 'partially_fulfilled',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
};

export const URGENCY_LEVELS = ['critical', 'urgent', 'standard'];

/**
 * Red cell compatibility (Whole Blood / PRBC):
 * Recipient blood group -> list of compatible donor blood groups.
 */
export const RBC_COMPATIBILITY = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

/**
 * Plasma (FFP) compatibility (reverse ABO rule; Rh factor is generally not limiting for cell-free FFP).
 */
export const PLASMA_COMPATIBILITY = {
  'AB+': ['AB+', 'AB-'],
  'AB-': ['AB+', 'AB-'],
  'A+': ['A+', 'A-', 'AB+', 'AB-'],
  'A-': ['A+', 'A-', 'AB+', 'AB-'],
  'B+': ['B+', 'B-', 'AB+', 'AB-'],
  'B-': ['B+', 'B-', 'AB+', 'AB-'],
  'O+': ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
  'O-': ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
};

/**
 * Platelet compatibility: ABO-identical or plasma-compatible; Rh-negative preferred for Rh-negative recipients.
 */
export const PLATELET_COMPATIBILITY = {
  'AB-': ['AB-'],
  'AB+': ['AB-', 'AB+'],
  'A-': ['A-', 'AB-'],
  'A+': ['A-', 'A+', 'AB-', 'AB+'],
  'B-': ['B-', 'AB-'],
  'B+': ['B-', 'B+', 'AB-', 'AB+'],
  'O-': ['O-', 'A-', 'B-', 'AB-'],
  'O+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

export function getCompatibleDonorGroups(recipientGroup, component = 'WHOLE_BLOOD') {
  if (!BLOOD_GROUPS.includes(recipientGroup)) {
    return [];
  }
  switch (component) {
    case 'PLASMA':
      return PLASMA_COMPATIBILITY[recipientGroup] || [];
    case 'PLATELETS':
      return PLATELET_COMPATIBILITY[recipientGroup] || [];
    case 'PRBC':
    case 'WHOLE_BLOOD':
    default:
      return RBC_COMPATIBILITY[recipientGroup] || [];
  }
}

export const MEDICAL_DISCLAIMER =
  'BloodConnect is an emergency coordination platform only. Final donor eligibility screening, ABO/Rh confirmation, infectious disease testing, crossmatching, and transfusion decisions must be performed by qualified blood bank and medical professionals.';
