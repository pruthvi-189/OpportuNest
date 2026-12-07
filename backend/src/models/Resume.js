import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  originalFileName: { type: String, required: true },
  storageName: { type: String, required: true, unique: true },
  fileSize: { type: Number, required: true },
  mimeType: { type: String, default: 'application/pdf' },
  extractedText: { type: String, default: '' },
  analysis: mongoose.Schema.Types.Mixed
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);
