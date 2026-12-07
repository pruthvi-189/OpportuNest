import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import AptitudeTest from '../models/AptitudeTest.js';

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
}

async function upsertAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding.');
  }

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ name: 'OpportuNest Admin', email, password, role: 'admin' });
  } else {
    admin.name = 'OpportuNest Admin';
    admin.password = password;
    admin.role = 'admin';
    admin.isActive = true;
    await admin.save();
  }
  return admin;
}

async function seed() {
  await connectDatabase();
  const [admin, officer, studentUser] = await Promise.all([
    upsertAdmin(),
    upsertUser({ name: 'Priya Sharma', email: 'officer@opportunest.local', password: 'OfficerPass123!', role: 'placement_officer' }),
    upsertUser({ name: 'Aarav Mehta', email: 'student@opportunest.local', password: 'StudentPass123!', role: 'student' })
  ]);
  await User.updateOne(
    { email: 'admin@opportunest.local', _id: { $ne: admin._id } },
    { $set: { isActive: false } }
  );
  const student = await Student.findOneAndUpdate(
    { userId: studentUser.id },
    { $setOnInsert: { registrationNumber: 'CS2026-014', department: 'Computer Science', graduationYear: new Date().getFullYear() + 1, cgpa: 8.4, backlogs: 0, skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'] } },
    { upsert: true, new: true }
  );
  let company = await Company.findOne({ companyName: 'Northstar Technologies' });
  if (!company) company = await Company.create({ companyName: 'Northstar Technologies', industry: 'Software', description: 'Product engineering and cloud platforms.', location: 'Bengaluru', status: 'Active', createdBy: officer.id });
  if (!await Job.exists({ jobTitle: 'Graduate Software Engineer', companyId: company.id })) {
    await Job.create({
      companyId: company.id, jobTitle: 'Graduate Software Engineer',
      description: 'Build reliable web services and user experiences with a collaborative engineering team.',
      jobType: 'Full-time', requiredSkills: ['JavaScript', 'React', 'Node.js'],
      minimumCGPA: 7, eligibleDepartments: ['Computer Science', 'Information Technology'],
      graduationYear: student.graduationYear, maximumBacklogs: 0, salary: 900000,
      location: 'Bengaluru', applicationDeadline: new Date(Date.now() + 60 * 86400000),
      vacancies: 4, status: 'Published', createdBy: officer.id
    });
  }
  if (!await AptitudeTest.exists({ title: 'Reasoning warm-up' })) {
    await AptitudeTest.create({
      title: 'Reasoning warm-up', category: 'Logical Reasoning', description: 'A short practice set.',
      duration: 10, createdBy: officer.id, status: 'Published',
      questions: [
        { prompt: 'What comes next: 2, 4, 8, 16, ...?', options: ['18', '24', '32', '34'], correctAnswer: 2, explanation: 'Each number doubles.' },
        { prompt: 'Which word does not belong?', options: ['Circle', 'Square', 'Triangle', 'Blue'], correctAnswer: 3, explanation: 'Blue is a color; the others are shapes.' }
      ]
    });
  }
  console.log(`Seed complete: ${admin.email}, ${officer.email}, ${studentUser.email}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
