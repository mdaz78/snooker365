import express, { Router } from 'express';
import type { AppAuth } from './auth.ts';
import { HttpError, errorHandler } from './errors.ts';
import type { Programme } from './programme/index.ts';
import type { PlayStore } from './play/store.ts';
import type { ProgressStore } from './progress/store.ts';
import { playRouter } from './routes/play.ts';
import { progressRouter } from './routes/progress.ts';
import { weeksRouter } from './routes/weeks.ts';

export interface AppDependencies {
  programme: Programme;
  progressStore: ProgressStore;
  playStore: PlayStore;
  auth: AppAuth;
  /** Folder holding the built web app. Leave out to serve only the API. */
  webRoot?: string | undefined;
}

/** Builds the app without starting it, so tests can drive it directly. */
export function createApp({ programme, progressStore, playStore, auth, webRoot }: AppDependencies) {
  const app = express();
  app.disable('x-powered-by');

  // Before the JSON parser below: Better Auth reads request bodies itself.
  app.all('/api/auth/*splat', auth.handler);

  const api = Router();
  api.use(express.json({ limit: '16kb' }));
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use('/weeks', weeksRouter(programme));
  api.use('/progress', progressRouter(programme, progressStore, auth));
  api.use('/play', playRouter(playStore, auth));
  api.use(() => {
    throw new HttpError(404, 'Not found');
  });

  app.use('/api', api);
  if (webRoot) {
    app.use(express.static(webRoot));
    // The web app has its own router, so every other page address gets the same document.
    app.get('/{*path}', (_req, res) => {
      res.sendFile('index.html', { root: webRoot });
    });
  }
  app.use(errorHandler);
  return app;
}
