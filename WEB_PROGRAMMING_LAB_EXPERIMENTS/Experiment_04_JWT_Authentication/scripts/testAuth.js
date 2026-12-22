const BASE_URL = process.env.API_URL || 'http://localhost:5004';

async function testJwtAuth() {
  console.log('=== Experiment 04: JWT Authentication Verification ===\n');

  // 1. Register a new donor
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sneha Reddy',
      email: 'sneha.donor@example.com',
      password: 'Password@123',
      role: 'donor',
      bloodGroup: 'A+',
    }),
  });
  const regJson = await regRes.json();
  console.log(`1. POST /api/auth/register (Valid) -> Status ${regRes.status}`);
  console.log(JSON.stringify({ ...regJson, token: regJson.token ? '<JWT_TOKEN_GENERATED>' : null }, null, 2));

  // 2. Unsuccessful login (wrong password)
  const badLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'sneha.donor@example.com',
      password: 'WrongPassword',
    }),
  });
  console.log(`\n2. POST /api/auth/login (Wrong Password) -> Status ${badLoginRes.status}`);
  console.log(JSON.stringify(await badLoginRes.json(), null, 2));

  // 3. Successful login
  const goodLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'sneha.donor@example.com',
      password: 'Password@123',
    }),
  });
  const goodLoginJson = await goodLoginRes.json();
  console.log(`\n3. POST /api/auth/login (Valid Credentials) -> Status ${goodLoginRes.status}`);
  console.log(JSON.stringify({ ...goodLoginJson, token: goodLoginJson.token ? '<JWT_TOKEN_RETURNED>' : null }, null, 2));

  const token = goodLoginJson.token;

  // 4. Access protected route WITHOUT token
  const noTokenRes = await fetch(`${BASE_URL}/api/auth/profile`);
  console.log(`\n4. GET /api/auth/profile (No Token) -> Status ${noTokenRes.status}`);
  console.log(JSON.stringify(await noTokenRes.json(), null, 2));

  // 5. Access protected route WITH valid JWT
  const withTokenRes = await fetch(`${BASE_URL}/api/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`\n5. GET /api/auth/profile (With Valid JWT) -> Status ${withTokenRes.status}`);
  console.log(JSON.stringify(await withTokenRes.json(), null, 2));

  // 6. Access admin-only route with donor token (403 Forbidden)
  const adminRes = await fetch(`${BASE_URL}/api/auth/admin-panel`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`\n6. GET /api/auth/admin-panel (Donor Role) -> Status ${adminRes.status}`);
  console.log(JSON.stringify(await adminRes.json(), null, 2));
}

testJwtAuth().catch((err) => {
  console.error('Auth test failed:', err.message);
  process.exit(1);
});
