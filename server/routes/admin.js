const express = require('express');
const { getStats, getUsers, suspendUser, deleteUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, authorize('admin'), getStats);
router.get('/users', protect, authorize('admin'), getUsers);
router.patch('/users/:id/suspend', protect, authorize('admin'), suspendUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
