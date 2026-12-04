const { validationResult } = require('express-validator');
const User = require('../models/User');
const sendToken = require('../utils/sendToken');

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error(errors.array()[0].msg);
      err.statusCode = 400;
      return next(err);
    }

    const { fullName, email, username, password, department, branch, year, collegeId } = req.body;

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      const err = new Error('Email already registered');
      err.statusCode = 400;
      return next(err);
    }

    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      const err = new Error('Username already taken');
      err.statusCode = 400;
      return next(err);
    }

    const user = await User.create({
      fullName,
      email,
      username,
      password,
      department,
      branch,
      year,
      collegeId,
    });

    sendToken(user, 201, res);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error(errors.array()[0].msg);
      err.statusCode = 400;
      return next(err);
    }

    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      const err = new Error('Please provide email/username and password');
      err.statusCode = 400;
      return next(err);
    }

    const user = await User.findOne({
      $or: [
        { email: emailOrUsername.toLowerCase() },
        { username: emailOrUsername.toLowerCase() },
      ],
    }).select('+password');

    if (!user) {
      const err = new Error('Invalid credentials');
      err.statusCode = 401;
      return next(err);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const err = new Error('Invalid credentials');
      err.statusCode = 401;
      return next(err);
    }

    if (user.isSuspended) {
      const err = new Error('Account suspended');
      err.statusCode = 403;
      return next(err);
    }

    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    res.cookie('token', '', {
      expires: new Date(0),
      httpOnly: true,
    });
    res.status(200).json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe };
