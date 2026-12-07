import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import authRoutes from './routes/auth.routes.js';
import studentRoutes from './routes/student.routes.js';
import companyRoutes from './routes/company.routes.js';
import jobRoutes from './routes/job.routes.js';
import applicationRoutes from './routes/application.routes.js';
import resumeRoutes from './routes/resume.routes.js';
import aptitudeRoutes from './routes/aptitude.routes.js';
import interviewRoutes from './routes/interview.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import placementOfficerRoutes from './routes/placementOfficer.routes.js';
import placementRequestRoutes from './routes/placementRequest.routes.js';
import atsRoutes from './routes/ats.routes.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import { AppError } from './utils/AppError.js';

const app = express();
const api = '/api/v1';
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim());

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new AppError('Origin is not allowed.', 403));
  },
  credentials: true
}));
app.use((req, res, next) => {
  if (req.get('origin') && !allowedOrigins.includes(req.get('origin'))) {
    return next(new AppError('Origin is not allowed.', 403));
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.get(`${api}/health`, (req, res) => res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } }));
app.use(`${api}/auth`, rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }), authRoutes);
app.use(`${api}/students`, studentRoutes);
app.use(`${api}/placement-officers`, placementOfficerRoutes);
app.use(`${api}/placement-requests`, placementRequestRoutes);
app.use(`${api}/companies`, companyRoutes);
app.use(`${api}/jobs`, jobRoutes);
app.use(`${api}/applications`, applicationRoutes);
app.use(`${api}/resumes`, resumeRoutes);
app.use(`${api}/ats`, atsRoutes);
app.use(`${api}/aptitude`, aptitudeRoutes);
app.use(`${api}/interviews`, interviewRoutes);
app.use(`${api}/analytics`, analyticsRoutes);
app.use(`${api}/notifications`, notificationRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
