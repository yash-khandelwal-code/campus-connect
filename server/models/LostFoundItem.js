const mongoose = require('mongoose');

const lostFoundItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an item title'],
      trim: true,
    },
    description: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: [true, 'Please specify whether the item is lost or found'],
    },
    location: { type: String, default: '', trim: true },
    date: { type: Date, default: Date.now },
    contact: { type: String, default: '', trim: true },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open',
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.LostFoundItem ||
  mongoose.model('LostFoundItem', lostFoundItemSchema);
