const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true,
    },
    description: { type: String, default: '', trim: true },
    date: {
      type: Date,
      required: [true, 'Please provide an event date'],
    },
    location: { type: String, default: '', trim: true },
    category: { type: String, default: 'General', trim: true },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    capacity: { type: Number, default: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
