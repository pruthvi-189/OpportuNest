import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  salary: Number,
  placementYear: { type: Number, required: true },
  department: String,
  placementStatus: { type: String, enum: ['Offered', 'Accepted', 'Declined'], default: 'Accepted' },
  offerDate: Date
}, { timestamps: true });
placementSchema.index({ studentId: 1, placementYear: 1 }, { unique: true });

export default mongoose.model('Placement', placementSchema);
