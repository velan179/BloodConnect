import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { io as ioClient } from 'socket.io-client';

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_bloodconnect_12345';

import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { createApp } from '../app.js';
import { initSocketServer } from '../socket/socketManager.js';
import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import { getCompatibleDonorGroups } from '../config/constants.js';

let app;
let httpServer;
let serverUrl;

let receiverToken;
let receiverId;
let nearDonorToken;
let nearDonorId;
let farDonorToken;
let adminToken;
let createdRequestId;

before(async () => {
  await connectDatabase();
  app = createApp();
  httpServer = http.createServer(app);
  initSocketServer(httpServer, ['*']);

  await new Promise((resolve) => {
    httpServer.listen(0, () => {
      const { port } = httpServer.address();
      serverUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  // Ensure geospatial indexes are built
  await DonorProfile.syncIndexes();
});

after(async () => {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await disconnectDatabase();
});

describe('BloodConnect API, Geospatial Matching, Security & Socket.IO Tests', () => {
  it('validates blood component compatibility rules (RBC vs Plasma)', () => {
    const rbcForONeg = getCompatibleDonorGroups('O-', 'PRBC');
    assert.deepEqual(rbcForONeg, ['O-']);

    const plasmaForONeg = getCompatibleDonorGroups('O-', 'PLASMA');
    assert.ok(plasmaForONeg.includes('AB+'));
    assert.equal(plasmaForONeg.length, 8);
  });

  it('registers receiver and donors, and blocks self-registration as admin', async () => {
    const recRes = await request(app).post('/api/auth/register').send({
      name: 'Test Receiver',
      email: 'receiver.test@example.com',
      phone: '+91 90000 11111',
      password: 'Password123',
      role: 'admin', // Should be downgraded/blocked from self-assigning admin!
      city: 'Bengaluru',
    });
    // Controller assigns donor when role !== 'receiver', so let's register receiver properly:
    assert.equal(recRes.status, 400); // downgraded to donor without bloodGroup -> 400!

    const validReceiver = await request(app).post('/api/auth/register').send({
      name: 'Test Receiver',
      email: 'receiver.test@example.com',
      phone: '+91 90000 11111',
      password: 'Password123',
      role: 'receiver',
      city: 'Bengaluru',
    });
    assert.equal(validReceiver.status, 201);
    assert.equal(validReceiver.body.data.user.role, 'receiver');
    receiverToken = validReceiver.body.data.token;
    receiverId = validReceiver.body.data.user.id;

    // Near Donor (~1.5 km from target hospital [77.6212, 12.9295])
    const nearDonor = await request(app).post('/api/auth/register').send({
      name: 'Near Donor',
      email: 'near.donor@example.com',
      phone: '+91 90000 22222',
      password: 'Password123',
      role: 'donor',
      bloodGroup: 'O-',
      coordinates: [77.6195, 12.9312],
      locationConsentGiven: true,
    });
    assert.equal(nearDonor.status, 201);
    nearDonorToken = nearDonor.body.data.token;
    nearDonorId = nearDonor.body.data.user.id;

    // Far Donor (~11 km away - requires radius expansion from 5 km to 20 km)
    const farDonor = await request(app).post('/api/auth/register').send({
      name: 'Far Donor',
      email: 'far.donor@example.com',
      phone: '+91 90000 33333',
      password: 'Password123',
      role: 'donor',
      bloodGroup: 'O+',
      coordinates: [77.6974, 12.9592],
      locationConsentGiven: true,
    });
    assert.equal(farDonor.status, 201);
    farDonorToken = farDonor.body.data.token;

    // Seed an admin user directly and log in
    const adminHash = await bcrypt.hash('AdminPass123', 10);
    await User.create({
      name: 'System Admin',
      email: 'admin.test@example.com',
      phone: '+91 90000 99999',
      passwordHash: adminHash,
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin.test@example.com',
      password: 'AdminPass123',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.token;
  });

  it('enforces role-based access control on protected routes', async () => {
    const donorCallingAdmin = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${nearDonorToken}`);
    assert.equal(donorCallingAdmin.status, 403);

    const receiverCallingDonor = await request(app)
      .get('/api/donors/profile')
      .set('Authorization', `Bearer ${receiverToken}`);
    assert.equal(receiverCallingDonor.status, 403);
  });

  it('creates emergency request, auto-expands radius, and protects donor exact location/phone', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${receiverToken}`)
      .send({
        bloodGroup: 'O+',
        bloodComponent: 'PRBC',
        unitsRequired: 2,
        hospitalName: 'City Medical Center',
        hospitalAddress: 'Koramangala, Bengaluru',
        hospitalCoordinates: [77.6212, 12.9295],
        urgency: 'critical',
        searchRadius: 5,
        allowAutoExpand: true,
      });

    assert.equal(res.status, 201);
    const { request: bloodReq, matching } = res.body.data;
    createdRequestId = bloodReq._id;

    // Because < 3 donors were within 5 km, auto-expand should scale to 20 km and find both donors
    assert.equal(matching.radiusAutoExpanded, true);
    assert.equal(matching.effectiveRadius, 20);
    assert.equal(matching.totalMatched, 2);

    // Privacy check: phone must be null before acceptance, and no raw exact location exposed
    for (const d of matching.donors) {
      assert.equal(d.phone, null);
      assert.ok(typeof d.approximateDistanceKm === 'number');
      assert.notDeepEqual(d.approximateZoneCoordinates, [77.6195, 12.9312]);
    }
  });

  it('allows donor to accept request once, unlocks contact, and blocks duplicate acceptance', async () => {
    const acceptRes = await request(app)
      .post(`/api/donors/requests/${createdRequestId}/respond`)
      .set('Authorization', `Bearer ${nearDonorToken}`)
      .send({ decision: 'accepted' });

    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.unitsFulfilled, 1);
    assert.equal(acceptRes.body.data.requestStatus, 'partially_fulfilled');

    // Duplicate acceptance attempt must fail with 409 Conflict
    const dupRes = await request(app)
      .post(`/api/donors/requests/${createdRequestId}/respond`)
      .set('Authorization', `Bearer ${nearDonorToken}`)
      .send({ decision: 'accepted' });
    assert.equal(dupRes.status, 409);

    // Receiver should now see accepted donor's phone and notification
    const reqDetails = await request(app)
      .get(`/api/requests/${createdRequestId}`)
      .set('Authorization', `Bearer ${receiverToken}`);
    assert.equal(reqDetails.status, 200);
    assert.equal(reqDetails.body.data.request.donorResponses[0].donorPhone, '+91 90000 22222');

    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${receiverToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.data.unreadCount >= 1);
  });

  it('enforces Socket.IO JWT auth and blocks joining another user private room', async () => {
    // 1. Unauthenticated socket rejected
    await assert.rejects(
      () =>
        new Promise((resolve, reject) => {
          const sock = ioClient(serverUrl, { transports: ['websocket'] });
          sock.on('connect', () => {
            sock.disconnect();
            resolve();
          });
          sock.on('connect_error', (err) => {
            sock.disconnect();
            reject(err);
          });
        }),
      /Unauthorized/
    );

    // 2. Authenticated socket cannot join another user's room
    const sock = ioClient(serverUrl, {
      auth: { token: nearDonorToken },
      transports: ['websocket'],
    });

    await new Promise((resolve) => sock.on('connect', resolve));

    const joinResult = await new Promise((resolve) => {
      sock.emit('room:join', `user:${receiverId}`, (ack) => resolve(ack));
    });
    assert.equal(joinResult.ok, false);
    assert.match(joinResult.error, /Forbidden/);

    // Own room succeeds
    const ownJoin = await new Promise((resolve) => {
      sock.emit('room:join', `user:${nearDonorId}`, (ack) => resolve(ack));
    });
    assert.equal(ownJoin.ok, true);

    sock.disconnect();
  });

  it('allows admin to view analytics, manage hospitals, and suspend users', async () => {
    const dash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dash.status, 200);
    assert.ok(dash.body.data.summary.totalUsers >= 4);

    const hosp = await request(app)
      .post('/api/admin/hospitals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test General Hospital',
        address: '100 Main St',
        city: 'Bengaluru',
        phone: '+91 80 1234 5678',
        coordinates: [77.6, 12.95],
      });
    assert.equal(hosp.status, 201);

    const suspend = await request(app)
      .put(`/api/admin/users/${farDonorToken ? nearDonorId : nearDonorId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ accountStatus: 'suspended' });
    assert.equal(suspend.status, 200);
    assert.equal(suspend.body.data.accountStatus, 'suspended');
  });
});
