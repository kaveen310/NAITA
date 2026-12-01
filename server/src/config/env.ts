import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'naita-dev-secret-do-not-use-in-production-2026',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:4000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  dbDriver: (process.env.DB_DRIVER || 'sqlite') as 'sqlite' | 'firestore',
  sqlitePath: path.resolve(process.cwd(), process.env.SQLITE_PATH || './data/naita.sqlite'),
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads'),
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  adminDefaultEmail: process.env.ADMIN_DEFAULT_EMAIL || 'admin@naita.gov.lk',
  adminDefaultPassword: process.env.ADMIN_DEFAULT_PASSWORD || 'NaitaAdmin@2026!',
};
