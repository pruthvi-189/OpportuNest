import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 5000);

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
  }
  await fs.mkdir(path.resolve('uploads/resumes'), { recursive: true });
  await connectDatabase();
  app.listen(port, () => console.log(`OpportuNest API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Unable to start OpportuNest API:', error.message);
  process.exitCode = 1;
});
