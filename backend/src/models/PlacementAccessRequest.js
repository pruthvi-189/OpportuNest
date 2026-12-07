import mongoose from 'mongoose';

const placementAccessRequestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  institution: { type: String, required: true, trim: true, maxlength: 150 },
  employeeId: { type: String, trim: true, maxlength: 40 },
  department: { type: String, trim: true, maxlength: 100 },
  designation: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date
}, { timestamps: true });

placementAccessRequestSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { status: 'Pending' } }
);

export default mongoose.model('PlacementAccessRequest', placementAccessRequestSchema);
