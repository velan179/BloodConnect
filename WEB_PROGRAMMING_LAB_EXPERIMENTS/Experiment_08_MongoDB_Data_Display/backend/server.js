import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Hospital from './models/Hospital.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5008;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5188' }));
app.use(express.json());

// Retrieve hospital blood bank records from MongoDB
app.get('/api/hospitals', async (req, res, next) => {
  try {
    if (req.query.simulateError === 'true') {
      return res.status(500).json({
        success: false,
        message: 'Simulated server error while querying MongoDB.',
      });
    }
    const hospitals = await Hospital.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: hospitals.length,
      data: hospitals,
    });
  } catch (error) {
    return next(error);
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

async function seedHospitals() {
  const count = await Hospital.countDocuments();
  if (count === 0) {
    await Hospital.create([
      {
        name: 'Apollo Speciality Hospital',
        city: 'Chennai',
        phone: '044-28293333',
        bloodBankAvailable: true,
        availableUnitsOPlus: 18,
        availableUnitsONeg: 6,
        verified: true,
      },
      {
        name: 'PSG Institute of Medical Sciences',
        city: 'Coimbatore',
        phone: '0422-2570170',
        bloodBankAvailable: true,
        availableUnitsOPlus: 14,
        availableUnitsONeg: 4,
        verified: true,
      },
      {
        name: 'Meenakshi Mission Hospital',
        city: 'Madurai',
        phone: '0452-2588741',
        bloodBankAvailable: true,
        availableUnitsOPlus: 11,
        availableUnitsONeg: 3,
        verified: true,
      },
      {
        name: 'Kauvery Hospital',
        city: 'Trichy',
        phone: '0431-4077777',
        bloodBankAvailable: true,
        availableUnitsOPlus: 9,
        availableUnitsONeg: 2,
        verified: true,
      },
    ]);
  }
}

async function start() {
  await connectDB();
  await seedHospitals();
  app.listen(PORT, () => {
    console.log(`[Express] Exp 08 Backend running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
