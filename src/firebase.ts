import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
  type Firestore,
} from "firebase/firestore";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const cloudConfigured = (): boolean =>
  Boolean(
    firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
  );

const COLLECTION = "users";

export type CloudPayload = {
  words?: unknown;
  folders?: unknown;
  updatedAt?: number;
};

type Ctx = { auth: Auth; db: Firestore };

let app: FirebaseApp | null = null;
let ctx: Ctx | null = null;

function init(): Ctx | null {
  if (!cloudConfigured()) return null;
  if (!ctx) {
    app = initializeApp(firebaseConfig);
    ctx = { auth: getAuth(app), db: getFirestore(app) };
  }
  return ctx;
}

export function watchAuth(cb: (u: User | null) => void): () => void {
  const c = init();
  if (!c) return () => {};
  return onAuthStateChanged(c.auth, cb);
}

export async function ensureAnonymous(): Promise<User | null> {
  const c = init();
  if (!c) return null;
  if (c.auth.currentUser) return c.auth.currentUser;
  const cred = await signInAnonymously(c.auth);
  return cred.user;
}

/* Привязываем анонимный аккаунт к Google, чтобы слова не потерялись.
   Если этот Google уже привязан к другому пользователю — просто входим в него. */
export async function signInWithGoogle(): Promise<User | null> {
  const c = init();
  if (!c) return null;

  const provider = new GoogleAuthProvider();
  const current = c.auth.currentUser;

  if (current && current.isAnonymous) {
    try {
      const cred = await linkWithPopup(current, provider);
      return cred.user;
    } catch (e) {
      const code = (e as { code?: string } | null)?.code;
      if (code === "auth/credential-already-in-use") {
        const cred = await signInWithPopup(c.auth, provider);
        return cred.user;
      }
      throw e;
    }
  }

  const cred = await signInWithPopup(c.auth, provider);
  return cred.user;
}

export async function signOutCloud(): Promise<void> {
  const c = init();
  if (!c) return;
  await signOut(c.auth);
}

export async function loadCloud(uid: string): Promise<CloudPayload | null> {
  const c = init();
  if (!c) return null;
  const snap = await getDoc(doc(c.db, COLLECTION, uid));
  if (!snap.exists()) return null;
  return snap.data() as CloudPayload;
}

export async function saveCloud(
  uid: string,
  payload: { words: unknown; folders: unknown },
): Promise<void> {
  const c = init();
  if (!c) return;
  await setDoc(
    doc(c.db, COLLECTION, uid),
    { ...payload, updatedAt: Date.now() },
    { merge: true },
  );
}
