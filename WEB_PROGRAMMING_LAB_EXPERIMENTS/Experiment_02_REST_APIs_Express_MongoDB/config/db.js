import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

let memoryServer = null;

function findLocalMongodBinary() {
  if (process.env.MONGOMS_SYSTEM_BINARY && fs.existsSync(process.env.MONGOMS_SYSTEM_BINARY)) {
    return process.env.MONGOMS_SYSTEM_BINARY;
  }
  const baseDir = 'C:\\Program Files\\MongoDB\\Server';
  if (fs.existsSync(baseDir)) {
    const versions = fs.readdirSync(baseDir).sort().reverse();
    for (const ver of versions) {
      const candidate = path.join(baseDir, ver, 'bin', 'mongod.exe');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

export async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB !== 'false';
  let mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_exp02';

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const systemBinary = findLocalMongodBinary();
    memoryServer = await MongoMemoryServer.create(
      systemBinary ? { binary: { systemBinary } } : undefined
    );
    mongoUri = memoryServer.getUri();
  }

  await mongoose.connect(mongoUri);
  console.log(
    `[MongoDB] Connected (${useMemory ? 'In-Memory MongoDB' : 'External MongoDB'}): ${mongoose.connection.name}`
  );
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
