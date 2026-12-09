import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDemoDataIfEmpty } from '../services/seedService.js';
import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import Hospital from '../models/Hospital.js';
import BloodRequest from '../models/BloodRequest.js';
import Notification from '../models/Notification.js';
import Donation from '../models/Donation.js';
import AccountReport from '../models/AccountReport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function runSeed() {
  try {
    await connectDatabase();

    // Ensure all unique and 2dsphere geospatial indexes are initialized in Atlas
    await Promise.all([
      User.init(),
      DonorProfile.init(),
      Hospital.init(),
      BloodRequest.init(),
      Notification.init(),
      Donation.init(),
      AccountReport.init(),
    ]);

    const result = await seedDemoDataIfEmpty();
    console.log('[Seed Result]', result);
  } catch (error) {
    console.error('[Seed Error]', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

runSeed();
