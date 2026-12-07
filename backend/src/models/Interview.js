import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  role: { type: String, required: true },
  category: { type: String, enum: ['Technical', 'HR', 'Behavioural', 'Programming'], required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  questions: [{ prompt: String, answer: String, score: Number, feedback: String }],
  status: { type: String, enum: ['In Progress', 'Completed'], default: 'In Progress' },
  startedAt: { type: Date, default: Date.now },
  completedAt: Date,
  feedback: mongoose.Schema.Types.Mixed
}, { timestamps: true });

export default mongoose.model('Interview', interviewSchema);
