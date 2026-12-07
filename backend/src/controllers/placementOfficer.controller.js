import User from '../models/User.js';
import PlacementOfficer from '../models/PlacementOfficer.js';
import { AppError } from '../utils/AppError.js';

export async function listOfficers(req, res) {
  const officers = await PlacementOfficer.find().populate('userId', 'name email isActive').sort({ createdAt: -1 });
  res.json({ success: true, data: { officers } });
}

export async function createOfficer(req, res) {
  const user = await User.create({ name: req.body.name, email: req.body.email, password: req.body.password, role: 'placement_officer' });
  try {
    const officer = await PlacementOfficer.create({
      userId: user.id,
      employeeId: req.body.employeeId,
      institution: req.body.institution,
      department: req.body.department,
      designation: req.body.designation,
      phone: req.body.phone
    });
    res.status(201).json({ success: true, data: { officer: { ...officer.toObject(), userId: { id: user.id, name: user.name, email: user.email } } } });
  } catch (error) {
    await User.findByIdAndDelete(user.id);
    if (error.code === 11000) throw new AppError('An account with this email or employee ID already exists.', 409);
    throw error;
  }
}
