const express = require('express');
const Donation = require('../models/Donation');
const { auth } = require('../middleware/auth');

const router = express.Router();

// POST - Create donation (donor only)
router.post('/', auth, async (req, res) => {
  try {
    const { title, quantity, expiry, location } = req.body;

    const donation = new Donation({
      title,
      quantity,
      expiry,
      location,
      donorId: req.user.id,
    });

    await donation.save();
    res.status(201).json(donation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get all donations
router.get('/', async (req, res) => {
  try {
    const donations = await Donation.find().populate('donorId', 'name email');
    res.json(donations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get my donations (logged-in donor)
router.get('/my', auth, async (req, res) => {
  try {
    const donations = await Donation.find({ donorId: req.user.id }).populate('donorId', 'name email');
    res.json(donations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
