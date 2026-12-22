import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import BloodRequest from './models/BloodRequest.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5006;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5186' }));
app.use(express.json());

// GET all blood requests from MongoDB
app.get('/api/requests', async (_req, res, next) => {
  try {
    const requests = await BloodRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
});

// POST submit a new blood request from React form
app.post('/api/requests', async (req, res, next) => {
  try {
    const { patientName, hospitalName, bloodGroup, unitsRequired, urgency } = req.body;
    const created = await BloodRequest.create({
      patientName,
      hospitalName,
      bloodGroup,
      unitsRequired: Number(unitsRequired),
      urgency,
    });
    res.status(201).json({
      success: true,
      message: 'Blood request saved to MongoDB successfully',
      data: created,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((e) => e.message)
          .join(', '),
      });
    }
    return next(error);
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

async function seedIfEmpty() {
  const count = await BloodRequest.countDocuments();
  if (count === 0) {
    await BloodRequest.create([
      {
        patientName: 'Ramesh Iyer',
        hospitalName: 'Apollo Speciality Hospital, Chennai',
        bloodGroup: 'O-',
        unitsRequired: 2,
        urgency: 'Critical',
      },
      {
        patientName: 'Divya Sharma',
        hospitalName: 'PSG Hospitals, Coimbatore',
        bloodGroup: 'A+',
        unitsRequired: 1,
        urgency: 'Urgent',
      },
    ]);
  }
}

async function start() {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, () => {
    console.log(`[Express] Exp 06 Backend running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Error]', err.message);
  process.exit(1);
});
