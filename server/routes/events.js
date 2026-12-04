const express = require('express');
const { getEvents, createEvent, registerForEvent, deleteEvent } = require('../controllers/eventController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', getEvents);
router.post('/', protect, createEvent);
router.post('/:id/register', protect, registerForEvent);
router.delete('/:id', protect, deleteEvent);

module.exports = router;
