import dns from 'dns';
import mongoose from 'mongoose';

let memoryServer = null;
let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[DB] MongoDB disconnected.');
    }
  });

  mongoose.connection.on('reconnected', () => {
    console.log(`[DB] MongoDB reconnected (database: ${mongoose.connection.name})`);
  });
}

/**
 * Connect to MongoDB Atlas / local MongoDB, or start an in-memory MongoDB server
 * when USE_IN_MEMORY_DB=true (used for isolated automated tests or offline demo).
 */
export async function connectDatabase() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let mongoUri = process.env.MONGODB_URI;

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
    console.log('[DB] Started in-memory MongoDB instance for local development/testing');
  }

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured in backend/.env');
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  try {
    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 10000,
      });
    } catch (firstErr) {
      // On Windows, Node's c-ares resolver can return querySrv ECONNREFUSED on certain local DNS configs.
      if (!useMemory && /querySrv/i.test(firstErr.message)) {
        console.warn('[DB] Local DNS failed SRV lookup; retrying with public DNS fallback...');
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 10000,
        });
      } else {
        throw firstErr;
      }
    }

    const isAtlas = !useMemory && mongoUri.startsWith('mongodb+srv://');
    const modeLabel = useMemory ? 'in-memory' : isAtlas ? 'MongoDB Atlas' : 'MongoDB';
    const dbName = mongoose.connection.name || 'default';
    console.log(`[DB] Connected to ${modeLabel} (database: ${dbName})`);

    return mongoose.connection;
  } catch (error) {
    // Provide actionable diagnostics without ever logging credentials or raw URI
    if (error.name === 'MongooseServerSelectionError') {
      throw new Error(
        `Unable to reach MongoDB server (${error.message}). If using MongoDB Atlas, verify Network Access IP allowlist and cluster availability.`
      );
    }
    if (error.code === 8000 || /authentication failed/i.test(error.message)) {
      throw new Error(
        'MongoDB authentication failed. Check database username and password in backend/.env.'
      );
    }
    throw new Error(`Database connection failed: ${error.message}`);
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
