import express from 'express';
import mongoose from 'mongoose';
import Donor from '../models/Donor.js';

const router = express.Router();

// GET /api/donors - Read all donors
router.get('/', async (_req, res, next) => {
  try {
    const donors = await Donor.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/donors/:id - Read single donor
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID format' });
    }
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    return res.status(200).json({ success: true, data: donor });
  } catch (error) {
    return next(error);
  }
});

// POST /api/donors - Create new donor
router.post('/', async (req, res, next) => {
  try {
    const donor = await Donor.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Donor created successfully',
      data: donor,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((e) => e.message)
          .join(', '),
      });
    }
    return next(error);
  }
});

// PUT /api/donors/:id - Update donor by ID
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID format' });
    }
    const updated = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Donor updated successfully',
      data: updated,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((e) => e.message)
          .join(', '),
      });
    }
    return next(error);
  }
});

// DELETE /api/donors/:id - Delete donor by ID
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID format' });
    }
    const deleted = await Donor.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Donor deleted successfully',
      data: { id: deleted._id },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
