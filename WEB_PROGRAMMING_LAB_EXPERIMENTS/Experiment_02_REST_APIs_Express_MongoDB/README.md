# Experiment 02: Building REST APIs with Express.js & MongoDB

## 1. Experiment Number and Title
**Experiment 02:** Building REST APIs with Express.js & MongoDB

## 2. Aim
To design and implement a RESTful API using Express.js and MongoDB supporting full CRUD (Create, Read, Update, Delete) operations for Blood Donor records, and verify all endpoints using an API test client and Postman collection.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- npm v10+
- Express.js (`^4.21.2`)
- Mongoose (`^8.10.0`) & MongoDB (Local / Atlas / In-Memory MongoDB)
- Postman or Node `fetch` API test script

## 4. Algorithm
1. Initialize an Express application and configure JSON body parsing (`express.json()`) and CORS middleware.
2. Connect Express to MongoDB using Mongoose (`config/db.js`).
3. Define a `Donor` Mongoose schema with validation rules (`name`, `bloodGroup`, `city`, `phone`, `available`).
4. Implement REST routes in `routes/donorRoutes.js`:
   - `GET /api/donors` to retrieve all donor documents (`200 OK`).
   - `GET /api/donors/:id` to retrieve a single donor by ID (`200 OK` / `404 Not Found`).
   - `POST /api/donors` to insert a new donor document (`201 Created` / `400 Bad Request`).
   - `PUT /api/donors/:id` to update an existing donor (`200 OK` / `404 Not Found`).
   - `DELETE /api/donors/:id` to delete a donor (`200 OK` / `404 Not Found`).
5. Start the Express server on port `5002` and test all CRUD endpoints using `scripts/testCrud.js` or `postman_collection.json`.

## 5. Program
- Server entry point: [server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/server.js)
- Database config: [config/db.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/config/db.js)
- Mongoose model: [models/Donor.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/models/Donor.js)
- REST routes: [routes/donorRoutes.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/routes/donorRoutes.js)
- API verification script: [scripts/testCrud.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/scripts/testCrud.js)
- Postman collection: [postman_collection.json](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/postman_collection.json)

### Independent Execution Steps
1. Copy `.env.example` to `.env` (optional; defaults to port `5002` and in-memory MongoDB).
2. Install dependencies and start the server:
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB
npm install
npm run dev
```
3. In a second terminal, run the CRUD test client:
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB
npm run test:api
```

## 6. Sample Input
`POST /api/donors` JSON body:
```json
{
  "name": "Karthik Rajan",
  "bloodGroup": "B+",
  "city": "Madurai",
  "phone": "9988776655",
  "available": true
}
```
`PUT /api/donors/:id` JSON body:
```json
{
  "city": "Trichy",
  "available": false
}
```

## 7. Sample Output
- `GET /api/donors` returned HTTP `200` with 2 seeded donors.
- `POST /api/donors` returned HTTP `201` (`"Donor created successfully"`).
- `GET /api/donors/:id` returned HTTP `200` with the created donor.
- `PUT /api/donors/:id` returned HTTP `200` updating `city` to `"Trichy"` and `available` to `false`.
- `DELETE /api/donors/:id` returned HTTP `200` (`"Donor deleted successfully"`), and subsequent `GET` returned HTTP `404`.
- Actual terminal log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/output/terminal_output.txt)
- Browser GET endpoint screenshot: [output/api_browser_output.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_02_REST_APIs_Express_MongoDB/output/api_browser_output.png)

## 8. Result
The RESTful API with Express.js and MongoDB supporting `GET`, `POST`, `PUT`, and `DELETE` operations was implemented, executed independently, and verified successfully.
