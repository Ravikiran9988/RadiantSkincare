const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Doctor = require('./models/Doctor');

dotenv.config();

const DEFAULT_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#FCE7F3"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#6B46C1">MD</text></svg>'
  );

const seedPassword = process.env.SEED_DOCTOR_PASSWORD;
if (!seedPassword || seedPassword.length < 8) {
  console.error('❌ SEED_DOCTOR_PASSWORD (min 8 chars) environment variable is required.');
  process.exit(1);
}

const doctorProfiles = [
  {
    name: 'Dr. Aarti Rao',
    specialization: 'Acne, Rosacea & Inflammatory Conditions',
    experience: '12 years',
    languages: ['English', 'Hindi'],
    email: 'aarti@radiantskin.in',
  },
  {
    name: 'Dr. Kabir Mehta',
    specialization: 'Eczema, Sensitivity & Barrier Repair',
    experience: '9 years',
    languages: ['English', 'Gujarati', 'Hindi'],
    email: 'kabir@radiantskin.in',
  },
  {
    name: 'Dr. Sneha Iyer',
    specialization: 'Pigmentation, Melasma & Brightening',
    experience: '7 years',
    languages: ['English', 'Tamil'],
    email: 'sneha@radiantskin.in',
  },
  {
    name: 'Dr. Rohan Verma',
    specialization: 'Psoriasis & Chronic Scalp Care',
    experience: '11 years',
    languages: ['English', 'Hindi', 'Punjabi'],
    email: 'rohan@radiantskin.in',
  },
  {
    name: 'Dr. Nidhi Kulkarni',
    specialization: 'Pediatric & Sensitive Dermatology',
    experience: '10 years',
    languages: ['English', 'Marathi'],
    email: 'nidhi@radiantskin.in',
  },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI environment variable is required.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Doctor.deleteMany({});
    await Doctor.create(
      doctorProfiles.map((doc) => ({
        ...doc,
        avatar: DEFAULT_AVATAR,
        password: seedPassword,
      }))
    );
    console.log(`✅ Seeded ${doctorProfiles.length} doctor profiles.`);
  } catch (err) {
    console.error('❌ Error seeding doctors:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDoctors();
