import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from '../config/env.js';
import { closeDb } from './database.js';

const COLLECTION_NAME = '_naita_system_db';
const DOC_ID = 'sqlite_snapshot';
const CHUNK_SIZE = 700_000;

let firestoreReady = false;
let initAttempted = false;
let needsInitialSync = false;
let lastSyncedUpdatedAt = '';

function getFirestoreDb() {
  if (env.dbDriver !== 'firestore') return null;

  if (!initAttempted) {
    initAttempted = true;
    try {
      if (!env.firebaseProjectId || !env.firebaseClientEmail || !env.firebasePrivateKey) {
        console.warn('Firestore driver selected, but Firebase credentials are missing.');
        return null;
      }

      const privateKey = env.firebasePrivateKey
        .replace(/^["']|["']$/g, '')
        .replace(/\\n/g, '\n');

      if (getApps().length === 0) {
        initializeApp({
          credential: cert({
            projectId: env.firebaseProjectId,
            clientEmail: env.firebaseClientEmail,
            privateKey,
          }),
        });
      }
      firestoreReady = true;
    } catch (err) {
      console.error('Failed to initialize Firebase Admin:', err);
      firestoreReady = false;
    }
  }

  return firestoreReady ? getFirestore() : null;
}

export async function ensureLatestDatabaseFromFirestore(): Promise<void> {
  const fsDb = getFirestoreDb();
  if (!fsDb) return;

  try {
    const metaRef = fsDb.collection(COLLECTION_NAME).doc(DOC_ID);
    const metaSnap = await metaRef.get();

    if (!metaSnap.exists) {
      if (!lastSyncedUpdatedAt) {
        needsInitialSync = true;
      }
      return;
    }

    const meta = metaSnap.data() || {};
    const remoteUpdatedAt = String(meta.updatedAt || '');
    const chunkCount = Number(meta.chunkCount || 0);

    if (chunkCount <= 0) {
      if (!lastSyncedUpdatedAt) {
        needsInitialSync = true;
      }
      return;
    }

    // Skip download if this server container already has the latest snapshot
    if (remoteUpdatedAt && remoteUpdatedAt === lastSyncedUpdatedAt && fs.existsSync(env.sqlitePath)) {
      return;
    }

    const parts: string[] = [];
    for (let i = 0; i < chunkCount; i++) {
      const partSnap = await metaRef.collection('chunks').doc(`part_${i}`).get();
      if (!partSnap.exists) {
        console.warn(`Missing Firestore DB chunk part_${i}, skipping restore.`);
        return;
      }
      parts.push(String(partSnap.data()?.data || ''));
    }

    const compressed = Buffer.from(parts.join(''), 'base64');
    const rawDb = zlib.gunzipSync(compressed);

    closeDb();
    fs.mkdirSync(path.dirname(env.sqlitePath), { recursive: true });
    for (const suffix of ['', '-wal', '-shm']) {
      const target = `${env.sqlitePath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
    fs.writeFileSync(env.sqlitePath, rawDb);
    lastSyncedUpdatedAt = remoteUpdatedAt || new Date().toISOString();
    needsInitialSync = false;
  } catch (err) {
    console.error('Error restoring database from Firestore:', err);
  }
}

export const restoreDatabaseFromFirestore = ensureLatestDatabaseFromFirestore;

export async function syncDatabaseToFirestore(): Promise<void> {
  const fsDb = getFirestoreDb();
  if (!fsDb) return;

  try {
    if (!fs.existsSync(env.sqlitePath)) return;

    const rawDb = fs.readFileSync(env.sqlitePath);
    const compressed = zlib.gzipSync(rawDb);
    const base64 = compressed.toString('base64');

    const chunks: string[] = [];
    for (let i = 0; i < base64.length; i += CHUNK_SIZE) {
      chunks.push(base64.slice(i, i + CHUNK_SIZE));
    }

    const updatedAt = new Date().toISOString();
    const metaRef = fsDb.collection(COLLECTION_NAME).doc(DOC_ID);
    const batch = fsDb.batch();

    for (let i = 0; i < chunks.length; i++) {
      const partRef = metaRef.collection('chunks').doc(`part_${i}`);
      batch.set(partRef, { index: i, data: chunks[i] });
    }

    batch.set(metaRef, {
      chunkCount: chunks.length,
      byteLength: rawDb.length,
      updatedAt,
    });

    await batch.commit();
    lastSyncedUpdatedAt = updatedAt;
    needsInitialSync = false;
  } catch (err) {
    console.error('Error syncing database to Firestore:', err);
  }
}

export function shouldRunInitialFirestoreSync(): boolean {
  return needsInitialSync;
}
