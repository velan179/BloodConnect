# Experiment 08: Integrating MongoDB with React for Data Display

## 1. Experiment Number and Title
**Experiment 08:** Integrating MongoDB with React for Data Display

## 2. Aim
To connect a React frontend to an Express.js + MongoDB backend API, retrieve MongoDB hospital blood bank records, handle loading and error states cleanly, and display the records in both Table and Card layouts.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Backend: Express.js (`^4.21.2`), Mongoose (`^8.10.0`), CORS (`^2.8.5`)
- Frontend: React (`^18.3.1`), Axios (`^1.7.9`), Vite (`^6.2.0`)

## 4. Algorithm
1. Define a `Hospital` schema in MongoDB (`backend/models/Hospital.js`) storing `name`, `city`, `phone`, `bloodBankAvailable`, `availableUnitsOPlus`, `availableUnitsONeg`, and `verified`.
2. Seed sample hospital records on startup and expose `GET /api/hospitals` in `backend/server.js`.
3. In React (`frontend/src/App.jsx`), manage `hospitals`, `viewMode` (`'table'` | `'card'`), `loading`, and `error` states via `useState`.
4. Fetch data inside `useEffect` using `axios.get()`, setting `loading = true` before the request and handling failures cleanly in `catch`.
5. Render a loading indicator during fetch, an error alert on failure, or the MongoDB records in either a structured HTML `<table>` or a responsive card grid depending on `viewMode`.

## 5. Program
- Backend server: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/backend/server.js)
- Hospital model: [backend/models/Hospital.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/backend/models/Hospital.js)
- React data display UI: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/frontend/src/App.jsx)

### Independent Execution Steps
Terminal 1 (Backend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/backend
npm install
npm run dev
```
Terminal 2 (Frontend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/frontend
npm install
npm run dev
```
Open `http://localhost:5188` in the browser.

## 6. Sample Input
- `GET http://localhost:5008/api/hospitals` (normal retrieval)
- Click **Card View** to toggle layout; click **Test Error State** (`?simulateError=true`) to verify error handling.

## 7. Sample Output
- Table View displays 4 hospitals (`Apollo Speciality Hospital`, `Kauvery Hospital`, `Meenakshi Mission Hospital`, `PSG Institute of Medical Sciences`) with O+ and O- stock counts.
- Card View displays the same MongoDB records in a 3-column card grid.
- Error State displays `"Error Fetching Data: Simulated server error while querying MongoDB."`.
- Table View screenshot: [output/table_view.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/output/table_view.png)
- Card View screenshot: [output/card_view.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/output/card_view.png)
- Error State screenshot: [output/error_state.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/output/error_state.png)
- Terminal & API log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_08_MongoDB_Data_Display/output/terminal_output.txt)

## 8. Result
MongoDB records were retrieved through Express.js and rendered in React with loading states, error handling, and both table and card layouts.
