import Student from '../models/Student.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function getProfile(req, res) {
  const student = await Student.findOne({ userId: req.user.id }).populate('resumeId', 'originalFileName createdAt analysis');
  res.json({ success: true, data: { student } });
}

export async function updateProfile(req, res) {
  const { name, phone, college, department, graduationYear, cgpa, backlogs, skills, programmingLanguages, projects, certifications, internships } = req.body;
  const profile = { phone, college, department, graduationYear, cgpa, backlogs, skills, programmingLanguages, projects, certifications, internships };
  for (const key of Object.keys(profile)) if (profile[key] === undefined) delete profile[key];
  const student = await Student.findOneAndUpdate({ userId: req.user.id }, profile, { new: true, runValidators: true });
  if (!student) throw new AppError('Student profile not found.', 404);
  if (name) await User.findByIdAndUpdate(req.user.id, { name });
  res.json({ success: true, data: { student } });
}

export async function listStudents(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = req.query.search ? { department: new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {};
  const [students, total] = await Promise.all([
    Student.find(filter).populate('userId', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Student.countDocuments(filter)
  ]);
  res.json({ success: true, data: { students, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}

export async function getStudent(req, res) {
  const student = await Student.findById(req.params.id).populate('userId', 'name email isActive');
  if (!student) throw new AppError('Student profile not found.', 404);
  res.json({ success: true, data: { student } });
}

export async function updateStudent(req, res) {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!student) throw new AppError('Student profile not found.', 404);
  res.json({ success: true, data: { student } });
}
