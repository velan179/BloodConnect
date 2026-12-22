const BASE_URL = process.env.API_URL || 'http://localhost:5002';

async function runCrudTests() {
  console.log('=== Experiment 02: REST API CRUD Verification ===\n');

  // 1. GET all donors
  const listRes = await fetch(`${BASE_URL}/api/donors`);
  const listJson = await listRes.json();
  console.log(`1. GET /api/donors -> Status ${listRes.status}`);
  console.log(JSON.stringify(listJson, null, 2));

  // 2. POST create donor
  const postRes = await fetch(`${BASE_URL}/api/donors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Karthik Rajan',
      bloodGroup: 'B+',
      city: 'Madurai',
      phone: '9988776655',
      available: true,
    }),
  });
  const postJson = await postRes.json();
  console.log(`\n2. POST /api/donors -> Status ${postRes.status}`);
  console.log(JSON.stringify(postJson, null, 2));

  const createdId = postJson.data._id;

  // 3. GET donor by ID
  const getOneRes = await fetch(`${BASE_URL}/api/donors/${createdId}`);
  const getOneJson = await getOneRes.json();
  console.log(`\n3. GET /api/donors/${createdId} -> Status ${getOneRes.status}`);
  console.log(JSON.stringify(getOneJson, null, 2));

  // 4. PUT update donor
  const putRes = await fetch(`${BASE_URL}/api/donors/${createdId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      city: 'Trichy',
      available: false,
    }),
  });
  const putJson = await putRes.json();
  console.log(`\n4. PUT /api/donors/${createdId} -> Status ${putRes.status}`);
  console.log(JSON.stringify(putJson, null, 2));

  // 5. DELETE donor
  const delRes = await fetch(`${BASE_URL}/api/donors/${createdId}`, {
    method: 'DELETE',
  });
  const delJson = await delRes.json();
  console.log(`\n5. DELETE /api/donors/${createdId} -> Status ${delRes.status}`);
  console.log(JSON.stringify(delJson, null, 2));

  // 6. Verify 404 after deletion
  const verifyRes = await fetch(`${BASE_URL}/api/donors/${createdId}`);
  const verifyJson = await verifyRes.json();
  console.log(`\n6. GET deleted donor -> Status ${verifyRes.status}`);
  console.log(JSON.stringify(verifyJson, null, 2));
}

runCrudTests().catch((err) => {
  console.error('Test failed:', err.message);
  process.exit(1);
});
