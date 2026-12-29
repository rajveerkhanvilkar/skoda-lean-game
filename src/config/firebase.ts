import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain?: string;
  databaseURL?: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
}

export function resolveFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY || '').trim();
  const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim();
  const databaseURL = (import.meta.env.VITE_FIREBASE_DATABASE_URL || '').trim();

  if (apiKey && (databaseURL || projectId)) {
    return {
      apiKey,
      authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim() || undefined,
      databaseURL: databaseURL || undefined,
      projectId,
      storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim() || undefined,
      messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim() || undefined,
      appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim() || undefined,
      measurementId: (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '').trim() || undefined,
    };
  }
  return null;
}

export function getFirebaseAppInstance(): FirebaseApp | null {
  const cfg = resolveFirebaseConfig();
  if (!cfg) return null;
  return getApps().length > 0 ? getApp() : initializeApp(cfg);
}
