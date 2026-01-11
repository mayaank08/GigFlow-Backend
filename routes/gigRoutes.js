import express from 'express';
import Gig from '../models/Gig.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all open gigs (with search)
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const query = { status: 'open' };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const gigs = await Gig.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ gigs });
  } catch (error) {
    console.error('Get gigs error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get a single gig by ID
router.get('/:gigId', async (req, res) => {
  try {
    const { gigId } = req.params;
    const gig = await Gig.findById(gigId).populate('ownerId', 'name email');
    
    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }
    
    res.json({ gig });
  } catch (error) {
    console.error('Get gig error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create a new gig
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, budget } = req.body;

    // Validation
    if (!title || !description || !budget) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    const gig = await Gig.create({
      title,
      description,
      budget: Number(budget),
      ownerId: req.user.id,
    });

    const populatedGig = await Gig.findById(gig._id).populate('ownerId', 'name email');

    res.status(201).json({
      message: 'Gig created successfully',
      gig: populatedGig,
    });
  } catch (error) {
    console.error('Create gig error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

