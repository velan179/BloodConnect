import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import DonorRecord from './models/DonorRecord.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5009;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5189' }));
app.use(express.json());

// GET /api/donors - Filtering, Searching, Sorting, and Pagination
app.get('/api/donors', async (req, res, next) => {
  try {
    const {
      search = '',
      bloodGroup = '',
      city = '',
      available = '',
      sortBy = 'donationsCount',
      order = 'desc',
      page = '1',
      limit = '5',
    } = req.query;

    const filter = {};
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter.city = new RegExp(city.trim(), 'i');
    if (available === 'true' || available === 'false') {
      filter.available = available === 'true';
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { city: regex }];
    }

    const allowedSortFields = ['name', 'donationsCount', 'createdAt', 'city'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'donationsCount';
    const sortOrder = order === 'asc' ? 1 : -1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 5));
    const skip = (pageNum - 1) * limitNum;

    const [donors, total] = await Promise.all([
      DonorRecord.find(filter)
        .sort({ [sortField]: sortOrder, _id: 1 })
        .skip(skip)
        .limit(limitNum),
      DonorRecord.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: donors,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/donors/analytics - MongoDB Aggregation Pipeline
app.get('/api/donors/analytics', async (req, res, next) => {
  try {
    const matchStage = {};
    if (req.query.available === 'true' || req.query.available === 'false') {
      matchStage.available = req.query.available === 'true';
    }

    const bloodGroupStats = await DonorRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$bloodGroup',
          donorCount: { $sum: 1 },
          availableCount: { $sum: { $cond: ['$available', 1, 0] } },
          totalDonations: { $sum: '$donationsCount' },
          avgDonations: { $avg: '$donationsCount' },
        },
      },
      { $sort: { donorCount: -1, _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: bloodGroupStats.map((row) => ({
        bloodGroup: row._id,
        donorCount: row.donorCount,
        availableCount: row.availableCount,
        totalDonations: row.totalDonations,
        avgDonations: Number(row.avgDonations.toFixed(1)),
      })),
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/donors/:id - Update donor availability or donationsCount
app.put('/api/donors/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID' });
    }
    const updated = await DonorRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Donor record not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Donor record updated',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/donors/:id - Delete donor record
app.delete('/api/donors/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID' });
    }
    const deleted = await DonorRecord.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Donor record not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Donor record deleted',
      data: { id: deleted._id },
    });
  } catch (error) {
    return next(error);
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

async function seedDonors() {
  const count = await DonorRecord.countDocuments();
  if (count === 0) {
    await DonorRecord.insertMany([
      { name: 'Arjun Kumar', bloodGroup: 'O+', city: 'Chennai', donationsCount: 6, available: true },
      { name: 'Priya Nair', bloodGroup: 'A+', city: 'Coimbatore', donationsCount: 4, available: true },
      { name: 'Karthik Rajan', bloodGroup: 'B+', city: 'Madurai', donationsCount: 8, available: false },
      { name: 'Meera Krishnan', bloodGroup: 'O-', city: 'Chennai', donationsCount: 5, available: true },
      { name: 'Suresh Babu', bloodGroup: 'AB+', city: 'Trichy', donationsCount: 2, available: true },
      { name: 'Ananya Verma', bloodGroup: 'O+', city: 'Chennai', donationsCount: 7, available: true },
      { name: 'Vikram Singh', bloodGroup: 'A-', city: 'Salem', donationsCount: 3, available: false },
      { name: 'Deepika Rao', bloodGroup: 'B-', city: 'Coimbatore', donationsCount: 4, available: true },
      { name: 'Nithya Devi', bloodGroup: 'O+', city: 'Madurai', donationsCount: 9, available: true },
      { name: 'Harishankar M', bloodGroup: 'A+', city: 'Chennai', donationsCount: 1, available: true },
    ]);
  }
}

async function start() {
  await connectDB();
  await seedDonors();
  app.listen(PORT, () => {
    console.log(`[Express] Exp 09 Advanced MongoDB Server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Failed]', err.message);
  process.exit(1);
});
