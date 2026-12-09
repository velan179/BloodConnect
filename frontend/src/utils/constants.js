export const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const BLOOD_COMPONENTS = [
  { value: 'WHOLE_BLOOD', label: 'Whole Blood' },
  { value: 'PRBC', label: 'Packed Red Blood Cells (PRBC)' },
  { value: 'PLATELETS', label: 'Platelets' },
  { value: 'PLASMA', label: 'Fresh Frozen Plasma (FFP)' },
];

export const URGENCY_OPTIONS = [
  { value: 'critical', label: 'Critical (Immediate)', color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'urgent', label: 'Urgent (Within Hours)', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { value: 'standard', label: 'Standard (Scheduled)', color: 'bg-slate-100 text-slate-700 border-slate-200' },
];

export const SEARCH_RADII_KM = [5, 10, 20, 35, 50];

export const MEDICAL_DISCLAIMER =
  'BloodConnect is an emergency coordination and communication platform. Final donor eligibility screening, ABO/Rh grouping, crossmatching, infectious disease testing, and transfusion decisions must always be handled by qualified blood bank and medical professionals.';

export const BLOOD_COMPATIBILITY_GUIDE = [
  {
    group: 'O-',
    canDonateRedCellsTo: 'All groups (Universal Red Cell Donor)',
    canReceiveRedCellsFrom: 'O-',
    plasmaNote: 'Universal Plasma Recipient (FFP)',
  },
  {
    group: 'O+',
    canDonateRedCellsTo: 'O+, A+, B+, AB+',
    canReceiveRedCellsFrom: 'O-, O+',
    plasmaNote: 'Plasma compatible with O+, O-',
  },
  {
    group: 'A-',
    canDonateRedCellsTo: 'A-, A+, AB-, AB+',
    canReceiveRedCellsFrom: 'O-, A-',
    plasmaNote: 'Plasma compatible with A, O groups',
  },
  {
    group: 'A+',
    canDonateRedCellsTo: 'A+, AB+',
    canReceiveRedCellsFrom: 'O-, O+, A-, A+',
    plasmaNote: 'Plasma compatible with A, O groups',
  },
  {
    group: 'B-',
    canDonateRedCellsTo: 'B-, B+, AB-, AB+',
    canReceiveRedCellsFrom: 'O-, B-',
    plasmaNote: 'Plasma compatible with B, O groups',
  },
  {
    group: 'B+',
    canDonateRedCellsTo: 'B+, AB+',
    canReceiveRedCellsFrom: 'O-, O+, B-, B+',
    plasmaNote: 'Plasma compatible with B, O groups',
  },
  {
    group: 'AB-',
    canDonateRedCellsTo: 'AB-, AB+',
    canReceiveRedCellsFrom: 'O-, A-, B-, AB-',
    plasmaNote: 'Universal Plasma Donor (FFP)',
  },
  {
    group: 'AB+',
    canDonateRedCellsTo: 'AB+ only (Red Cells)',
    canReceiveRedCellsFrom: 'All groups (Universal Red Cell Recipient)',
    plasmaNote: 'Universal Plasma Donor (FFP)',
  },
];

// Clearly labelled demonstration accounts for local evaluation only
export const DEMO_ACCOUNTS = [
  {
    role: 'Donor (O+)',
    email: 'donor.opos@bloodconnect.demo',
    password: 'DonorDemo@123',
  },
  {
    role: 'Receiver',
    email: 'receiver@bloodconnect.demo',
    password: 'ReceiverDemo@123',
  },
  {
    role: 'Administrator',
    email: 'admin@bloodconnect.demo',
    password: 'AdminDemo@123',
  },
];
