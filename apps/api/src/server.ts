import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app.ts';
import { appAuth, migrateAuth } from './auth.ts';
import { programme } from './programme/index.ts';
import { openStorage } from './storage.ts';

const port = Number(process.env.PORT ?? 3000);
const { progressStore, playStore, auth } = openStorage();
await migrateAuth(auth);

// Present after `npm run build`. In development, Vite serves the web app instead.
const webBuild = path.join(import.meta.dirname, '../../web/dist');
const webRoot = existsSync(path.join(webBuild, 'index.html')) ? webBuild : undefined;

const app = createApp({ programme, progressStore, playStore, auth: appAuth(auth), webRoot });
const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`${webRoot ? 'App' : 'API'} listening on http://localhost:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close(() => void progressStore.close()));
}
