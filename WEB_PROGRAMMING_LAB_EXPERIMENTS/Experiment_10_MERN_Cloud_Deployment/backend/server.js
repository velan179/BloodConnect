import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5010;
const NODE_ENV = process.env.NODE_ENV || 'production';

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*',
  })
);
app.use(express.json());

const deploymentItemSchema = new mongoose.Schema(
  {
    component: String,
    platform: String,
    status: String,
  },
  { timestamps: true }
);
const DeploymentCheck = mongoose.model('DeploymentCheck', deploymentItemSchema);

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    environment: NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/deployment-status', async (_req, res, next) => {
  try {
    const items = await DeploymentCheck.find().sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      environment: NODE_ENV,
      data: items,
    });
  } catch (error) {
    next(error);
  }
});

// Serve built React frontend in production if frontend/dist exists
const distPath = path.resolve(__dirname, '../frontend/dist');
if (process.env.SERVE_STATIC !== 'false' && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

async function seedChecklist() {
  const count = await DeploymentCheck.countDocuments();
  if (count === 0) {
    await DeploymentCheck.insertMany([
      { component: 'Database (MongoDB Atlas)', platform: 'MongoDB Atlas', status: 'Configured' },
      { component: 'Backend API (Express + Node)', platform: 'Render / Railway', status: 'Production Ready' },
      { component: 'Frontend SPA (React + Vite)', platform: 'Vercel / Netlify', status: 'Built (dist/)' },
    ]);
  }
}

async function start() {
  await connectDB();
  await seedChecklist();
  app.listen(PORT, () => {
    console.log(`[Production Server] Listening on http://localhost:${PORT} (${NODE_ENV})`);
  });
}

start().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
