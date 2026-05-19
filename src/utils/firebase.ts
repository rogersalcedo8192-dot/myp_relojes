/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * M&P Haute Horlogerie - Real Firebase Connection and Secure Error Handlers
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app;
let db: Firestore | null = null;
let auth: Auth | null = null;
let isRealFirebase = false;

// Determine if config is just a placeholder of mock values
const isMockConfig = 
  !firebaseConfig.apiKey || 
  firebaseConfig.apiKey.includes('placeholder') || 
  firebaseConfig.apiKey.includes('mock_api_key_placeholder');

try {
  if (!isMockConfig) {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
    auth = getAuth(app);
    isRealFirebase = true;
    console.log("♛ M&P CLOUD ENGINE: Conectado con Firebase exitosamente.");
  } else {
    console.log("🛡 M&P ATELIER ENGINE: Iniciando en modo Simulador Offline Local.");
  }
} catch (error) {
  console.warn("⚠️ M&P CLOUD WARNING: No se pudo iniciar Firebase. Fallback a Simulador Local.", error);
}

export { db, auth, isRealFirebase };

/**
 * Validates Firestore connectivity to satisfy critical directives
 */
export async function validateFirestoreConnection() {
  if (!isRealFirebase || !db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("♛ M&P CORE ERROR: Please check your Firebase configuration. Client offline.");
    }
    return false;
  }
}

/**
 * Mandated standardized Error handler for security and debugging
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  
  console.error('[M&P Security Audit Logger] Firestore Error Triggered: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
