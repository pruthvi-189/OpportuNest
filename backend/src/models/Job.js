import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  jobTitle: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  jobType: { type: String, enum: ['Full-time', 'Internship', 'Part-time'], required: true },
  requiredSkills: [String],
  minimumCGPA: { type: Number, min: 0, max: 10, default: 0 },
  eligibleDepartments: [String],
  graduationYear: Number,
  maximumBacklogs: { type: Number, min: 0, default: 0 },
  salary: Number,
  location: String,
  applicationDeadline: { type: Date, required: true },
  vacancies: { type: Number, min: 1, default: 1 },
  recruitmentRounds: [String],
  status: { type: String, enum: ['Draft', 'Published', 'Closed'], default: 'Published' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
jobSchema.index({ status: 1, applicationDeadline: 1 });

export default mongoose.model('Job', jobSchema);
