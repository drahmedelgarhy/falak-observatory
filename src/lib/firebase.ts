import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck,
} from "firebase/app-check";
import { getAI, GoogleAIBackend, type AI } from "firebase/ai";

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
  measurementId?: string;
  recaptchaSiteKey?: string;
}

/**
 * Official Web App SDK configuration for Firebase project `abrag-70837`
 * (App ID: 1:413852969391:web:40561f216a28a52a51e75a).
 * Note: Firebase Web client configs & reCAPTCHA Enterprise site keys are public by design;
 * security is enforced by Firebase Auth Authorized Domains, App Check, Firestore & Storage Rules.
 */
const DEFAULT_ABRAG_FIREBASE_CONFIG: AbragFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCkkdy2Zo3dGpxkq1-GHxU1cMpyaNdSGBw",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "abrag-70837.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "abrag-70837",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "abrag-70837.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "413852969391",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:413852969391:web:40561f216a28a52a51e75a",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-D1ESRTYLVF",
  recaptchaSiteKey: (
    process.env.NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY ||
    "6Lf2JUYuAAAAAG7SxQvvDptv1JgnQPrQRt6XPov5"
  ).trim(),
};

export function isOwnerAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function getFirebaseConfig(): AbragFirebaseConfig | null {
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
            measurementId: parsed.measurementId?.trim(),
            recaptchaSiteKey: (
              parsed.recaptchaSiteKey ||
              DEFAULT_ABRAG_FIREBASE_CONFIG.recaptchaSiteKey ||
              ""
            ).trim(),
          };
        }
      }
    } catch {
      // ignore invalid stored config
    }
  }

  if (
    DEFAULT_ABRAG_FIREBASE_CONFIG.apiKey &&
    DEFAULT_ABRAG_FIREBASE_CONFIG.projectId &&
    DEFAULT_ABRAG_FIREBASE_CONFIG.appId
  ) {
    return DEFAULT_ABRAG_FIREBASE_CONFIG;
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

/**
 * Parses a raw `const firebaseConfig = { ... };` JS snippet, JSON object, or `.env` block
 * copied straight from Firebase Console so the admin can connect in one paste.
 */
export function parseFirebaseConfigSnippet(raw: string): Partial<AbragFirebaseConfig> | null {
  const text = (raw || "").trim();
  if (!text) return null;

  const extractField = (key: keyof AbragFirebaseConfig, envKey: string): string => {
    const jsRegex = new RegExp(`["']?${key}["']?\\s*[:=]\\s*["'\`]([^"'\`\\s,}]+)["'\`]`, "i");
    const m1 = text.match(jsRegex);
    if (m1?.[1]) return m1[1].trim();

    const envRegex = new RegExp(`(?:NEXT_PUBLIC_)?${envKey}\\s*=\\s*["']?([^"'\\s\\r\\n]+)["']?`, "i");
    const m2 = text.match(envRegex);
    if (m2?.[1]) return m2[1].trim();

    return "";
  };

  const parsed: Partial<AbragFirebaseConfig> = {
    apiKey: extractField("apiKey", "FIREBASE_API_KEY"),
    authDomain: extractField("authDomain", "FIREBASE_AUTH_DOMAIN"),
    projectId: extractField("projectId", "FIREBASE_PROJECT_ID"),
    storageBucket: extractField("storageBucket", "FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: extractField("messagingSenderId", "FIREBASE_MESSAGING_SENDER_ID"),
    appId: extractField("appId", "FIREBASE_APP_ID"),
    recaptchaSiteKey: extractField("recaptchaSiteKey", "RECAPTCHA_ENTERPRISE_SITE_KEY"),
  };

  if (!parsed.apiKey && !parsed.projectId && !parsed.appId) {
    return null;
  }

  if (parsed.projectId) {
    if (!parsed.authDomain) parsed.authDomain = `${parsed.projectId}.firebaseapp.com`;
    if (!parsed.storageBucket) parsed.storageBucket = `${parsed.projectId}.firebasestorage.app`;
  }

  return parsed;
}

let cachedBundle: {
  app: FirebaseApp;
  auth: Auth;
  googleProvider: GoogleAuthProvider;
  db: Firestore;
  storage: FirebaseStorage;
} | null = null;

let cachedAppCheck: AppCheck | null = null;
let cachedAI: AI | null = null;

function ensureAppCheckInitialized(app: FirebaseApp, recaptchaSiteKey?: string): AppCheck | null {
  if (typeof window === "undefined") return null;
  if (cachedAppCheck) return cachedAppCheck;
  const siteKey = (recaptchaSiteKey || "").trim();
  if (!siteKey) return null;

  try {
    if (process.env.NODE_ENV === "development") {
      const devToken = process.env.NEXT_PUBLIC_APP_CHECK_DEBUG_TOKEN;
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string | boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
        devToken || true;
    }
    cachedAppCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    return cachedAppCheck;
  } catch {
    return null;
  }
}

export function isAppCheckConfigured(): boolean {
  const cfg = getFirebaseConfig();
  return Boolean(cfg?.recaptchaSiteKey);
}

export function getFirebaseServices() {
  if (typeof window === "undefined") return null;
  if (cachedBundle) return cachedBundle;

  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(cfg);
    ensureAppCheckInitialized(app, cfg.recaptchaSiteKey);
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

/**
 * Returns the cached Firebase AI Logic instance backed by Gemini Developer API
 * with limited-use App Check tokens enabled for production replay protection.
 */
export function getFirebaseAI(): AI | null {
  if (typeof window === "undefined") return null;
  if (cachedAI) return cachedAI;

  const services = getFirebaseServices();
  if (!services) return null;

  const cfg = getFirebaseConfig();
  ensureAppCheckInitialized(services.app, cfg?.recaptchaSiteKey);

  try {
    cachedAI = getAI(services.app, {
      backend: new GoogleAIBackend(),
      useLimitedUseAppCheckTokens: true,
    });
    return cachedAI;
  } catch {
    return null;
  }
}
