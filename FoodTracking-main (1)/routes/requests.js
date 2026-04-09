const express = require('express');
const Request = require('../models/Request');
const { auth } = require('../middleware/auth');

const router = express.Router();

// POST - Create request
router.post('/', auth, async (req, res) => {
  try {
    const { donationId } = req.body;

    const request = new Request({
      donationId,
      recipientId: req.user.id,
    });

    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get all requests
router.get('/', auth, async (req, res) => {
  try {
    const requests = await Request.find()
      .populate({
        path: 'donationId',
        populate: {
          path: 'donorId',
          select: 'name email'
        }
      })
      .populate('recipientId', 'name email');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get requests by logged-in recipient
router.get('/my', auth, async (req, res) => {
  try {
    const requests = await Request.find({ recipientId: req.user.id })
      .populate({
        path: 'donationId',
        populate: {
          path: 'donorId',
          select: 'name email'
        }
      })
      .populate('recipientId', 'name email');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
