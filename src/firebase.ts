import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore,
  connectFirestoreEmulator,
  collection, 
  doc, 
  getDoc,
  onSnapshot,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { 
  getAuth,
  connectAuthEmulator,
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { 
  getStorage,
  connectStorageEmulator,
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
// Development-only configuration. Never use the original cloud project here.
// The demo project has no live Firebase resources.
if (typeof window !== 'undefined' && !['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)) {
  throw new Error('SmartShop is currently restricted to local development.');
}
const app = initializeApp({
  projectId: 'demo-smartshop',
  apiKey: 'demo-api-key',
  appId: '1:123456789:web:0000000000000000000000',
  authDomain: 'demo-smartshop.firebaseapp.com',
  storageBucket: 'demo-smartshop.appspot.com',
});

export const db = initializeFirestore(app, { experimentalForceLongPolling: true });
connectFirestoreEmulator(db, '127.0.0.1', 18080);
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:19099');
export const storage = getStorage(app);
connectStorageEmulator(storage, '127.0.0.1', 19199);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, _path: string | null): never {
  // Do not include account identifiers, email addresses or document paths in logs.
  console.error('Firestore operation failed:', operationType);
  if (error instanceof Error) throw error;
  throw new Error('Firestore operation failed');
}

export { 
  collection, 
  doc, 
  getDoc,
  onSnapshot, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  writeBatch,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  ref,
  uploadBytes,
  getDownloadURL
};
