# Experiment 09: Advanced Data Operations with MongoDB

## 1. Experiment Number and Title
**Experiment 09:** Advanced Data Operations with MongoDB

## 2. Aim
To implement advanced MongoDB operations—filtering, regex searching, multi-field sorting, aggregation pipelines (`$match`, `$group`, `$sort`), pagination (`skip`, `limit`), and update/delete actions—with a React + Express interface.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Backend: Express.js (`^4.21.2`), Mongoose (`^8.10.0`), CORS (`^2.8.5`)
- Frontend: React (`^18.3.1`), Axios (`^1.7.9`), Vite (`^6.2.0`)

## 4. Algorithm
1. Create a `DonorRecord` Mongoose schema (`backend/models/DonorRecord.js`) and seed 10 donor documents across multiple cities and blood groups.
2. Implement `GET /api/donors` supporting query parameters `search`, `bloodGroup`, `available`, `sortBy`, `order`, `page`, and `limit` using Mongoose `.find(filter).sort(...).skip(...).limit(...)`.
3. Implement `GET /api/donors/analytics` using `DonorRecord.aggregate()` with `$match`, `$group` (`$sum`, `$avg`, `$cond`), and `$sort` to compute blood group totals.
4. Implement `PUT /api/donors/:id` (toggle availability) and `DELETE /api/donors/:id` (remove donor record).
5. Build a React UI (`frontend/src/App.jsx`) displaying aggregation summary cards, search/filter/sort controls, paginated donor table (`limit=5`), and Update/Delete buttons.

## 5. Program
- Backend server: [backend/server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/backend/server.js)
- DonorRecord model: [backend/models/DonorRecord.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/backend/models/DonorRecord.js)
- React UI: [frontend/src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/frontend/src/App.jsx)

### Independent Execution Steps
Terminal 1 (Backend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/backend
npm install
npm run dev
```
Terminal 2 (Frontend):
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/frontend
npm install
npm run dev
```
Open `http://localhost:5189` in the browser.

## 6. Sample Input
- Aggregation query: `GET /api/donors/analytics`
- Paginated query: `GET /api/donors?page=1&limit=5`
- Search filter in UI: type `Chennai` in search box.

## 7. Sample Output
- Aggregation cards show grouped counts (e.g., `O+`: 3 donors, 22 total donations; `A+`: 2 donors, 5 total donations).
- Initial table displays page `1` of `2` (5 of 10 records sorted by donations descending).
- Searching `Chennai` dynamically filters to 4 matching records (`Ananya Verma`, `Arjun Kumar`, `Meera Krishnan`, `Harishankar M`) on page `1` of `1`.
- Initial view screenshot: [output/initial_view.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/output/initial_view.png)
- Filtered view screenshot: [output/filtered_view.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/output/filtered_view.png)
- Terminal & API log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_09_Advanced_MongoDB_Operations/output/terminal_output.txt)

## 8. Result
Filtering, searching, sorting, MongoDB aggregation pipelines, pagination, and update/delete operations were implemented and verified successfully.
