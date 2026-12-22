# Experiment 10: Deployment of MERN Application on Cloud

## 1. Experiment Number and Title
**Experiment 10:** Deployment of MERN Application on Cloud

## 2. Aim
To prepare a MERN stack application for cloud production by configuring environment variables, building the React production bundle (`dist/`), hardening the Express backend (`helmet`, CORS, `/api/health`), configuring MongoDB Atlas, and verifying the production build locally prior to cloud deployment.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Backend: Express.js (`^4.21.2`), Mongoose (`^8.10.0`), Helmet (`^8.0.0`), CORS (`^2.8.5`), Dotenv (`^16.4.7`)
- Frontend: React (`^18.3.1`), Axios (`^1.7.9`), Vite (`^6.2.0`)
- Cloud Platforms (for external hosting): MongoDB Atlas, Render/Railway (Backend), Vercel/Netlify (Frontend)

## 4. Algorithm
1. Configure `.env.example` files for backend (`PORT`, `NODE_ENV`, `MONGODB_URI`, `CLIENT_URL`, `SERVE_STATIC`) and frontend (`VITE_API_URL`) without committing secrets.
2. Harden the Express backend (`backend/server.js`) with `helmet()`, environment-driven `cors()`, `/api/health` readiness endpoint, and optional static serving of `frontend/dist/`.
3. Include `frontend/vercel.json` SPA rewrite rules (`/(.*) -> /index.html`).
4. Build the React frontend for production using `npm run build` (`vite build`) to generate `frontend/dist/`.
5. Start the Express backend in production mode (`npm start`) and verify `/api/health`, `/api/deployment-status`, and the served production React bundle.
6. Follow the MongoDB Atlas, Render, and Vercel deployment steps below when deploying to live cloud accounts.

## 5. Program
- Production backend: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/backend/server.js)
- Backend env template: [backend/.env.example](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/backend/.env.example)
- Frontend app: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/frontend/src/App.jsx)
- Vercel SPA config: [frontend/vercel.json](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/frontend/vercel.json)

### Local Production Build & Verification Commands
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/frontend
npm install
npm run build
```
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/backend
npm install
npm start
```
Open `http://localhost:5010` to verify the production bundle and `/api/health`.

### MongoDB Atlas & Cloud Deployment Guide
1. **MongoDB Atlas Configuration:**
   - Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Under **Database Access**, create a username and strong password.
   - Under **Network Access**, allow your server IP (or `0.0.0.0/0` for Render/Railway dynamic IPs).
   - Copy the connection string: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bloodconnect_prod?retryWrites=true&w=majority`.
2. **Backend Deployment (Render / Railway):**
   - Create a Web Service pointing to `backend/`, build command `npm install`, start command `npm start`.
   - Set environment variables: `NODE_ENV=production`, `USE_IN_MEMORY_DB=false`, `MONGODB_URI=<atlas-uri>`, `CLIENT_URL=https://<your-vercel-app>.vercel.app`, `SERVE_STATIC=false`.
3. **Frontend Deployment (Vercel / Netlify):**
   - Import the repo with root directory `frontend/`, build command `npm run build`, output directory `dist`.
   - Set `VITE_API_URL=https://<your-render-backend>.onrender.com`.
   - `frontend/vercel.json` handles SPA client-side routing.

> **Verification Scope Note:** Local production build (`vite build`), Express production serving (`npm start` on port `5010`), and `/api/health` + MongoDB connectivity have been executed and verified locally. Live external cloud hosting (MongoDB Atlas / Render / Vercel) requires user cloud credentials and has not been deployed externally.

## 6. Sample Input
- Build command: `npm run build` inside `frontend/`
- Production health request: `GET http://localhost:5010/api/health`

## 7. Sample Output
- `vite build` generated `dist/index.html` (`0.43 kB`), `dist/assets/index-DY1rjbyw.css` (`0.86 kB`), and `dist/assets/index-DGRjTVy7.js` (`205.80 kB`) in `1.16s`.
- `GET /api/health` returned `{"success":true,"environment":"production","database":"Connected",...}`.
- Production bundle screenshot: [output/production_build.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/output/production_build.png)
- Terminal & build log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_10_MERN_Cloud_Deployment/output/terminal_output.txt)

## 8. Result
The MERN application was prepared for cloud deployment, built for production, and verified locally in production mode, with complete step-by-step cloud deployment instructions for MongoDB Atlas, Render, and Vercel.
