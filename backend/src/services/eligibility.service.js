export function checkEligibility(student, job) {
  const reasons = [];
  if (Number(student.cgpa || 0) < Number(job.minimumCGPA || 0)) reasons.push(`CGPA must be at least ${job.minimumCGPA}.`);
  if (Number(student.backlogs || 0) > Number(job.maximumBacklogs || 0)) reasons.push(`Maximum allowed backlogs: ${job.maximumBacklogs}.`);
  if (job.eligibleDepartments?.length && !job.eligibleDepartments.includes(student.department)) {
    reasons.push('Your department is not listed as eligible.');
  }
  if (job.graduationYear && Number(student.graduationYear) !== Number(job.graduationYear)) {
    reasons.push(`Graduation year must be ${job.graduationYear}.`);
  }
  if (new Date(job.applicationDeadline) < new Date()) reasons.push('The application deadline has passed.');
  if (job.status !== 'Published') reasons.push('This job is not currently accepting applications.');
  return { eligible: reasons.length === 0, reasons };
}
