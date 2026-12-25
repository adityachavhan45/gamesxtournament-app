import { Platform, TurboModuleRegistry } from "react-native";
import { firebaseConfig, GOOGLE_WEB_CLIENT_ID } from "./config";

/**
 * Player login with Google, ending in the same Firebase ID token the website sends to POST /api/auth/google:
 * native Google sign-in → Google ID token → Firebase signInWithCredential → Firebase ID token.
 * Same Firebase project as the website, so the backend finds the same `players` row (same email / google_uid).
 *
 * The Google sign-in library is native code: it works in a development build, not in Expo Go.
 * It is loaded lazily so the rest of the app still runs in Expo Go.
 */

/** Thrown when the player closes the Google account picker; callers should ignore it. */
export class GoogleCancelledError extends Error {}

export function isGoogleConfigured() {
  return Boolean(GOOGLE_WEB_CLIENT_ID && firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

const FRIENDLY: Record<string, string> = {
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase (Authentication → Sign-in method).",
  "auth/invalid-api-key": "Firebase API key is invalid. Check EXPO_PUBLIC_FIREBASE_API_KEY.",
  "auth/invalid-credential": "Google sign-in failed. Check that the Web client ID belongs to the same Firebase project.",
};

let configured = false;

/**
 * Is the native Google sign-in code in this build? Check before importing the library: in a build without it
 * (Expo Go, or a build made before the library was added) the import itself throws and Metro shows a red error.
 */
function hasNativeGoogle() {
  return Platform.OS !== "web" && TurboModuleRegistry.get("RNGoogleSignin") != null;
}

async function loadGoogle() {
  if (!hasNativeGoogle()) throw new Error("Google login needs the app's development build (it doesn't work in Expo Go).");
  return import("@react-native-google-signin/google-signin");
}

async function firebaseAuth() {
  const { getApps, initializeApp } = await import("firebase/app");
  const { getAuth, initializeAuth, inMemoryPersistence } = await import("firebase/auth");
  const existing = getApps()[0];
  if (existing) return getAuth(existing);
  // The app keeps its own session (the backend cookie), so Firebase doesn't need to remember anything.
  return initializeAuth(initializeApp(firebaseConfig), { persistence: inMemoryPersistence });
}

/** Opens the Google account picker and returns a Firebase ID token for the backend. */
export async function signInWithGoogle(): Promise<string> {
  if (!isGoogleConfigured()) throw new Error("Google login is not set up yet. Add the Firebase and Google values to the app's .env.local.");
  const { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } = await loadGoogle();
  if (!configured) {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    configured = true;
  }
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Always show the account picker (like the website's prompt: "select_account").
    await GoogleSignin.signOut().catch(() => undefined);
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) throw new GoogleCancelledError();
    const googleIdToken = res.data.idToken;
    if (!googleIdToken) throw new Error("Google didn't return an ID token. Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.");

    const { GoogleAuthProvider, signInWithCredential, signOut } = await import("firebase/auth");
    const auth = await firebaseAuth();
    const { user } = await signInWithCredential(auth, GoogleAuthProvider.credential(googleIdToken));
    if (!user.email) throw new Error("Your Google account has no email address.");
    const idToken = await user.getIdToken();
    await signOut(auth);
    return idToken;
  } catch (e) {
    if (e instanceof GoogleCancelledError) throw e;
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.IN_PROGRESS) throw new GoogleCancelledError();
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error("Google Play services are missing or out of date on this phone.");
    }
    const code = (e as { code?: string }).code;
    if (code && FRIENDLY[code]) throw new Error(FRIENDLY[code]);
    throw e instanceof Error ? e : new Error("Google login failed");
  }
}

/** Forgets the Google account on this phone so the next login shows the picker again. */
export async function signOutGoogle() {
  if (!hasNativeGoogle()) return;
  try {
    const { GoogleSignin } = await import("@react-native-google-signin/google-signin");
    await GoogleSignin.signOut();
  } catch {
    /* not signed in */
  }
}
