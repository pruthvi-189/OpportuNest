import User from '../models/User.js';
import Student from '../models/Student.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Placement from '../models/Placement.js';
import TestResult from '../models/TestResult.js';
import Interview from '../models/Interview.js';

export async function adminAnalytics(req, res) {
  const [students, officers, companies, jobs, applications, placed, salary, departments, companyHiring] = await Promise.all([
    Student.countDocuments(),
    User.countDocuments({ role: 'placement_officer' }),
    Company.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    Placement.distinct('studentId', { placementStatus: 'Accepted' }),
    Placement.aggregate([{ $match: { placementStatus: 'Accepted', salary: { $gt: 0 } } }, { $group: { _id: null, average: { $avg: '$salary' } } }]),
    Placement.aggregate([{ $match: { placementStatus: 'Accepted' } }, { $group: { _id: '$department', placements: { $sum: 1 } } }, { $sort: { placements: -1 } }]),
    Placement.aggregate([{ $match: { placementStatus: 'Accepted' } }, { $group: { _id: '$companyId', hires: { $sum: 1 } } }, { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } }, { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } }, { $project: { companyName: '$company.companyName', hires: 1 } }, { $sort: { hires: -1 } }, { $limit: 8 }])
  ]);
  const placedStudents = placed.length;
  res.json({ success: true, data: {
    totals: { students, placementOfficers: officers, companies, jobs, applications, placements: placedStudents },
    placementPercentage: students ? Math.round((placedStudents / students) * 1000) / 10 : 0,
    averageSalary: Math.round(salary[0]?.average || 0),
    departments,
    companies: companyHiring
  } });
}

export async function studentAnalytics(req, res) {
  const student = await Student.findOne({ userId: req.user.id });
  const [applications, tests, interviews, resume] = await Promise.all([
    student ? Application.countDocuments({ studentId: student.id }) : 0,
    student ? TestResult.find({ studentId: student.id }).select('percentage') : [],
    Interview.find({ studentId: student?.id, status: 'Completed' }).select('feedback.overallScore'),
    student?.resumeId ? Student.findById(student.id).populate('resumeId', 'analysis') : null
  ]);
  const aptitudeAverage = tests.length ? Math.round(tests.reduce((sum, item) => sum + item.percentage, 0) / tests.length) : 0;
  const interviewAverage = interviews.length ? Math.round(interviews.reduce((sum, item) => sum + (item.feedback?.overallScore || 0), 0) / interviews.length) : 0;
  const resumeScore = resume?.resumeId?.analysis?.score || 0;
  const readiness = Math.round(((student?.cgpa || 0) / 10 * 25) + (Math.min((student?.skills?.length || 0) / 10, 1) * 20) + (resumeScore / 100 * 20) + (aptitudeAverage / 100 * 20) + (interviewAverage / 100 * 15));
  res.json({ success: true, data: { applications, aptitudeAverage, interviewAverage, resumeScore, readiness } });
}
