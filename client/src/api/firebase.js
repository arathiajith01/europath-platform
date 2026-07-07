/**
 * src/api/firebase.js
 *
 * Firebase client SDK init. Fill in the values in client/.env (copy from .env.example)
 * with the config from Firebase Console → Project Settings → General → Your apps → Web app.
 * These are public, client-side identifiers (not secrets) — it's normal for them to ship
 * in the bundle. Actual access control lives in firestore.rules and storage.rules.
 */
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// If any required value is missing, DON'T let Firebase throw a raw, uncaught
// error during module load — that happens before React mounts, so ErrorBoundary
// can't catch it and the result is a silent blank white page (exactly the kind
// of bug that's painful to debug on a live deployment). Instead, we surface a
// clear, actionable message.
const REQUIRED_KEYS = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
export const missingFirebaseKeys = REQUIRED_KEYS.filter((k) => !firebaseConfig[k]);
export const isFirebaseConfigured = missingFirebaseKeys.length === 0;

let app, auth, db, functions, storage, googleProvider;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    functions = getFunctions(app);
    storage = getStorage(app);
    googleProvider = new GoogleAuthProvider();

    if (import.meta.env.VITE_USE_EMULATORS === "true") {
      connectFirestoreEmulator(db, "localhost", 8080);
      connectFunctionsEmulator(functions, "localhost", 5001);
      connectStorageEmulator(storage, "localhost", 9199);
      import("firebase/auth").then(({ connectAuthEmulator }) => {
        connectAuthEmulator(auth, "http://localhost:9099");
      });
    }
  } catch (err) {
    // Config values were present but invalid (e.g. wrong project ID, revoked key).
    console.error("[EuroPath] Firebase failed to initialize even though config was present:", err);
    missingFirebaseKeys.push("(config present but initialization threw — check values are correct)");
  }
} else {
  console.error(
    "[EuroPath] Missing Firebase config:", missingFirebaseKeys,
    "\nSet these as environment variables in your hosting provider's dashboard " +
    "(e.g. Netlify → Site settings → Environment variables) and redeploy."
  );
}

export { app, auth, db, functions, storage, googleProvider };
