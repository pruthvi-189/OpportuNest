import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  registrationNumber: { type: String, trim: true },
  phone: String,
  college: String,
  department: { type: String, trim: true, default: '' },
  graduationYear: Number,
  cgpa: { type: Number, min: 0, max: 10, default: 0 },
  backlogs: { type: Number, min: 0, default: 0 },
  skills: [String],
  programmingLanguages: [String],
  projects: [{ title: String, description: String, technologies: [String], link: String }],
  certifications: [{ name: String, issuer: String, date: Date }],
  internships: [{ company: String, role: String, startDate: Date, endDate: Date, description: String }],
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  placementStatus: { type: String, enum: ['Seeking', 'Placed', 'Not seeking'], default: 'Seeking' }
}, { timestamps: true });

export default mongoose.model('Student', studentSchema);
