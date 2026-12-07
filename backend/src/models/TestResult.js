import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeTest', required: true },
  answers: [{ questionId: mongoose.Schema.Types.ObjectId, selectedAnswer: Number, isCorrect: Boolean }],
  totalQuestions: Number,
  correctAnswers: Number,
  incorrectAnswers: Number,
  score: Number,
  percentage: Number,
  timeTaken: Number,
  submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('TestResult', testResultSchema);
