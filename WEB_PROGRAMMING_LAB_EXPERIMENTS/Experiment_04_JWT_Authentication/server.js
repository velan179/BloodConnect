import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5004;

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    experiment: 'Experiment 04 - User Authentication with JWT',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/profile (Bearer token required)',
      adminPanel: 'GET /api/auth/admin-panel (Admin role required)',
    },
  });
});

app.use('/api/auth', authRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Express] JWT Auth Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
