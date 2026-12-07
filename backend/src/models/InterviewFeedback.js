import mongoose from 'mongoose';

const interviewFeedbackSchema = new mongoose.Schema({
  interviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true, unique: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  questionScores: [{ score: Number, feedback: String }],
  technicalAccuracy: Number,
  relevance: Number,
  communication: Number,
  overallScore: Number,
  strengths: [String],
  weaknesses: [String],
  suggestions: [String]
}, { timestamps: true });

export default mongoose.model('InterviewFeedback', interviewFeedbackSchema);
