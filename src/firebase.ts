import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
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

/* Vite подставляет VITE_* при сборке.
   На GitHub Pages они приходят из Repository Secrets (см. .github/workflows/deploy.yml). */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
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

/* Только отслеживание состояния входа — анонимного пользователя не создаём. */
export function watchAuth(cb: (u: User | null) => void): () => void {
  const c = init();
  if (!c) return () => {};
  return onAuthStateChanged(c.auth, cb);
}

export async function signInWithGoogle(): Promise<User | null> {
  const c = init();
  if (!c) return null;

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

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
