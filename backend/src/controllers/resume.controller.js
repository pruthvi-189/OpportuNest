import fs from 'node:fs/promises';
import path from 'node:path';
import Student from '../models/Student.js';
import Resume from '../models/Resume.js';
import ATSReport from '../models/ATSReport.js';
import Job from '../models/Job.js';
import { analyzeResume, extractPdfText } from '../services/resume.service.js';
import { scoreResumeAgainstJob } from '../services/ats.service.js';
import { AppError } from '../utils/AppError.js';

export async function uploadResume(req, res) {
  if (!req.file) throw new AppError('Choose a PDF file to upload.', 400);
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) throw new AppError('Student profile not found.', 404);
    const extractedText = await extractPdfText(req.file.path);
    const resume = await Resume.create({
      studentId: student.id,
      originalFileName: path.basename(req.file.originalname).slice(0, 180),
      storageName: req.file.filename,
      fileSize: req.file.size,
      extractedText
    });
    student.resumeId = resume.id;
    await student.save();
    res.status(201).json({ success: true, data: { resume: { ...resume.toObject(), extractedText: undefined } } });
  } catch (error) {
    await fs.unlink(req.file.path).catch((cleanupError) => console.error('Unable to remove invalid uploaded PDF:', cleanupError.message));
    throw error;
  }
}
export async function myResumes(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const resumes = student ? await Resume.find({ studentId: student.id }).select('-extractedText').sort({ createdAt: -1 }) : [];
  res.json({ success: true, data: { resumes } });
}
export async function getResume(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const resume = await Resume.findOne({ _id: req.params.id, studentId: student?.id }).select('-extractedText');
  if (!resume) throw new AppError('Resume not found.', 404);
  res.json({ success: true, data: { resume } });
}
export async function downloadResume(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const query = { _id: req.params.id };
  if (req.user.role === 'student') query.studentId = student?.id;
  const resume = await Resume.findOne(query);
  if (!resume) throw new AppError('Resume not found.', 404);
  const filePath = path.resolve('uploads/resumes', resume.storageName);
  res.type('application/pdf').set('Content-Disposition', `inline; filename="${encodeURIComponent(resume.originalFileName)}"`);
  res.sendFile(filePath, (error) => { if (error && !res.headersSent) res.status(error.statusCode || 404).json({ success: false, message: 'Resume file not found.' }); });
}
export async function deleteResume(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const resume = await Resume.findOne({ _id: req.params.id, studentId: student?.id });
  if (!resume) throw new AppError('Resume not found.', 404);
  await Promise.all([
    fs.unlink(path.resolve('uploads/resumes', resume.storageName)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    }),
    Resume.deleteOne({ _id: resume.id }),
    ATSReport.deleteMany({ resumeId: resume.id })
  ]);
  if (String(student.resumeId) === String(resume.id)) {
    const latest = await Resume.findOne({ studentId: student.id }).sort({ createdAt: -1 });
    student.resumeId = latest?._id;
    await student.save();
  }
  res.json({ success: true, message: 'Resume deleted.' });
}
export async function analyze(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const resume = await Resume.findOne({ _id: req.params.id, studentId: student?.id });
  if (!resume) throw new AppError('Resume not found.', 404);
  resume.analysis = await analyzeResume(resume.extractedText);
  await resume.save();
  res.json({ success: true, data: { analysis: resume.analysis } });
}
export async function analyzeATS(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const [resume, job] = await Promise.all([
    Resume.findOne({ _id: req.body.resumeId, studentId: student?.id }),
    Job.findById(req.body.jobId)
  ]);
  if (!resume || !job) throw new AppError('Resume or job not found.', 404);
  const report = await ATSReport.create({
    studentId: student.id, resumeId: resume.id, jobId: job.id,
    ...await scoreResumeAgainstJob(resume.extractedText, job)
  });
  res.status(201).json({ success: true, data: { report, disclaimer: 'Estimated compatibility only; not an actual employer ATS result.' } });
}
export async function atsReports(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const reports = student ? await ATSReport.find({ studentId: student.id }).populate('jobId', 'jobTitle').sort({ createdAt: -1 }) : [];
  res.json({ success: true, data: { reports } });
}
export async function getATSReport(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const report = await ATSReport.findOne({ _id: req.params.id, studentId: student?.id })
    .populate('jobId', 'jobTitle').populate('resumeId', 'originalFileName');
  if (!report) throw new AppError('ATS report not found.', 404);
  res.json({ success: true, data: { report } });
}
