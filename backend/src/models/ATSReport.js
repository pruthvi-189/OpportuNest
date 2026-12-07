import mongoose from 'mongoose';

const atsReportSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  overallScore: { type: Number, min: 0, max: 100, required: true },
  matchedSkills: [String],
  missingSkills: [String],
  strengths: [String],
  weaknesses: [String],
  suggestions: [String]
}, { timestamps: true });

export default mongoose.model('ATSReport', atsReportSchema);
