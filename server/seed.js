require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Event = require('./models/Event');
const EventRegistration = require('./models/EventRegistration');
const MarketplaceItem = require('./models/MarketplaceItem');
const LostFoundItem = require('./models/LostFoundItem');

const seed = async () => {
  await connectDB();

  await User.deleteMany();
  await Post.deleteMany();
  await Comment.deleteMany();
  await Event.deleteMany();
  await EventRegistration.deleteMany();
  await MarketplaceItem.deleteMany();
  await LostFoundItem.deleteMany();

  const admin = await User.create({
    fullName: 'Admin User',
    email: 'admin@campus.edu',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    department: 'CSE',
  });

  const student = await User.create({
    fullName: 'Test Student',
    email: 'test@college.edu',
    username: 'teststudent',
    password: 'password123',
    department: 'CSE',
    branch: 'Computer Science',
    year: 2,
  });

  const posts = await Post.create([
    {
      author: student._id,
      content: 'Welcome to Campus Connect! Excited to meet everyone this semester.',
    },
    {
      author: student._id,
      content: 'Anyone up for a study group for Data Structures this weekend?',
    },
    {
      author: admin._id,
      content: 'Reminder: the annual tech fest registrations open next week. Stay tuned!',
    },
  ]);

  const now = Date.now();
  const events = await Event.create([
    {
      title: 'Tech Fest 2026',
      description: 'Annual technical festival with hackathons, talks and competitions.',
      date: new Date(now + 14 * 24 * 60 * 60 * 1000),
      location: 'Main Auditorium',
      category: 'Technical',
      organizer: admin._id,
      capacity: 200,
    },
    {
      title: 'Cricket Tournament',
      description: 'Inter-department cricket tournament. Form your teams!',
      date: new Date(now + 21 * 24 * 60 * 60 * 1000),
      location: 'College Ground',
      category: 'Sports',
      organizer: student._id,
      capacity: 100,
    },
  ]);

  const marketplaceItems = await MarketplaceItem.create([
    {
      title: 'Data Structures Textbook',
      description: 'Barely used, all chapters in good condition.',
      price: 499,
      category: 'Books',
      condition: 'Like New',
      seller: student._id,
    },
    {
      title: 'Scientific Calculator',
      description: 'Casio fx-991ES Plus, works perfectly.',
      price: 800,
      category: 'Electronics',
      condition: 'Good',
      seller: student._id,
    },
    {
      title: 'Study Table',
      description: 'Wooden study table, sturdy and clean.',
      price: 1500,
      category: 'Furniture',
      condition: 'Good',
      seller: admin._id,
    },
  ]);

  const lostFoundItems = await LostFoundItem.create([
    {
      title: 'Lost: Black Wallet',
      description: 'Black leather wallet lost near the library.',
      type: 'lost',
      location: 'Central Library',
      contact: 'test@college.edu',
      reporter: student._id,
    },
    {
      title: 'Found: Blue Water Bottle',
      description: 'Blue steel water bottle found in the canteen.',
      type: 'found',
      location: 'Canteen',
      contact: 'admin@campus.edu',
      reporter: admin._id,
    },
  ]);

  console.log(`Created ${2} users`);
  console.log(`Created ${posts.length} posts`);
  console.log(`Created ${events.length} events`);
  console.log(`Created ${marketplaceItems.length} marketplace items`);
  console.log(`Created ${lostFoundItems.length} lost & found items`);
  console.log('Seed completed successfully');

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed Error:', err.message);
  process.exit(1);
});
