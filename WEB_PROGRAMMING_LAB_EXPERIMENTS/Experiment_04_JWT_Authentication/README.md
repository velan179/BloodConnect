# Experiment 04: User Authentication with JWT

## 1. Experiment Number and Title
**Experiment 04:** User Authentication with JWT

## 2. Aim
To implement secure user registration and login using Express.js, MongoDB, `bcryptjs` password hashing, and JSON Web Tokens (`jsonwebtoken`), and enforce access control on protected routes.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- Express.js (`^4.21.2`), Mongoose (`^8.10.0`)
- `bcryptjs` (`^2.4.3`)
- `jsonwebtoken` (`^9.0.2`)

## 4. Algorithm
1. Define a `User` schema in MongoDB (`models/User.js`) storing `name`, `email`, `passwordHash`, `role`, and `bloodGroup`.
2. Implement `POST /api/auth/register`: validate inputs, check duplicate email (`409`), hash the password with `bcrypt.hash(password, 10)`, save the user, and return a signed JWT token (`201`).
3. Implement `POST /api/auth/login`: look up the user by email, verify the password using `bcrypt.compare()`, return `401` on invalid credentials, or return a signed JWT token (`200`) on success.
4. Create `protect` middleware (`middleware/authMiddleware.js`) that extracts the `Authorization: Bearer <token>` header, verifies it using `jwt.verify()`, and attaches `req.user`.
5. Protect `/api/auth/profile` using `protect` and `/api/auth/admin-panel` using `protect` + `authorizeRoles('admin')`.
6. Test both successful authentication (`201`, `200`) and unsuccessful attempts (wrong password `401`, missing token `401`, non-admin role `403`).

## 5. Program
- Server entry point: [server.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/server.js)
- User model: [models/User.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/models/User.js)
- Auth middleware: [middleware/authMiddleware.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/middleware/authMiddleware.js)
- Auth routes: [routes/authRoutes.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/routes/authRoutes.js)
- Automated verification script: [scripts/testAuth.js](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/scripts/testAuth.js)

### Independent Execution Steps
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication
npm install
npm run dev
```
In another terminal:
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication
npm run test:auth
```

## 6. Sample Input
Registration (`POST /api/auth/register`):
```json
{
  "name": "Sneha Reddy",
  "email": "sneha.donor@example.com",
  "password": "Password@123",
  "role": "donor",
  "bloodGroup": "A+"
}
```
Invalid Login (`POST /api/auth/login`):
```json
{
  "email": "sneha.donor@example.com",
  "password": "WrongPassword"
}
```

## 7. Sample Output
- `POST /api/auth/register` -> `201 Created` with JWT token and user details.
- `POST /api/auth/login` (wrong password) -> `401 Unauthorized` (`"Invalid email or password."`).
- `POST /api/auth/login` (valid password) -> `200 OK` (`"Login successful"` + JWT).
- `GET /api/auth/profile` (no token) -> `401 Unauthorized` (`"Access denied. Missing Bearer token."`).
- `GET /api/auth/profile` (valid JWT) -> `200 OK` returning authenticated user profile.
- `GET /api/auth/admin-panel` (donor JWT) -> `403 Forbidden` (`"Forbidden: Requires role (admin)"`).
- Actual terminal log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/output/terminal_output.txt)
- API endpoint index screenshot: [output/api_endpoints_output.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_04_JWT_Authentication/output/api_endpoints_output.png)

## 8. Result
User registration, password hashing with `bcryptjs`, JWT token generation, and protected route authorization were implemented and verified for both valid and invalid authentication cases.
