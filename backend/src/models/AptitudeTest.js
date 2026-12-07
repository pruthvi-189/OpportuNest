import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswer: { type: Number, required: true, min: 0 },
  explanation: String,
  marks: { type: Number, default: 1, min: 1 }
}, { _id: true });

const aptitudeTestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'], required: true },
  description: String,
  duration: { type: Number, min: 1, required: true },
  questions: { type: [questionSchema], validate: (questions) => questions.length > 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Draft', 'Published', 'Closed'], default: 'Published' }
}, { timestamps: true });

export default mongoose.model('AptitudeTest', aptitudeTestSchema);
