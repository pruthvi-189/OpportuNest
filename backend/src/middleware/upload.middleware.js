import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { AppError } from '../utils/AppError.js';

const resumeDirectory = path.resolve('uploads/resumes');
const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, resumeDirectory),
  filename: (req, file, callback) => callback(null, `${randomUUID()}.pdf`)
});

export const resumeUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || path.extname(file.originalname).toLowerCase() !== '.pdf') {
      return callback(new AppError('Only PDF resumes up to 5 MB are allowed.', 400));
    }
    callback(null, true);
  }
});
