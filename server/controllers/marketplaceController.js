const MarketplaceItem = require('../models/MarketplaceItem');

const getItems = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    const items = await MarketplaceItem.find(filter)
      .sort('-createdAt')
      .populate('seller', 'fullName username avatar');
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const { title, description, price, category, condition, imageUrl } = req.body;
    if (!title || price === undefined || price === null) {
      const err = new Error('Title and price are required');
      err.statusCode = 400;
      return next(err);
    }
    const item = await MarketplaceItem.create({
      title,
      description,
      price,
      category,
      condition,
      imageUrl,
      seller: req.user._id,
    });
    const populated = await item.populate('seller', 'fullName username avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const markSold = async (req, res, next) => {
  try {
    const item = await MarketplaceItem.findById(req.params.id);
    if (!item) {
      const err = new Error('Item not found');
      err.statusCode = 404;
      return next(err);
    }
    const isSeller = item.seller.toString() === req.user._id.toString();
    if (!isSeller && req.user.role !== 'admin') {
      const err = new Error('Not authorized to update this item');
      err.statusCode = 403;
      return next(err);
    }
    item.status = 'sold';
    await item.save();
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const item = await MarketplaceItem.findById(req.params.id);
    if (!item) {
      const err = new Error('Item not found');
      err.statusCode = 404;
      return next(err);
    }
    const isSeller = item.seller.toString() === req.user._id.toString();
    if (!isSeller && req.user.role !== 'admin') {
      const err = new Error('Not authorized to delete this item');
      err.statusCode = 403;
      return next(err);
    }
    await item.deleteOne();
    res.status(200).json({ success: true, message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getItems, createItem, markSold, deleteItem };
