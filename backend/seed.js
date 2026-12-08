require('dotenv').config();

const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

async function seedHubs() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const hub of SEED_HUBS) {
    await Hub.findOneAndUpdate(
      { name: hub.name },
      { $setOnInsert: hub },
      { upsert: true, new: true, runValidators: true }
    );
  }

  const totalHubs = await Hub.countDocuments();
  console.log(`Hub seeding complete. Total hubs in collection: ${totalHubs}`);
}

seedHubs()
  .then(() => mongoose.disconnect())
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  });
