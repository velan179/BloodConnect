import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Donor from './models/Donor.js';
import donorRoutes from './routes/donorRoutes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5002;

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    experiment: 'Experiment 02 - REST APIs with Express.js & MongoDB',
    endpoints: {
      listDonors: 'GET /api/donors',
      getDonor: 'GET /api/donors/:id',
      createDonor: 'POST /api/donors',
      updateDonor: 'PUT /api/donors/:id',
      deleteDonor: 'DELETE /api/donors/:id',
    },
  });
});

app.use('/api/donors', donorRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

async function seedInitialDonor() {
  const count = await Donor.countDocuments();
  if (count === 0) {
    await Donor.create([
      { name: 'Arjun Kumar', bloodGroup: 'O+', city: 'Chennai', phone: '9876543210', available: true },
      { name: 'Priya Nair', bloodGroup: 'A+', city: 'Coimbatore', phone: '9123456780', available: true },
    ]);
  }
}

async function startServer() {
  await connectDB();
  await seedInitialDonor();
  app.listen(PORT, () => {
    console.log(`[Express] REST API Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
