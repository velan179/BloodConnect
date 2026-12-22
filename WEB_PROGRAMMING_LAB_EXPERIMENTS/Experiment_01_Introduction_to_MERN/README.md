# Experiment 01: Introduction to MERN Stack

## 1. Experiment Number and Title
**Experiment 01:** Introduction to MERN Stack

## 2. Aim
To create a basic full-stack MERN (MongoDB, Express.js, React.js, Node.js) application where a React frontend fetches and displays a live message stored in MongoDB through an Express.js REST API.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- npm v10+
- MongoDB (Local / MongoDB Atlas / In-Memory MongoDB via `mongodb-memory-server`)
- Express.js (`^4.21.2`), Mongoose (`^8.10.0`)
- React (`^18.3.1`), Vite (`^6.2.0`)

## 4. Algorithm
1. Create separate `backend/` and `frontend/` directories.
2. In `backend/`, configure Express, CORS, and MongoDB connection (`config/db.js`).
3. Create a `Greeting` Mongoose model (`models/Greeting.js`) to store a welcome message in MongoDB.
4. Define `GET /api/health` and `GET /api/message` endpoints in `server.js` to return database status and the MongoDB message.
5. In `frontend/`, create a React component (`src/App.jsx`) using `useState` and `useEffect` to fetch `/api/message` and `/api/health` from Express and display the response in the browser.
6. Run the backend on port `5001` and the frontend on port `5181`, then verify the output in the browser.

## 5. Program
- Backend server: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/backend/server.js)
- Backend DB connection: [backend/config/db.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/backend/config/db.js)
- Mongoose schema: [backend/models/Greeting.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/backend/models/Greeting.js)
- Frontend React App: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/frontend/src/App.jsx)

### Independent Execution Steps
Terminal 1 (Backend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/backend
npm install
npm run dev
```
Terminal 2 (Frontend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/frontend
npm install
npm run dev
```
Open `http://localhost:5181` in the browser.

## 6. Sample Input
- HTTP Request triggered automatically by React on load (and on clicking **Refresh Message from Backend**):
  - `GET http://localhost:5001/api/health`
  - `GET http://localhost:5001/api/message`

## 7. Sample Output
- Backend prints:
  - `[MongoDB] Connected (In-Memory MongoDB): test`
  - `[Express] Server running at http://localhost:5001`
- Browser displays:
  - **Title:** `BloodConnect MERN Lab - Experiment 01`
  - **Message:** `Hello from Express.js & MongoDB! Your MERN Stack application is connected.`
  - **MongoDB Status:** `Connected (DB: test)`
- Terminal & API output: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/output/terminal_output.txt)
- Browser screenshot: [output/browser_output.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_01_Introduction_to_MERN/output/browser_output.png)

## 8. Result
The basic MERN stack application was created, connected to MongoDB through Express.js, and verified in the React frontend successfully.
