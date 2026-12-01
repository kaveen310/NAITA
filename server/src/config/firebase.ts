import admin from 'firebase-admin';
import { env } from './env.js';

let initialized = false;

export function isFirebaseConfigured(): boolean {
  return Boolean(env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey);
}

export function getFirebaseAdmin() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (!initialized && admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey,
      }),
      storageBucket: env.firebaseStorageBucket || undefined,
    });
    initialized = true;
  }
  return admin;
}

export function getFirestoreDb() {
  const app = getFirebaseAdmin();
  return app ? app.firestore() : null;
}

export function getFirebaseAuth() {
  const app = getFirebaseAdmin();
  return app ? app.auth() : null;
}
