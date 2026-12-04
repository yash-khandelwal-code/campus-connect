const User = require('../models/User');
const Post = require('../models/Post');
const Event = require('../models/Event');
const MarketplaceItem = require('../models/MarketplaceItem');
const LostFoundItem = require('../models/LostFoundItem');

const getStats = async (req, res, next) => {
  try {
    const [users, posts, events, marketplaceItems, lostFoundItems] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Event.countDocuments(),
      MarketplaceItem.countDocuments(),
      LostFoundItem.countDocuments(),
    ]);
    res.status(200).json({
      success: true,
      data: { users, posts, events, marketplaceItems, lostFoundItems },
    });
  } catch (err) {
    next(err);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

const suspendUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    user.isSuspended = !user.isSuspended;
    await user.save();
    const safeUser = await User.findById(user._id).select('-password');
    res.status(200).json({ success: true, data: safeUser });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    if (user._id.toString() === req.user._id.toString()) {
      const err = new Error('You cannot delete your own account');
      err.statusCode = 400;
      return next(err);
    }
    if (user.role === 'admin') {
      const err = new Error('Cannot delete another admin');
      err.statusCode = 403;
      return next(err);
    }
    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getUsers, suspendUser, deleteUser };
