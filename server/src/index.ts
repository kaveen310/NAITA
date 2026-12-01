import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { seedDatabaseIfEmpty } from './db/seed.js';
import {
  ensureLatestDatabaseFromFirestore,
  syncDatabaseToFirestore,
  shouldRunInitialFirestoreSync,
} from './db/firestoreSync.js';
import { securityHeaders, publicRateLimiter, verifySameOriginForMutations, noStoreCache } from './middleware/security.js';
import { env as appEnv } from './config/env.js';
import publicRoutes from './routes/public.js';
import applicationRoutes from './routes/applications.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  seedDatabaseIfEmpty();
  if (shouldRunInitialFirestoreSync()) {
    syncDatabaseToFirestore().catch((err) => console.error('Initial Firestore sync error:', err));
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use('/api', publicRateLimiter);
  app.use('/api', verifySameOriginForMutations);

  // Ensure every warm serverless instance pulls the latest Firestore snapshot before reading/writing
  app.use('/api', async (_req, _res, next) => {
    try {
      await ensureLatestDatabaseFromFirestore();
    } catch (err) {
      console.error('Firestore freshness check error:', err);
    }
    next();
  });

  // Persist database changes to Firebase Firestore before completing mutating requests
  app.use('/api', (req, res, next) => {
    if (env.dbDriver !== 'firestore' || ['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      next();
      return;
    }
    const origEnd = res.end.bind(res);
    let synced = false;
    (res as any).end = function (...args: any[]) {
      if (!synced && res.statusCode < 400) {
        synced = true;
        syncDatabaseToFirestore()
          .catch((err) => console.error('Firestore sync error:', err))
          .finally(() => {
            origEnd(...args);
          });
        return res;
      }
      return origEnd(...args);
    };
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'naita-official-portal', dbDriver: env.dbDriver, timestamp: new Date().toISOString() });
  });

  app.use('/api/public', noStoreCache, publicRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api', applicationRoutes);
  app.use('/api/auth', noStoreCache, authRoutes);
  app.use('/api/admin', noStoreCache, adminRoutes);

  // Serve public uploaded media assets safely (private applicant documents stay isolated)
  const publicUploadsDir = path.join(appEnv.uploadDir, 'public');
  fs.mkdirSync(publicUploadsDir, { recursive: true });
  app.use('/naita-uploads', express.static(publicUploadsDir, { dotfiles: 'deny', index: false, maxAge: '1d' }));

  // Serve sitemap cleanly at root as well
  app.get('/sitemap.xml', (req, res) => {
    res.redirect(301, '/api/public/sitemap.xml');
  });

  // Production SPA static serving
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1d' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = Number(err?.status) || 500;
    console.error('Unhandled server error:', err?.message || err);
    res.status(status).json({
      error: status < 500 || env.nodeEnv !== 'production' ? err?.message || 'Request failed' : 'Internal server error',
    });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  ensureLatestDatabaseFromFirestore().then(() => {
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`NAITA Official Portal API listening on http://localhost:${env.port}`);
    });
  });
}
