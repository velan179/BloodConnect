import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Greeting from './models/Greeting.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5181',
  })
);
app.use(express.json());

// Health check route
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    databaseState: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Sample MERN message route reading from MongoDB
app.get('/api/message', async (_req, res, next) => {
  try {
    let record = await Greeting.findOne().sort({ createdAt: -1 });
    if (!record) {
      record = await Greeting.create({
        title: 'BloodConnect MERN Lab - Experiment 01',
        message: 'Hello from Express.js & MongoDB! Your MERN Stack application is connected.',
        stack: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: record._id,
        title: record.title,
        message: record.message,
        stack: record.stack,
        database: mongoose.connection.name,
        serverTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Express] Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Startup Failed]', error.message);
    process.exit(1);
  }
}

startServer();
