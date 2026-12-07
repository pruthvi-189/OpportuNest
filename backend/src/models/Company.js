import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  logo: String,
  website: String,
  industry: String,
  description: String,
  location: String,
  contactPerson: String,
  contactEmail: String,
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Company', companySchema);
