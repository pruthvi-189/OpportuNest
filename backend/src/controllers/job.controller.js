import Job from '../models/Job.js';
import Student from '../models/Student.js';
import { checkEligibility } from '../services/eligibility.service.js';
import { AppError } from '../utils/AppError.js';

export async function listJobs(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = req.user.role === 'student' ? { status: 'Published', applicationDeadline: { $gte: new Date() } } : {};
  if (req.query.search) filter.jobTitle = { $regex: String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (req.query.type) filter.jobType = req.query.type;
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('companyId', 'companyName logo industry location').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  res.json({ success: true, data: { jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}
export async function createJob(req, res) {
  const job = await Job.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json({ success: true, data: { job } });
}
export async function getJob(req, res) {
  const job = await Job.findById(req.params.id).populate('companyId');
  if (!job) throw new AppError('Job not found.', 404);
  res.json({ success: true, data: { job } });
}
export async function updateJob(req, res) {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!job) throw new AppError('Job not found.', 404);
  res.json({ success: true, data: { job } });
}
export async function deleteJob(req, res) {
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) throw new AppError('Job not found.', 404);
  res.json({ success: true, message: 'Job removed.' });
}
export async function eligibility(req, res) {
  const [student, job] = await Promise.all([
    Student.findOne({ userId: req.user.id }),
    Job.findById(req.params.id)
  ]);
  if (!student) throw new AppError('Student profile not found.', 404);
  if (!job) throw new AppError('Job not found.', 404);
  res.json({ success: true, data: checkEligibility(student, job) });
}
