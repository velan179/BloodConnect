# BloodConnect API & Socket.IO Documentation
*(Designed for React Web & Future Flutter Android/iOS Integration)*

## Base URLs
- **REST API Base**: `http://localhost:5000/api` (or `https://<your-domain>/api`)
- **Socket.IO Server**: `http://localhost:5000` (or `https://<your-domain>`)

---

## Standard JSON Response Envelope

Every REST endpoint returns a consistent JSON structure so both React and Flutter models can parse responses uniformly:

### Success Response
```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

---

## Authentication Header

Protected routes require a JWT Bearer token:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Register a new `donor` or `receiver` (public registration cannot assign `admin`).
- **Body**:
  ```json
  {
    "name": "Aarav Mehta",
    "email": "aarav@example.com",
    "phone": "+91 98765 43210",
    "password": "Password123",
    "role": "donor",
    "city": "Bengaluru",
    "bloodGroup": "O+",
    "coordinates": [77.6195, 12.9312],
    "locationConsentGiven": true
  }
  ```
- **Response (`201 Created`)**: `{ token, user, donorProfile }`

### `POST /api/auth/login`
- **Body**: `{ "email": "...", "password": "..." }`
- **Response (`200 OK`)**: `{ token, user, donorProfile }`

### `GET /api/auth/me` *(Protected)*
Returns current authenticated `user` and `donorProfile`.

### `PUT /api/auth/fcm-token` *(Protected — Flutter Mobile Push Hook)*
- **Body**: `{ "fcmToken": "<firebase_device_token>" }`

---

## 2. Public Endpoints

- `GET /api/health` — Service health check.
- `GET /api/public/stats` — Live database counts (`totalUsers`, `totalDonors`, `availableDonors`, `activeRequests`, `fulfilledRequests`, `totalHospitals`, `containsDemoData`).
- `GET /api/public/hospitals` — List verified hospitals with GeoJSON coordinates.
- `POST /api/public/contact` — Submit contact inquiry (`name`, `email`, `subject`, `message`).

---

## 3. Donor Endpoints *(Protected: `role = donor`)*

- `GET /api/donors/profile` — Get donor's `user` and `donorProfile`.
- `PUT /api/donors/profile` — Update name, phone, city, bloodGroup, `coordinates` (`[lng, lat]`), `locationConsentGiven`, `medicalNotes`, `privacySettings`.
- `PUT /api/donors/availability` — Body: `{ "availability": "available" | "unavailable" | "cooldown" }`.
- `GET /api/donors/nearby-requests?radiusKm=25` — Returns active requests within radius filtered for blood component compatibility with this donor, showing `approximateDistanceKm`.
- `POST /api/donors/requests/:requestId/respond` — Body: `{ "decision": "accepted" | "rejected", "note": "" }`. Prevents duplicate acceptance (`409 Conflict`).
- `GET /api/donors/history` — Returns `donations` and `respondedRequests`.

---

## 4. Blood Request & Matching Endpoints *(Protected: `role = receiver` or `admin`)*

- `GET /api/requests/search-donors?bloodGroup=O+&bloodComponent=PRBC&lng=77.62&lat=12.93&radiusKm=5&autoExpand=true`
  - Previews compatible donors sorted by distance with privacy-offset zone coordinates and `approximateDistanceKm` (phone numbers hidden).
- `POST /api/requests`
  - Body:
    ```json
    {
      "bloodGroup": "O+",
      "bloodComponent": "PRBC",
      "unitsRequired": 2,
      "hospitalId": null,
      "hospitalName": "City Medical Center",
      "hospitalAddress": "Koramangala, Bengaluru",
      "hospitalCoordinates": [77.6212, 12.9295],
      "urgency": "critical",
      "searchRadius": 5,
      "allowAutoExpand": true,
      "notes": "Report to 2nd Floor Blood Bank"
    }
    ```
  - Automatically runs progressive search (`5 km -> 10 km -> 20 km`), saves `BloodRequest`, and dispatches `Notifications` + Socket.IO events to matched donors.
- `GET /api/requests` — Lists requests created by receiver (or all requests for admin).
- `GET /api/requests/:id` — Detailed request + donor responses (unlocks `donorPhone` only when `status === "accepted"`).
- `PUT /api/requests/:id/status` — Body: `{ "status": "open" | "matching" | "partially_fulfilled" | "fulfilled" | "cancelled" | "expired" }`.
- `GET /api/requests/:id/donors?radiusKm=10&autoExpand=false` — Re-queries compatible donors for a request when receiver changes search radius manually.

---

## 5. Notification & Reporting Endpoints *(Protected)*

- `GET /api/notifications` — Returns `{ notifications, unreadCount }`.
- `PUT /api/notifications/:id/read` — Mark single notification as read.
- `PUT /api/notifications/read-all` — Mark all notifications as read.
- `POST /api/reports` — Report an account (`reportedUserId`, `reason`, `details`).

---

## 6. Administrator Endpoints *(Protected: `role = admin`)*

- `GET /api/admin/dashboard` — Platform KPIs, blood group distribution, request status breakdown, recent requests.
- `GET /api/admin/users?role=&search=` — List users.
- `PUT /api/admin/users/:id/status` — `{ "accountStatus": "active" | "suspended" | "pending" }`.
- `GET /api/admin/donors?bloodGroup=` — List donor profiles.
- `PUT /api/admin/donors/:id/verification` — `{ "verificationStatus": "pending" | "verified" | "unverified" }`.
- `GET /api/admin/requests` — List all emergency blood requests.
- `GET /api/admin/hospitals` / `POST /api/admin/hospitals` / `PUT /api/admin/hospitals/:id` / `DELETE /api/admin/hospitals/:id`.
- `GET /api/admin/reports` / `PUT /api/admin/reports/:id`.

---

## 7. Socket.IO Real-Time Protocol

### Connection (React & Flutter `socket_io_client`)
Pass the JWT token in the connection handshake:
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: '<jwt_token>' },
  transports: ['websocket', 'polling']
});
```

### Private Rooms & Authorization
- Upon JWT verification, the server automatically joins the socket to `user:<userId>` (and `role:admin` if admin).
- Any client attempt to join another user's `user:<otherId>` room is rejected with `Forbidden`.

### Server-Emitted Events
- `socket:connected`: `{ userId, role, room }`
- `notification:new`: `{ id, recipientId, relatedRequestId, type, title, message, metadata, isRead, createdAt }`
- `request:updated`: `{ requestId, status, unitsFulfilled, unitsRequired }`
- `admin:request_created`: Summary sent to `role:admin` room.
- `admin:report_created`: Summary sent to `role:admin` room.
