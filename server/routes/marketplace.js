const express = require('express');
const { getItems, createItem, markSold, deleteItem } = require('../controllers/marketplaceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', getItems);
router.post('/', protect, createItem);
router.patch('/:id/sold', protect, markSold);
router.delete('/:id', protect, deleteItem);

module.exports = router;
