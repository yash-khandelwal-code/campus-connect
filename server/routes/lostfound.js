const express = require('express');
const { getItems, createItem, markResolved, deleteItem } = require('../controllers/lostFoundController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', getItems);
router.post('/', protect, createItem);
router.patch('/:id/resolve', protect, markResolved);
router.delete('/:id', protect, deleteItem);

module.exports = router;
