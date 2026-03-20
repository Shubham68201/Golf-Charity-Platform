import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Charity from '../models/Charity.js';
import Draw from '../models/Draw.js';
import Winner from '../models/Winner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    // Clear existing data
    await User.deleteMany({ role: 'user' }); // Keep admins maybe? No, let's just clear for example.
    await Charity.deleteMany({});
    await Draw.deleteMany({});
    await Winner.deleteMany({});

    console.log('Existing data cleared.');

    // 1. Create Charities
    const charities = await Charity.insertMany([
      {
        name: 'Green Fairways Foundation',
        description: 'Providing golf equipment and training to underprivileged youth.',
        website: 'https://greenfairways.org',
        isFeatured: true,
      },
      {
        name: 'Eagle Relief Fund',
        description: 'Supporting families affected by natural disasters through golf fundraisers.',
        website: 'https://eaglerelief.org',
      },
      {
        name: 'Birdie Educational Trust',
        description: 'Scholarships for student-athletes pursuing higher education.',
        website: 'https://birdietrust.edu',
      }
    ]);

    console.log('Charities created.');

    // 2. Create Users
    const users = await User.insertMany([
      {
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        password: 'password123',
        subscription: { status: 'active', plan: 'monthly', startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
        scores: [{ value: 38 }, { value: 42 }, { value: 35 }],
        charity: charities[0]._id,
        charityPercentage: 15,
      },
      {
        name: 'Priya Patel',
        email: 'priya@example.com',
        password: 'password123',
        subscription: { status: 'active', plan: 'yearly', startDate: new Date(), endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
        scores: [{ value: 40 }, { value: 45 }],
        charity: charities[1]._id,
        charityPercentage: 20,
      },
      {
        name: 'Amit Singh',
        email: 'amit@example.com',
        password: 'password123',
        subscription: { status: 'inactive' },
        scores: [],
      }
    ]);

    console.log('Users created.');

    // 3. Create Draws
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const year = now.getFullYear();
    const lastMonthYear = currentMonth === 1 ? year - 1 : year;

    const draws = await Draw.insertMany([
      {
        month: lastMonth,
        year: lastMonthYear,
        numbers: [7, 14, 23, 31, 42],
        type: 'algorithmic',
        status: 'published',
        prizePool: { total: 50000, fiveMatch: 20000, fourMatch: 17500, threeMatch: 12500 },
      },
      {
        month: currentMonth,
        year: year,
        numbers: [5, 12, 19, 28, 45],
        type: 'random',
        status: 'simulated',
        prizePool: { total: 25000, fiveMatch: 10000, fourMatch: 8750, threeMatch: 6250 },
      }
    ]);

    console.log('Draws created.');

    // 4. Create Winners
    await Winner.insertMany([
      {
        user: users[0]._id,
        draw: draws[0]._id,
        matchCount: 3,
        matchedNumbers: [7, 14, 23],
        prizeAmount: 1250,
        status: 'paid',
      },
      {
        user: users[1]._id,
        draw: draws[0]._id,
        matchCount: 4,
        matchedNumbers: [7, 14, 23, 31],
        prizeAmount: 8750,
        status: 'verified',
        proofImageUrl: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
      }
    ]);

    console.log('Winners created.');
    console.log('Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
