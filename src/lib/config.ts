/**
 * App settings from .env / .env.local (EXPO_PUBLIC_* only; Expo inlines them when written out in full like below).
 * Restart `npx expo start` after changing them. See .env.example.
 */
const trimSlash = (s: string) => s.replace(/\/+$/, "");

/** The same Express backend the website uses. Requests go to `${API_URL}/api/...`. */
export const API_URL = trimSlash(process.env.EXPO_PUBLIC_API_URL || "https://api.gamesxtournament.com");

/** Public website address, used for share links. */
export const SITE_URL = trimSlash(process.env.EXPO_PUBLIC_SITE_URL || "https://gamesxtournament.com");

/** OAuth client ID of type "Web" from the same Google/Firebase project (needed to get a Google ID token). */
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";

/** Same Firebase project as the website (gamextournaments). Values are the public web config. */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
