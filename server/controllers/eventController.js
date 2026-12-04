const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');

const getEvents = async (req, res, next) => {
  try {
    const events = await Event.find()
      .sort({ date: 1 })
      .populate('organizer', 'fullName username avatar');
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, location, category, capacity } = req.body;
    if (!title || !date) {
      const err = new Error('Title and date are required');
      err.statusCode = 400;
      return next(err);
    }
    const event = await Event.create({
      title,
      description,
      date,
      location,
      category,
      capacity,
      organizer: req.user._id,
    });
    const populated = await event.populate('organizer', 'fullName username avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      const err = new Error('Event not found');
      err.statusCode = 404;
      return next(err);
    }
    const existing = await EventRegistration.findOne({
      event: event._id,
      user: req.user._id,
    });
    if (existing) {
      const err = new Error('Already registered for this event');
      err.statusCode = 400;
      return next(err);
    }
    const count = await EventRegistration.countDocuments({ event: event._id });
    if (event.capacity && count >= event.capacity) {
      const err = new Error('Event is full');
      err.statusCode = 400;
      return next(err);
    }
    const registration = await EventRegistration.create({
      event: event._id,
      user: req.user._id,
    });
    res.status(201).json({ success: true, data: registration });
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      const err = new Error('Event not found');
      err.statusCode = 404;
      return next(err);
    }
    const isOrganizer = event.organizer.toString() === req.user._id.toString();
    if (!isOrganizer && req.user.role !== 'admin') {
      const err = new Error('Not authorized to delete this event');
      err.statusCode = 403;
      return next(err);
    }
    await EventRegistration.deleteMany({ event: event._id });
    await event.deleteOne();
    res.status(200).json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, createEvent, registerForEvent, deleteEvent };
