# Experiment 06: Connecting Frontend with Backend (Full-Stack Application)

## 1. Experiment Number and Title
**Experiment 06:** Connecting Frontend with Backend (Full-Stack Application)

## 2. Aim
To connect a React frontend to an Express.js + MongoDB backend using Axios (`axios`), submit blood request data from a React form to MongoDB, and dynamically display retrieved records in the UI.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Backend: Express.js (`^4.21.2`), Mongoose (`^8.10.0`), CORS (`^2.8.5`)
- Frontend: React (`^18.3.1`), Axios (`^1.7.9`), Vite (`^6.2.0`)

## 4. Algorithm
1. Create an Express server (`backend/server.js`) connected to MongoDB with a `BloodRequest` Mongoose schema.
2. Implement `GET /api/requests` to fetch all blood requests sorted by newest first, and `POST /api/requests` to validate and save new requests.
3. Configure CORS on the Express backend to allow requests from the React dev server (`http://localhost:5186`).
4. In the React frontend (`frontend/src/App.jsx`), use `axios.get()` inside `useEffect` to load stored requests on page load.
5. On form submission, send a `POST` request using `axios.post()`, show a confirmation message, and re-fetch `/api/requests` so the new record appears dynamically.

## 5. Program
- Backend server: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/backend/server.js)
- Mongoose model: [backend/models/BloodRequest.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/backend/models/BloodRequest.js)
- React Axios frontend: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/frontend/src/App.jsx)

### Independent Execution Steps
Terminal 1 (Backend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/backend
npm install
npm run dev
```
Terminal 2 (Frontend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/frontend
npm install
npm run dev
```
Open `http://localhost:5186` in the browser.

## 6. Sample Input
Submit the React form with:
- Patient Name: `Suresh Babu`
- Hospital Name: `Kauvery Hospital, Chennai`
- Blood Group: `O+`
- Units Required: `2`
- Urgency Level: `Urgent`

## 7. Sample Output
- Backend saves the record in MongoDB (`POST /api/requests` -> `201 Created`).
- UI displays `"Blood request saved to MongoDB successfully"` and immediately updates **Live MongoDB Blood Requests (3)** with `Suresh Babu` at the top.
- Browser screenshot: [output/browser_output.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/output/browser_output.png)
- Terminal & API log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_06_Frontend_Backend_Integration/output/terminal_output.txt)

## 8. Result
The full-stack React + Axios + Express + MongoDB integration was implemented, executed independently, and verified for both form submission and dynamic data retrieval.
