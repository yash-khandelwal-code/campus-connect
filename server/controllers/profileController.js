const User = require('../models/User');
const Post = require('../models/Post');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() }).select('-password');
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    const posts = await Post.find({ author: user._id })
      .sort('-createdAt')
      .populate('author', 'fullName username avatar');
    res.status(200).json({ success: true, user, posts });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const allowed = [
      'bio',
      'skills',
      'interests',
      'github',
      'linkedin',
      'website',
      'avatar',
      'department',
      'branch',
      'year',
      'fullName',
    ];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile };
