import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { initSocketServer } from './socket/socketManager.js';
import { seedDemoDataIfEmpty } from './services/seedService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();

    // When running in local in-memory mode, automatically populate clearly labelled demo accounts
    if (process.env.USE_IN_MEMORY_DB === 'true') {
      await seedDemoDataIfEmpty();
    }

    const app = createApp();
    const httpServer = http.createServer(app);

    const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    initSocketServer(httpServer, allowedOrigins);

    httpServer.listen(PORT, () => {
      console.log(`[Server] BloodConnect API & Socket.IO listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Startup Error]', error.message);
    process.exit(1);
  }
}

startServer();
