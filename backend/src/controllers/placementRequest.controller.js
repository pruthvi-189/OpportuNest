import PlacementAccessRequest from '../models/PlacementAccessRequest.js';
import PlacementOfficer from '../models/PlacementOfficer.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function submitPlacementRequest(req, res) {
  const email = req.body.email.toLowerCase();
  if (await User.exists({ email })) {
    throw new AppError('An account already uses this email address.', 409);
  }
  try {
    const request = await PlacementAccessRequest.create({ ...req.body, email });
    res.status(201).json({
      success: true,
      data: { request: { id: request.id, status: request.status } },
      message: 'Your request was submitted for administrator review.'
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A pending request already exists for this email address.', 409);
    }
    throw error;
  }
}

export async function listPlacementRequests(req, res) {
  const requests = await PlacementAccessRequest.find({ status: 'Pending' }).sort({ createdAt: 1 });
  res.json({ success: true, data: { requests } });
}

export async function approvePlacementRequest(req, res) {
  const request = await PlacementAccessRequest.findOne({ _id: req.params.id, status: 'Pending' });
  if (!request) throw new AppError('Pending placement access request not found.', 404);
  if (await User.exists({ email: request.email })) {
    throw new AppError('An account already uses this email address.', 409);
  }

  let user;
  try {
    user = await User.create({
      name: request.name,
      email: request.email,
      password: req.body.password,
      role: 'placement_officer',
      isActive: true
    });
    await PlacementOfficer.create({
      userId: user.id,
      employeeId: request.employeeId,
      institution: request.institution,
      department: request.department,
      designation: request.designation,
      phone: request.phone
    });
    request.status = 'Approved';
    request.reviewedBy = req.user.id;
    request.reviewedAt = new Date();
    await request.save();
  } catch (error) {
    if (user) {
      await PlacementOfficer.deleteOne({ userId: user.id });
      await User.findByIdAndDelete(user.id);
    }
    if (error.code === 11000) {
      throw new AppError('An account or employee ID already exists for this request.', 409);
    }
    throw error;
  }

  res.json({
    success: true,
    data: { officer: { id: user.id, name: user.name, email: user.email } },
    message: 'Placement cell account approved. Share the temporary password securely.'
  });
}

export async function rejectPlacementRequest(req, res) {
  const request = await PlacementAccessRequest.findOneAndUpdate(
    { _id: req.params.id, status: 'Pending' },
    { status: 'Rejected', reviewedBy: req.user.id, reviewedAt: new Date() },
    { new: true }
  );
  if (!request) throw new AppError('Pending placement access request not found.', 404);
  res.json({ success: true, message: 'Placement access request rejected.' });
}
