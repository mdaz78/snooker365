import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app.ts';
import { programme } from './programme/index.ts';
import { createSqliteProgressStore } from './progress/sqlite-store.ts';

const port = Number(process.env.PORT ?? 3000);
const databasePath =
  process.env.DATABASE_PATH ?? path.join(import.meta.dirname, '../data/snooker365.db');

mkdirSync(path.dirname(databasePath), { recursive: true });
const progressStore = createSqliteProgressStore(databasePath);

const server = createApp({ programme, progressStore }).listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close(() => progressStore.close()));
}
