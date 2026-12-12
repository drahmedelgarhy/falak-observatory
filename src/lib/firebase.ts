import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

export const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "ahmed.elgarhy10@gmail.com"
)
  .trim()
  .toLowerCase();

export const FIREBASE_RUNTIME_CONFIG_KEY = "abrag_firebase_config_v1";

export interface AbragFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export function isOwnerAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function getFirebaseConfig(): AbragFirebaseConfig | null {
  const envCfg: AbragFirebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "abrag.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "abrag",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "abrag.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  };

  if (envCfg.apiKey && envCfg.projectId && envCfg.appId) {
    return envCfg;
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(FIREBASE_RUNTIME_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AbragFirebaseConfig>;
        if (parsed.apiKey && parsed.projectId && parsed.appId) {
          return {
            apiKey: parsed.apiKey.trim(),
            authDomain: (parsed.authDomain || `${parsed.projectId}.firebaseapp.com`).trim(),
            projectId: parsed.projectId.trim(),
            storageBucket: (parsed.storageBucket || `${parsed.projectId}.firebasestorage.app`).trim(),
            messagingSenderId: (parsed.messagingSenderId || "").trim(),
            appId: parsed.appId.trim(),
          };
        }
      }
    } catch {
      // ignore invalid stored config
    }
  }

  return null;
}

export function saveRuntimeFirebaseConfig(cfg: AbragFirebaseConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(FIREBASE_RUNTIME_CONFIG_KEY, JSON.stringify(cfg));
}

export function clearRuntimeFirebaseConfig(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(FIREBASE_RUNTIME_CONFIG_KEY);
}

let cachedBundle: {
  app: FirebaseApp;
  auth: Auth;
  googleProvider: GoogleAuthProvider;
  db: Firestore;
  storage: FirebaseStorage;
} | null = null;

export function getFirebaseServices() {
  if (typeof window === "undefined") return null;
  if (cachedBundle) return cachedBundle;

  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(cfg);
    const auth = getAuth(app);
    const googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });
    const db = getFirestore(app);
    const storage = getStorage(app);

    cachedBundle = { app, auth, googleProvider, db, storage };
    return cachedBundle;
  } catch {
    return null;
  }
}
