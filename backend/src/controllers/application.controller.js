import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Student from '../models/Student.js';
import Resume from '../models/Resume.js';
import Placement from '../models/Placement.js';
import Notification from '../models/Notification.js';
import { checkEligibility } from '../services/eligibility.service.js';
import { AppError } from '../utils/AppError.js';

export async function apply(req, res) {
  const [student, job] = await Promise.all([
    Student.findOne({ userId: req.user.id }),
    Job.findById(req.body.jobId)
  ]);
  if (!student) throw new AppError('Student profile not found.', 404);
  if (!job) throw new AppError('Job not found.', 404);
  const eligibility = checkEligibility(student, job);
  if (!eligibility.eligible) throw new AppError(eligibility.reasons.join(' '), 400);
  if (req.body.resumeId && !await Resume.exists({ _id: req.body.resumeId, studentId: student.id })) {
    throw new AppError('The selected resume is not available in your account.', 404);
  }
  const application = await Application.create({
    studentId: student.id, jobId: job.id, companyId: job.companyId,
    resumeId: req.body.resumeId || student.resumeId,
    statusHistory: [{ status: 'Applied', changedBy: req.user.id }]
  });
  res.status(201).json({ success: true, data: { application } });
}
export async function myApplications(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  if (!student) throw new AppError('Student profile not found.', 404);
  const applications = await Application.find({ studentId: student.id })
    .populate({ path: 'jobId', select: 'jobTitle jobType location salary applicationDeadline' })
    .populate({ path: 'companyId', select: 'companyName logo' }).sort({ appliedAt: -1 });
  res.json({ success: true, data: { applications } });
}
export async function getApplication(req, res) {
  const filter = { _id: req.params.id };
  if (req.user.role === 'student') {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) throw new AppError('Student profile not found.', 404);
    filter.studentId = student.id;
  }
  const application = await Application.findOne(filter)
    .populate({ path: 'jobId', populate: { path: 'companyId', select: 'companyName logo' } })
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } });
  if (!application) throw new AppError('Application not found.', 404);
  res.json({ success: true, data: { application } });
}
export async function listJobApplications(req, res) {
  const applications = await Application.find({ jobId: req.params.jobId })
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } }).sort({ appliedAt: -1 });
  res.json({ success: true, data: { applications } });
}
export async function updateStatus(req, res) {
  const allowed = ['Under Review', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected'];
  if (!allowed.includes(req.body.status)) throw new AppError('Invalid application status.', 400);
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found.', 404);
  let selectedStudent;
  let selectedJob;
  let priorPlacement;
  let placementYear;
  if (req.body.status === 'Selected' && application.status !== 'Selected') {
    [selectedStudent, selectedJob] = await Promise.all([
      Student.findById(application.studentId),
      Job.findById(application.jobId)
    ]);
    if (selectedStudent && selectedJob) {
      placementYear = selectedJob.graduationYear || new Date().getFullYear();
      priorPlacement = await Placement.findOne({ studentId: selectedStudent.id, placementYear });
      if (priorPlacement && String(priorPlacement.companyId) !== String(application.companyId)) {
        throw new AppError('This student already has an accepted placement recorded for that year.', 409);
      }
    }
  }
  application.status = req.body.status;
  application.remarks = req.body.remarks;
  application.statusHistory.push({ status: req.body.status, changedBy: req.user.id });
  await application.save();
  if (selectedStudent && selectedJob) {
    if (!priorPlacement) {
      await Placement.create({
        studentId: selectedStudent.id, companyId: application.companyId, jobId: selectedJob.id,
        salary: selectedJob.salary, placementYear, department: selectedStudent.department,
        placementStatus: 'Accepted', offerDate: new Date()
      });
    }
    selectedStudent.placementStatus = 'Placed';
    await selectedStudent.save();
  }
  const student = await Student.findById(application.studentId);
  if (student) {
    await Notification.create({
      userId: student.userId,
      title: 'Application status updated',
      message: `Your application status has changed to ${application.status}.`,
      type: 'application'
    });
  }
  res.json({ success: true, data: { application } });
}
