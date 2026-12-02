import { createApp } from './app.ts';
import { appAuth, migrateAuth } from './auth.ts';
import { programme } from './programme/index.ts';
import { openStorage } from './storage.ts';

const { progressStore, playStore, auth } = openStorage();
await migrateAuth(auth);

/**
 * The entry point on Vercel, which runs the app as a function instead of calling `listen`. Vercel
 * serves the web app itself, so this serves only the API.
 */
export default createApp({ programme, progressStore, playStore, auth: appAuth(auth) });
