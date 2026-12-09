import DonorProfile from '../models/DonorProfile.js';
import {
  ACCOUNT_STATUS,
  BLOOD_COMPONENT_LABELS,
  MAX_SEARCH_RADIUS_KM,
  MEDICAL_DISCLAIMER,
  MIN_CANDIDATES_THRESHOLD,
  SEARCH_RADIUS_TIERS_KM,
  getCompatibleDonorGroups,
} from '../config/constants.js';
import { getApproximateZonePoint, toApproximateDistanceKm } from '../utils/geo.js';

/**
 * Query nearby compatible and available donors using MongoDB 2dsphere $geoNear.
 */
async function queryDonorsWithinRadius({
  coordinates,
  radiusKm,
  compatibleGroups,
  excludeUserId = null,
  requireNotificationOptIn = false,
}) {
  const maxDistanceMeters = radiusKm * 1000;

  const matchQuery = {
    bloodGroup: { $in: compatibleGroups },
    availability: 'available',
    locationConsentGiven: true,
    'location.coordinates': { $ne: [0, 0] },
  };

  if (excludeUserId) {
    matchQuery.userId = { $ne: excludeUserId };
  }

  if (requireNotificationOptIn) {
    matchQuery['privacySettings.allowEmergencyNotifications'] = true;
  }

  const pipeline = [
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates,
        },
        distanceField: 'distanceMeters',
        maxDistance: maxDistanceMeters,
        spherical: true,
        query: matchQuery,
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $match: {
        'user.accountStatus': ACCOUNT_STATUS.ACTIVE,
      },
    },
    { $sort: { distanceMeters: 1 } },
    { $limit: 50 },
  ];

  return DonorProfile.aggregate(pipeline);
}

/**
 * Sanitize donor record to enforce location & contact privacy.
 * Exact coordinates are NEVER returned to receivers or public callers.
 */
export function formatSanitizedDonorMatch(donorDoc, acceptedDonorUserIds = new Set()) {
  const exactKm = Number(((donorDoc.distanceMeters || 0) / 1000).toFixed(2));
  const approximateDistanceKm = toApproximateDistanceKm(exactKm);
  const donorUserIdStr = donorDoc.user._id.toString();
  const hasAccepted = acceptedDonorUserIds.has(donorUserIdStr);
  const hidePhone = donorDoc.privacySettings?.hidePhoneUntilAccepted !== false;

  return {
    donorProfileId: donorDoc._id,
    donorUserId: donorDoc.user._id,
    name: donorDoc.user.name,
    city: donorDoc.user.city || '',
    bloodGroup: donorDoc.bloodGroup,
    availability: donorDoc.availability,
    verificationStatus: donorDoc.verificationStatus,
    totalDonations: donorDoc.totalDonations || 0,
    lastAvailabilityUpdate: donorDoc.lastAvailabilityUpdate,
    approximateDistanceKm,
    approximateZoneCoordinates: getApproximateZonePoint(
      donorDoc.location?.coordinates,
      donorUserIdStr
    ),
    phone: hasAccepted || !hidePhone ? donorDoc.user.phone : null,
    contactShared: hasAccepted || !hidePhone,
    hasAccepted,
  };
}

/**
 * Find matching donors with progressive search radius expansion (5 km -> 10 km -> 20 km).
 */
export async function findMatchingDonors({
  bloodGroup,
  bloodComponent = 'WHOLE_BLOOD',
  hospitalCoordinates,
  requestedRadiusKm = 5,
  allowAutoExpand = true,
  excludeUserId = null,
  acceptedDonorUserIds = new Set(),
  requireNotificationOptIn = false,
}) {
  const compatibleGroups = getCompatibleDonorGroups(bloodGroup, bloodComponent);
  const clampedStartRadius = Math.min(
    Math.max(Number(requestedRadiusKm) || 5, 1),
    MAX_SEARCH_RADIUS_KM
  );

  const candidateTiers = [clampedStartRadius];
  if (allowAutoExpand) {
    for (const tier of SEARCH_RADIUS_TIERS_KM) {
      if (tier > clampedStartRadius && !candidateTiers.includes(tier)) {
        candidateTiers.push(tier);
      }
    }
  }

  let matchedDocs = [];
  let effectiveRadius = clampedStartRadius;
  let radiusAutoExpanded = false;

  for (let i = 0; i < candidateTiers.length; i += 1) {
    const currentRadius = candidateTiers[i];
    matchedDocs = await queryDonorsWithinRadius({
      coordinates: hospitalCoordinates,
      radiusKm: currentRadius,
      compatibleGroups,
      excludeUserId,
      requireNotificationOptIn,
    });
    effectiveRadius = currentRadius;
    if (i > 0) {
      radiusAutoExpanded = true;
    }
    if (matchedDocs.length >= MIN_CANDIDATES_THRESHOLD) {
      break;
    }
  }

  const donors = matchedDocs.map((doc) =>
    formatSanitizedDonorMatch(doc, acceptedDonorUserIds)
  );

  return {
    donors,
    compatibleBloodGroups: compatibleGroups,
    bloodComponent,
    bloodComponentLabel: BLOOD_COMPONENT_LABELS[bloodComponent] || bloodComponent,
    requestedRadiusKm: clampedStartRadius,
    effectiveRadius,
    radiusAutoExpanded,
    totalMatched: donors.length,
    medicalAdvisory: MEDICAL_DISCLAIMER,
  };
}
