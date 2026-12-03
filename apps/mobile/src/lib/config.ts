/** The public website. Links people share always open here, whichever server the app talks to. */
export const SITE_URL = 'https://snooker365.vercel.app';

/**
 * The API the app talks to. Production by default; set EXPO_PUBLIC_API_URL to a preview deployment
 * while developing, since sign-in from Expo Go is accepted only there and locally.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? SITE_URL).replace(/\/$/, '');
