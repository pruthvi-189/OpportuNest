import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  registrationNumber: z.string().trim().max(40).optional(),
  department: z.string().trim().max(100).optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2100).optional()
});
export const placementRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  institution: z.string().trim().min(2).max(150),
  employeeId: z.string().trim().max(40).optional(),
  department: z.string().trim().max(100).optional(),
  designation: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30)
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  portal: z.enum(['student', 'placement_officer', 'admin']).optional()
});
export const jobSchema = z.object({
  companyId: z.string().min(1),
  jobTitle: z.string().trim().min(2).max(150),
  description: z.string().trim().min(20).max(10000),
  jobType: z.enum(['Full-time', 'Internship', 'Part-time']),
  requiredSkills: z.array(z.string().trim().min(1)).default([]),
  minimumCGPA: z.coerce.number().min(0).max(10).default(0),
  eligibleDepartments: z.array(z.string().trim()).default([]),
  graduationYear: z.coerce.number().int().optional(),
  maximumBacklogs: z.coerce.number().int().min(0).default(0),
  salary: z.coerce.number().min(0).optional(),
  location: z.string().trim().max(150).default(''),
  applicationDeadline: z.coerce.date(),
  vacancies: z.coerce.number().int().min(1).default(1),
  status: z.enum(['Draft', 'Published', 'Closed']).default('Published')
});
export const companySchema = z.object({
  companyName: z.string().trim().min(2).max(150),
  website: z.string().url().optional().or(z.literal('')),
  industry: z.string().trim().max(100).default(''),
  description: z.string().trim().max(4000).default(''),
  location: z.string().trim().max(150).default(''),
  contactPerson: z.string().trim().max(100).optional(),
  contactEmail: z.string().email().optional().or(z.literal(''))
});
export const studentProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  registrationNumber: z.string().trim().max(40).optional(),
  phone: z.string().trim().max(30).optional(),
  college: z.string().trim().max(150).optional(),
  department: z.string().trim().max(100).optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2100).optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  backlogs: z.coerce.number().int().min(0).max(100).optional(),
  skills: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  programmingLanguages: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  projects: z.array(z.object({
    title: z.string().trim().max(150).optional(),
    description: z.string().max(2000).optional(),
    technologies: z.array(z.string().max(80)).max(30).optional(),
    link: z.string().url().optional().or(z.literal(''))
  })).max(30).optional(),
  certifications: z.array(z.object({
    name: z.string().trim().max(150).optional(),
    issuer: z.string().trim().max(150).optional(),
    date: z.coerce.date().optional()
  })).max(50).optional(),
  internships: z.array(z.object({
    company: z.string().trim().max(150).optional(),
    role: z.string().trim().max(150).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    description: z.string().max(2000).optional()
  })).max(30).optional()
}).strict();
