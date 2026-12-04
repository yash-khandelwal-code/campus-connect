const mongoose = require('mongoose');

const marketplaceItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an item title'],
      trim: true,
    },
    description: { type: String, default: '', trim: true },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative'],
    },
    category: { type: String, default: 'General', trim: true },
    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      default: 'Good',
    },
    imageUrl: { type: String, default: '' },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'sold'],
      default: 'available',
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.MarketplaceItem ||
  mongoose.model('MarketplaceItem', marketplaceItemSchema);
