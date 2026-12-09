import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import Hospital from '../models/Hospital.js';
import BloodRequest from '../models/BloodRequest.js';
import Notification from '../models/Notification.js';

/**
 * Seeds clearly labelled demonstration data when the database is empty.
 * Never overrides existing production data.
 */
export async function seedDemoDataIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { seeded: false, reason: 'Database already contains users' };
  }

  const adminPass = await bcrypt.hash('AdminDemo@123', 10);
  const receiverPass = await bcrypt.hash('ReceiverDemo@123', 10);
  const donorPass = await bcrypt.hash('DonorDemo@123', 10);

  const adminUser = await User.create({
    name: 'Dr. Ananya Rao (Demo Admin)',
    email: 'admin@bloodconnect.demo',
    phone: '+91 98000 10001',
    passwordHash: adminPass,
    role: 'admin',
    city: 'Bengaluru',
    isDemoAccount: true,
  });

  const receiverUser = await User.create({
    name: 'Karthik Nair (Demo Receiver)',
    email: 'receiver@bloodconnect.demo',
    phone: '+91 98000 20001',
    passwordHash: receiverPass,
    role: 'receiver',
    city: 'Bengaluru',
    isDemoAccount: true,
  });

  const demoDonorsConfig = [
    {
      name: 'Rohan Sharma (Demo Donor)',
      email: 'donor.opos@bloodconnect.demo',
      phone: '+91 98000 30001',
      bloodGroup: 'O+',
      coordinates: [77.6195, 12.9312], // ~1.2 km from Koramangala hospital
      locationLabel: 'Koramangala 4th Block, Bengaluru',
      verificationStatus: 'verified',
      totalDonations: 4,
    },
    {
      name: 'Meera Iyer (Demo Donor)',
      email: 'donor.oneg@bloodconnect.demo',
      phone: '+91 98000 30002',
      bloodGroup: 'O-',
      coordinates: [77.6381, 12.9485], // ~3.5 km
      locationLabel: 'Indiranagar, Bengaluru',
      verificationStatus: 'verified',
      totalDonations: 6,
    },
    {
      name: 'Vikram Patel (Demo Donor)',
      email: 'donor.apos@bloodconnect.demo',
      phone: '+91 98000 30003',
      bloodGroup: 'A+',
      coordinates: [77.5946, 12.9716], // ~6.8 km
      locationLabel: 'MG Road / Cubbon Park, Bengaluru',
      verificationStatus: 'verified',
      totalDonations: 2,
    },
    {
      name: 'Sneha Reddy (Demo Donor)',
      email: 'donor.bpos@bloodconnect.demo',
      phone: '+91 98000 30004',
      bloodGroup: 'B+',
      coordinates: [77.6974, 12.9592], // ~11.2 km
      locationLabel: 'Marathahalli, Bengaluru',
      verificationStatus: 'pending',
      totalDonations: 1,
    },
  ];

  const createdDonors = [];
  for (const cfg of demoDonorsConfig) {
    const user = await User.create({
      name: cfg.name,
      email: cfg.email,
      phone: cfg.phone,
      passwordHash: donorPass,
      role: 'donor',
      city: 'Bengaluru',
      isDemoAccount: true,
    });

    const profile = await DonorProfile.create({
      userId: user._id,
      bloodGroup: cfg.bloodGroup,
      availability: 'available',
      location: {
        type: 'Point',
        coordinates: cfg.coordinates,
      },
      locationLabel: cfg.locationLabel,
      locationConsentGiven: true,
      verificationStatus: cfg.verificationStatus,
      totalDonations: cfg.totalDonations,
      lastAvailabilityUpdate: new Date(),
    });

    createdDonors.push({ user, profile });
  }

  const hospitals = await Hospital.insertMany([
    {
      name: 'City Medical Center & Blood Bank',
      address: 'Sarjapur Road, Koramangala',
      city: 'Bengaluru',
      phone: '+91 80 2206 5000',
      hasBloodBank: true,
      verified: true,
      location: {
        type: 'Point',
        coordinates: [77.6212, 12.9295],
      },
    },
    {
      name: 'Metro Emergency Trauma Hospital',
      address: '100 Feet Road, Indiranagar',
      city: 'Bengaluru',
      phone: '+91 80 4112 8800',
      hasBloodBank: true,
      verified: true,
      location: {
        type: 'Point',
        coordinates: [77.6412, 12.9784],
      },
    },
    {
      name: 'St. Jude Regional Care Hospital',
      address: 'Richmond Road',
      city: 'Bengaluru',
      phone: '+91 80 2221 7700',
      hasBloodBank: true,
      verified: true,
      location: {
        type: 'Point',
        coordinates: [77.6035, 12.9665],
      },
    },
  ]);

  const sampleRequest = await BloodRequest.create({
    receiverId: receiverUser._id,
    patientReference: 'Demo Emergency Case #BC-101',
    bloodGroup: 'O+',
    bloodComponent: 'PRBC',
    unitsRequired: 2,
    unitsFulfilled: 0,
    hospitalId: hospitals[0]._id,
    hospitalName: hospitals[0].name,
    hospitalAddress: `${hospitals[0].address}, ${hospitals[0].city}`,
    hospitalLocation: hospitals[0].location,
    urgency: 'critical',
    searchRadius: 5,
    effectiveRadius: 5,
    radiusAutoExpanded: false,
    status: 'matching',
    notes: 'Demo emergency request for testing real-time matching and notifications.',
    notifiedDonorIds: [createdDonors[0].user._id, createdDonors[1].user._id],
  });

  await Notification.create({
    recipientId: createdDonors[0].user._id,
    relatedRequestId: sampleRequest._id,
    type: 'emergency_request',
    title: 'Emergency O+ Blood Request',
    message: `Emergency Request: A patient near your location requires O+ (PRBC) blood at ${hospitals[0].name} (~1.5 km away).`,
    metadata: {
      requestId: sampleRequest._id,
      bloodGroup: 'O+',
      hospitalName: hospitals[0].name,
    },
  });

  console.log('[Seed] Created demo Admin, Receiver, 4 Donors, 3 Hospitals, and 1 sample BloodRequest.');
  return {
    seeded: true,
    adminEmail: adminUser.email,
    receiverEmail: receiverUser.email,
    donorEmails: demoDonorsConfig.map((d) => d.email),
  };
}
