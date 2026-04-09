const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    quantity: {
      type: String,
      required: true,
    },
    expiry: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'claimed'],
      default: 'available',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', donationSchema);
