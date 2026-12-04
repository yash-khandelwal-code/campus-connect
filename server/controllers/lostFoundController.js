const LostFoundItem = require('../models/LostFoundItem');

const getItems = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    const items = await LostFoundItem.find(filter)
      .sort('-createdAt')
      .populate('reporter', 'fullName username avatar');
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const { title, description, type, location, date, contact } = req.body;
    if (!title || !type) {
      const err = new Error('Title and type are required');
      err.statusCode = 400;
      return next(err);
    }
    const item = await LostFoundItem.create({
      title,
      description,
      type,
      location,
      date,
      contact,
      reporter: req.user._id,
    });
    const populated = await item.populate('reporter', 'fullName username avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const markResolved = async (req, res, next) => {
  try {
    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      const err = new Error('Item not found');
      err.statusCode = 404;
      return next(err);
    }
    const isReporter = item.reporter.toString() === req.user._id.toString();
    if (!isReporter && req.user.role !== 'admin') {
      const err = new Error('Not authorized to update this item');
      err.statusCode = 403;
      return next(err);
    }
    item.status = 'resolved';
    await item.save();
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      const err = new Error('Item not found');
      err.statusCode = 404;
      return next(err);
    }
    const isReporter = item.reporter.toString() === req.user._id.toString();
    if (!isReporter && req.user.role !== 'admin') {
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

module.exports = { getItems, createItem, markResolved, deleteItem };
