# BloodConnect System Architecture Guide

This document explains the architectural choices behind BloodConnect for beginners and future contributors.

## 1. High-Level Architecture

BloodConnect follows a **decoupled client-server architecture**:
- **Frontend (`frontend/`)**: React + Vite Single Page Application (SPA) styled with Tailwind CSS. It handles presentation, form inputs, map rendering (Leaflet + OpenStreetMap), and listens for real-time events via Socket.IO.
- **Backend (`backend/`)**: Node.js + Express REST API and Socket.IO server. All business logic (matching algorithms, compatibility tables, duplicate acceptance locks, privacy filtering, and authentication) resides here so that a future **Flutter mobile app** can connect to the exact same API and database without duplicating rules.
- **Database (`MongoDB`)**: Stores GeoJSON `Point` coordinates with `2dsphere` indexes for sub-second radius queries.

## 2. MongoDB Collections & Geospatial Indexing

1. **`users`**: Core authentication identity (`name`, `email`, `phone`, `passwordHash`, `role`, `accountStatus`, `fcmToken`).
2. **`donorprofiles`**: Blood group, availability, `location` (GeoJSON Point `[lng, lat]`) with a `2dsphere` index, `locationConsentGiven`, `privacySettings`, `verificationStatus`.
3. **`hospitals`**: Verified hospital directory with `2dsphere` indexed `location`.
4. **`bloodrequests`**: Receiver's emergency request (`bloodGroup`, `bloodComponent`, `unitsRequired`, `unitsFulfilled`, `hospitalLocation` with `2dsphere` index, `searchRadius`, `effectiveRadius`, `donorResponses`).
5. **`donations`**: Tracks donor acceptances and completions, with a compound unique index on `{ donorUserId, requestId }` to prevent duplicate acceptances at the database level.
6. **`notifications`**: Persistent notification inbox synced with Socket.IO.
7. **`accountreports`**: Flagged user reports reviewed by administrators.

## 3. Location-Based Donor Matching (`backend/services/matchingService.js`)

1. Determines compatible donor blood groups based on **both** `bloodGroup` and `bloodComponent` (`WHOLE_BLOOD`, `PRBC`, `PLATELETS`, `PLASMA`).
2. Queries `DonorProfile` using MongoDB `$geoNear` filtered to `availability: "available"`, `locationConsentGiven: true`, and active user accounts.
3. Searches the initial radius (`5 km`). If fewer than 3 candidates are found and `allowAutoExpand` is enabled, it automatically widens to `10 km` and then `20 km`.
4. Sanitizes every matched donor object before returning it:
   - Exact coordinates are replaced with a ~400m privacy-offset coordinate (`getApproximateZonePoint`).
   - Exact distance is rounded up to approximate 0.5 km increments (`toApproximateDistanceKm`).
   - Phone numbers remain `null` until the donor explicitly accepts that request.

## 4. Real-Time Security (`backend/socket/socketManager.js`)

- Every Socket.IO handshake validates the caller's JWT token via middleware.
- Users are placed exclusively into their own room (`user:<userId>`).
- Attempts to join another user's room via `room:join` are explicitly blocked.
