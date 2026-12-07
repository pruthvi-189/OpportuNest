import Company from '../models/Company.js';
import { AppError } from '../utils/AppError.js';

export async function listCompanies(req, res) {
  const companies = await Company.find(req.user.role === 'student' ? { status: 'Active' } : {}).sort({ companyName: 1 });
  res.json({ success: true, data: { companies } });
}
export async function createCompany(req, res) {
  const company = await Company.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json({ success: true, data: { company } });
}
export async function getCompany(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company || (req.user.role === 'student' && company.status !== 'Active')) throw new AppError('Company not found.', 404);
  res.json({ success: true, data: { company } });
}
export async function updateCompany(req, res) {
  const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!company) throw new AppError('Company not found.', 404);
  res.json({ success: true, data: { company } });
}
export async function deleteCompany(req, res) {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) throw new AppError('Company not found.', 404);
  res.json({ success: true, message: 'Company removed.' });
}
