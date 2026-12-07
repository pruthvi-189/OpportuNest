import mongoose from 'mongoose';

const placementOfficerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeId: { type: String, trim: true, unique: true, sparse: true },
  institution: String,
  department: String,
  designation: String,
  phone: String,
  permissions: [{ type: String }]
}, { timestamps: true });

export default mongoose.model('PlacementOfficer', placementOfficerSchema);
