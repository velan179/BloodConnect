# BloodConnect
### Real-Time Location-Based Emergency Blood Donor and Receiver Connection System

BloodConnect is a full-stack emergency blood coordination platform built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, **Socket.IO**, **MongoDB + Mongoose (`2dsphere` geospatial indexes)**, and **Leaflet + OpenStreetMap**.

> **Clinical Safety Notice:** BloodConnect is an emergency coordination and communication system only. Final donor eligibility screening, ABO/Rh confirmation, infectious disease testing, crossmatching, and transfusion decisions must always be performed by qualified blood bank and medical professionals.

---

## 1. Key Features

- **Role-Based Portals**:
  - **Blood Donor**: Register/login, consent-based location sharing, availability management (`available`, `unavailable`, `cooldown`), blood group & privacy controls, real-time nearby request alerts, one-tap accept/reject (with duplicate prevention), notification inbox, and donation history.
  - **Blood Receiver**: Register/login, create emergency requests with hospital map pinning or verified hospital selection, blood component selection (`Whole Blood`, `PRBC`, `Platelets`, `FFP`), progressive radius search (`5 km → 10 km → 20 km`) with manual override, interactive donor zone map, live request tracking, and history.
  - **Administrator**: Protected portal for user management, donor verification, hospital directory CRUD, emergency request monitoring, reported account review, and platform analytics.
- **Location Privacy**: Exact donor coordinates and phone numbers are never exposed publicly. Receivers see only approximate distance (`~km`) and privacy-offset map zones until a donor voluntarily accepts a request.
- **Future Flutter Mobile Readiness**: All business logic, blood compatibility rules, matching, and real-time notifications live in the decoupled REST + Socket.IO backend.

---

## 2. Project Structure

```text
BloodConnect/
├── backend/
│   ├── config/          # MongoDB connection & blood compatibility constants
│   ├── controllers/     # Request handlers for auth, donor, request, admin, public
│   ├── middleware/      # JWT auth, RBAC, rate limiting, validation, error handler
│   ├── models/          # Mongoose schemas (User, DonorProfile, BloodRequest, Hospital, Notification, Donation, AccountReport)
│   ├── routes/          # Express REST route definitions
│   ├── services/        # Geospatial matching engine, notifications, demo seed service
│   ├── socket/          # Authenticated Socket.IO server & private user rooms
│   ├── tests/           # Automated integration & security test suite
│   ├── utils/           # Geo distance helpers, standard API envelope, CLI seeder
│   ├── app.js           # Express app setup
│   └── server.js        # HTTP + Socket.IO entrypoint
├── frontend/
│   └── src/
│       ├── api/         # Axios client with JWT interceptor
│       ├── components/  # Reusable UI, layouts, and Leaflet OpenStreetMap components
│       ├── context/     # AuthContext & SocketContext
│       ├── pages/       # Public, Donor, Receiver, and Admin pages
│       └── utils/       # Frontend constants & compatibility reference
├── docs/
│   ├── API_DOCUMENTATION.md  # REST & Socket.IO contracts for Web + Flutter
│   └── ARCHITECTURE.md       # System & database architecture guide
└── package.json
```

---

## 3. Prerequisites

- **Node.js** v20+ (tested on Node v24.16.0)
- **npm** v10+
- **MongoDB Atlas** cluster (or local MongoDB) — *Note: for quick beginner testing without setting up MongoDB Atlas first, `backend/.env` is pre-configured with `USE_IN_MEMORY_DB=true`.*

---

## 4. Installation & Local Setup

### Step 1: Install Dependencies
From the root `BloodConnect/` directory:
```bash
npm run install:all
```
*(Or install individually: `npm --prefix backend install` and `npm --prefix frontend install`)*

### Step 2: Configure Environment Variables

#### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` (already created for local dev):
- **Quick Demo Mode (No external DB needed)**: Keep `USE_IN_MEMORY_DB=true`. The server automatically starts an in-memory MongoDB instance and seeds clearly labelled demo accounts on boot.
- **MongoDB Atlas Mode (Persistent Production/Dev DB)**:
  1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
  2. Allow your IP address in **Network Access** and create a database user in **Database Access**.
  3. Set `USE_IN_MEMORY_DB=false` and set `MONGODB_URI` to your Atlas connection string:
     ```env
     MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bloodconnect?retryWrites=true&w=majority
     ```
  4. Replace `JWT_SECRET` with a strong random secret string.
  5. Optional: Run `npm run seed` once to populate sample hospitals and demo accounts into Atlas.

#### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` (already created for local dev):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 5. Running the Application

Open **two terminal windows** in the `BloodConnect` folder:

**Terminal 1 — Start Backend (API + Socket.IO on port 5000):**
```bash
npm run dev:backend
```

**Terminal 2 — Start Frontend (React + Vite on port 5173):**
```bash
npm run dev:frontend
```

Then open **http://localhost:5173** in your browser.

---

## 6. Sample Demonstration Accounts (Testing Mode Only)

When seeded (`USE_IN_MEMORY_DB=true` or `npm run seed`), you can sign in using these clearly labelled demo accounts (or register your own account on `/register`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Donor (O+)** | `donor.opos@bloodconnect.demo` | `DonorDemo@123` |
| **Donor (O-)** | `donor.oneg@bloodconnect.demo` | `DonorDemo@123` |
| **Receiver** | `receiver@bloodconnect.demo` | `ReceiverDemo@123` |
| **Administrator** | `admin@bloodconnect.demo` | `AdminDemo@123` |

---

## 7. Running Automated Tests & Production Build

Run backend integration, geospatial matching, Socket.IO authorization, and security tests:
```bash
npm run test:backend
```

Build the frontend for production:
```bash
npm run build:frontend
```

---

## 8. Deployment Guide

1. **Backend (Render / Railway / Fly.io / VPS)**:
   - Deploy `backend/` with start command `npm start`.
   - Set environment variables: `NODE_ENV=production`, `PORT`, `MONGODB_URI`, `USE_IN_MEMORY_DB=false`, `JWT_SECRET`, and `CLIENT_URL=https://your-frontend-domain.com`.
2. **Frontend (Vercel / Netlify / Cloudflare Pages)**:
   - Set root directory to `frontend/`, build command `npm run build`, output directory `dist`.
   - Set `VITE_API_URL=https://your-backend-domain.com/api` and `VITE_SOCKET_URL=https://your-backend-domain.com`.
   - Configure SPA rewrite (`/* -> /index.html`).
3. **Future Flutter Mobile App**:
   - Point Flutter's HTTP client (`dio` / `http`) and `socket_io_client` to the same deployed backend URLs. See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).
