import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { readDb } from './data/store.js';
import { adminRouter } from './routes/admin.js';
import { ordersRouter } from './routes/orders.js';
import { publicRouter } from './routes/public.js';

export function createApp() {
  // Ensure database seed is initialized on startup
  readDb();

  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );
  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'wimpression-api' });
  });

  app.use('/api', publicRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/admin', adminRouter);

  // Serve built frontend in production / preview mode if client/dist exists
  if (fs.existsSync(env.paths.clientDistDir)) {
    app.use(express.static(env.paths.clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(env.paths.clientDistDir, 'index.html'));
    });
  }

  return app;
}

const currentFilePath = path.resolve(fileURLToPath(import.meta.url));
const entryFilePath = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (currentFilePath === entryFilePath) {
  const app = createApp();
  app.listen(env.port, () => {
    console.log(
      `[WIMPRESSION API] Listening on http://localhost:${env.port} (${env.nodeEnv})`,
    );
    if (env.isDefaultAdminPassword) {
      console.log(
        '[WIMPRESSION API] Using default local review ADMIN_PASSWORD. Set ADMIN_PASSWORD & SESSION_SECRET in .env before deployment.',
      );
    }
  });
}
