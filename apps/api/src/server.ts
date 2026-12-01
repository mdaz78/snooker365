import { createApp } from './app.ts';
import { programme } from './programme/index.ts';

const port = Number(process.env.PORT ?? 3000);

const server = createApp({ programme }).listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close());
}
