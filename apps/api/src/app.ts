import express, { Router } from 'express';
import { HttpError, errorHandler } from './errors.ts';
import type { Programme } from './programme/index.ts';
import { weeksRouter } from './routes/weeks.ts';

export interface AppDependencies {
  programme: Programme;
}

/** Builds the app without starting it, so tests can drive it directly. */
export function createApp({ programme }: AppDependencies) {
  const app = express();
  app.disable('x-powered-by');

  const api = Router();
  api.use(express.json({ limit: '16kb' }));
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use('/weeks', weeksRouter(programme));
  api.use(() => {
    throw new HttpError(404, 'Not found');
  });

  app.use('/api', api);
  app.use(errorHandler);
  return app;
}
