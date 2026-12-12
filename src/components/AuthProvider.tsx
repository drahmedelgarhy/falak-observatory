"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
} from "firebase/auth";
import { KeyRound, Mail, ShieldCheck, Sparkles, User, X } from "lucide-react";
import {
  ADMIN_EMAIL,
  AbragFirebaseConfig,
  clearRuntimeFirebaseConfig,
  getFirebaseConfig,
  getFirebaseServices,
  isOwnerAdminEmail,
  saveRuntimeFirebaseConfig,
} from "@/lib/firebase";
import { CommunityMember } from "@/data/community-seed";
import {
  ensureMemberProfile,
  loadMembers,
  syncFromFirestore,
  updateMemberProfileDetails,
} from "@/lib/community-store";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { VerifiedBadge } from "./VerifiedBadge";

const SESSION_KEY = "abrag_auth_session_v1";

export interface AuthSessionUser {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  username: string;
  isAdmin: boolean;
  provider: "firebase-google" | "firebase-email" | "preview";
}

interface AuthContextValue {
  user: AuthSessionUser | null;
  member: CommunityMember | null;
  isAdmin: boolean;
  firebaseConfigured: boolean;
  authModalOpen: boolean;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string, signSlug: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInPreviewAdmin: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshMember: () => void;
  updateProfile: (
    updates: Partial<Pick<CommunityMember, "displayName" | "bio" | "signSlug" | "risingSignSlug" | "avatarUrl">>
  ) => Promise<void>;
  saveFirebaseConfigAndReload: (cfg: AbragFirebaseConfig) => void;
  disconnectFirebaseConfig: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  member: null,
  isAdmin: false,
  firebaseConfigured: false,
  authModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  resetPassword: async () => {},
  signInPreviewAdmin: async () => {},
  signOut: async () => {},
  refreshMember: () => {},
  updateProfile: async () => {},
  saveFirebaseConfigAndReload: () => {},
  disconnectFirebaseConfig: () => {},
});

function mapFirebaseErrorAr(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  }
  if (code === "auth/email-already-in-use") {
    return "هذا البريد الإلكتروني مسجّل بالفعل — يمكنك تسجيل الدخول مباشرةً.";
  }
  if (code === "auth/weak-password") {
    return "كلمة المرور ضعيفة — يرجى اختيار 6 أحرف على الأقل.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "تم إغلاق نافذة تسجيل الدخول بجوجل قبل إتمام العملية.";
  }
  if (code === "auth/unauthorized-domain") {
    return "أضف دومين الموقع الحالي في Authorized Domains داخل Firebase Console → Authentication → Settings.";
  }
  return err instanceof Error ? err.message : "تعذر إتمام المصادقة حالياً.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [member, setMember] = useState<CommunityMember | null>(null);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Email/Password Auth tabs inside modal
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [signInput, setSignInput] = useState("leo");

  const hydrateMember = useCallback((session: AuthSessionUser | null) => {
    if (!session) {
      setMember(null);
      return;
    }
    const members = loadMembers();
    const found = members.find(
      (m) =>
        m.username.toLowerCase() === session.username.toLowerCase() ||
        m.email.toLowerCase() === session.email.toLowerCase()
    );
    if (found) {
      setMember(found);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              displayName: found.displayName,
              avatarUrl: found.avatarUrl,
              username: found.username,
              isAdmin: isOwnerAdminEmail(found.email),
            }
          : prev
      );
    }
  }, []);

  const persistSession = useCallback((ensured: CommunityMember, provider: AuthSessionUser["provider"]) => {
    const session: AuthSessionUser = {
      uid: ensured.uid,
      email: ensured.email,
      displayName: ensured.displayName,
      avatarUrl: ensured.avatarUrl,
      username: ensured.username,
      isAdmin: ensured.isAdmin,
      provider,
    };
    setUser(session);
    setMember(ensured);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const cfg = getFirebaseConfig();
    setFirebaseConfigured(Boolean(cfg));

    // Restore persisted session first
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthSessionUser;
        if (parsed?.email) {
          parsed.displayName = parsed.displayName.replace(/\s*[—-]\s*مؤسس أبراج\s*/g, "").trim();
          parsed.isAdmin = isOwnerAdminEmail(parsed.email);
          setUser(parsed);
          hydrateMember(parsed);
        }
      }
    } catch {
      // ignore
    }

    // Attach Firebase real Auth listener when Firebase project 'abrag' keys are connected
    const fb = getFirebaseServices();
    let unsub: (() => void) | undefined;
    if (fb) {
      void syncFromFirestore();
      unsub = onAuthStateChanged(fb.auth, async (fbUser) => {
        if (fbUser && fbUser.email) {
          const isGoogle = fbUser.providerData.some((p) => p.providerId === "google.com");
          const ensured = await ensureMemberProfile({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || fbUser.email.split("@")[0],
            avatarUrl: fbUser.photoURL || undefined,
          });
          persistSession(ensured, isGoogle ? "firebase-google" : "firebase-email");
        }
      });
    }

    const onCommunityUpdate = () => {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) hydrateMember(JSON.parse(raw) as AuthSessionUser);
      } catch {
        // ignore
      }
    };
    window.addEventListener("abrag:community-updated", onCommunityUpdate);
    return () => {
      if (unsub) unsub();
      window.removeEventListener("abrag:community-updated", onCommunityUpdate);
    };
  }, [hydrateMember, persistSession]);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthReason(reason || null);
    setAuthError(null);
    setAuthSuccess(null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthError(null);
    setAuthSuccess(null);
  }, []);

  /** 1) Real Firebase Google OAuth Sign-In */
  const signInWithGoogle = useCallback(async () => {
    const fb = getFirebaseServices();
    if (!fb) {
      setAuthError(
        "Firebase Auth (abrag) جاهز بالكامل في الكود، فقط بانتظار لصق الـ 6 مفاتيح من Firebase Console داخل لوحة الإدارة أو .env — أو يمكنك الدخول الفوري أدناه لتجربة الموقع الآن."
      );
      return;
    }
    setBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(fb.auth, fb.googleProvider);
      if (cred.user?.email) {
        const ensured = await ensureMemberProfile({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName || cred.user.email.split("@")[0],
          avatarUrl: cred.user.photoURL || undefined,
        });
        persistSession(ensured, "firebase-google");
        setAuthModalOpen(false);
      }
    } catch (err) {
      setAuthError(mapFirebaseErrorAr(err));
    } finally {
      setBusy(false);
    }
  }, [persistSession]);

  /** 2) Real Firebase Email & Password Sign-In (with seamless local preview fallback when Firebase keys pending) */
  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        setAuthError("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
        return;
      }
      setBusy(true);
      setAuthError(null);
      try {
        const fb = getFirebaseServices();
        if (fb) {
          const cred = await signInWithEmailAndPassword(fb.auth, cleanEmail, password);
          const ensured = await ensureMemberProfile({
            uid: cred.user.uid,
            email: cred.user.email || cleanEmail,
            displayName: cred.user.displayName || cleanEmail.split("@")[0],
            avatarUrl: cred.user.photoURL || undefined,
          });
          persistSession(ensured, "firebase-email");
        } else {
          // Local interactive preview until Firebase Web App keys are pasted
          const isAdminMail = isOwnerAdminEmail(cleanEmail);
          const ensured = await ensureMemberProfile({
            uid: isAdminMail ? "admin-ahmed-elgarhy" : `member-${cleanEmail.replace(/[^a-z0-9]/g, "")}`,
            email: cleanEmail,
            displayName: isAdminMail ? "أحمد الجارحي" : cleanEmail.split("@")[0],
            avatarUrl: isAdminMail ? "/images/abrag-emblem-3d-glass.webp" : "/images/zodiac/leo.webp",
            signSlug: "leo",
          });
          persistSession(ensured, "preview");
        }
        setAuthModalOpen(false);
      } catch (err) {
        setAuthError(mapFirebaseErrorAr(err));
      } finally {
        setBusy(false);
      }
    },
    [persistSession]
  );

  /** 3) Real Firebase Email & Password Registration */
  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string, signSlug: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (!cleanName || !cleanEmail || password.length < 6) {
        setAuthError("يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور (6 أحرف على الأقل).");
        return;
      }
      setBusy(true);
      setAuthError(null);
      try {
        const fb = getFirebaseServices();
        if (fb) {
          const cred = await createUserWithEmailAndPassword(fb.auth, cleanEmail, password);
          await firebaseUpdateProfile(cred.user, { displayName: cleanName });
          const ensured = await ensureMemberProfile({
            uid: cred.user.uid,
            email: cleanEmail,
            displayName: cleanName,
            avatarUrl: `/images/zodiac/${signSlug || "leo"}.webp`,
            signSlug: signSlug || "leo",
          });
          persistSession(ensured, "firebase-email");
        } else {
          const isAdminMail = isOwnerAdminEmail(cleanEmail);
          const ensured = await ensureMemberProfile({
            uid: isAdminMail ? "admin-ahmed-elgarhy" : `member-${cleanEmail.replace(/[^a-z0-9]/g, "")}`,
            email: cleanEmail,
            displayName: isAdminMail ? "أحمد الجارحي" : cleanName,
            avatarUrl: isAdminMail ? "/images/abrag-emblem-3d-glass.webp" : `/images/zodiac/${signSlug || "leo"}.webp`,
            signSlug: signSlug || "leo",
          });
          persistSession(ensured, "preview");
        }
        setAuthModalOpen(false);
      } catch (err) {
        setAuthError(mapFirebaseErrorAr(err));
      } finally {
        setBusy(false);
      }
    },
    [persistSession]
  );

  /** 4) Real Firebase Password Reset */
  const resetPassword = useCallback(async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError("أدخل بريدك الإلكتروني أولاً ثم اضغط استعادة كلمة المرور.");
      return;
    }
    const fb = getFirebaseServices();
    if (!fb) {
      setAuthSuccess("بمجرد ربط مفاتيح Firebase (abrag)، يتم إرسال رابط إعادة تعيين كلمة المرور تلقائياً إلى بريدك.");
      return;
    }
    setBusy(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(fb.auth, cleanEmail);
      setAuthSuccess("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني بنجاح.");
    } catch (err) {
      setAuthError(mapFirebaseErrorAr(err));
    } finally {
      setBusy(false);
    }
  }, []);

  /** Quick preview login for owner before Firebase keys are pasted */
  const signInPreviewAdmin = useCallback(async () => {
    setBusy(true);
    setAuthError(null);
    try {
      const ensured = await ensureMemberProfile({
        uid: "admin-ahmed-elgarhy",
        email: ADMIN_EMAIL,
        displayName: "أحمد الجارحي",
        avatarUrl: "/images/abrag-emblem-3d-glass.webp",
        signSlug: "leo",
      });
      persistSession(ensured, "preview");
      setAuthModalOpen(false);
    } finally {
      setBusy(false);
    }
  }, [persistSession]);

  const signOut = useCallback(async () => {
    const fb = getFirebaseServices();
    if (fb) {
      try {
        await firebaseSignOut(fb.auth);
      } catch {
        // ignore
      }
    }
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setMember(null);
  }, []);

  const refreshMember = useCallback(() => {
    if (user) hydrateMember(user);
  }, [hydrateMember, user]);

  const updateProfile = useCallback(
    async (
      updates: Partial<Pick<CommunityMember, "displayName" | "bio" | "signSlug" | "risingSignSlug" | "avatarUrl">>
    ) => {
      if (!user) return;
      const updated = await updateMemberProfileDetails(user.username, updates);
      if (updated) {
        setMember(updated);
        const nextSession: AuthSessionUser = {
          ...user,
          displayName: updated.displayName,
          avatarUrl: updated.avatarUrl,
        };
        setUser(nextSession);
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      }
    },
    [user]
  );

  const saveFirebaseConfigAndReload = useCallback((cfg: AbragFirebaseConfig) => {
    saveRuntimeFirebaseConfig(cfg);
    setFirebaseConfigured(true);
    window.location.reload();
  }, []);

  const disconnectFirebaseConfig = useCallback(() => {
    clearRuntimeFirebaseConfig();
    setFirebaseConfigured(false);
    window.location.reload();
  }, []);

  const isAdmin = Boolean(user && isOwnerAdminEmail(user.email));

  return (
    <AuthContext.Provider
      value={{
        user,
        member,
        isAdmin,
        firebaseConfigured,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        signInPreviewAdmin,
        signOut,
        refreshMember,
        updateProfile,
        saveFirebaseConfigAndReload,
        disconnectFirebaseConfig,
      }}
    >
      {children}

      {/* Flagship Firebase Auth Modal (Google + Email & Password) */}
      {authModalOpen && (
        <div className="modal-backdrop" onClick={closeAuthModal}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "480px", padding: "1.55rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div>
                <span className="eyebrow">
                  <Sparkles size={13} />
                  Firebase Auth · {firebaseConfigured ? "متصل بمشروع abrag ✓" : "جاهز للربط بمشروع abrag"}
                </span>
                <h2 className="font-serif" style={{ fontSize: "1.5rem", marginTop: "0.2rem" }}>
                  {authTab === "login" ? "تسجيل الدخول إلى أبراج" : "إنشاء حساب جديد في أبراج"}
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={closeAuthModal} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>

            {authReason && (
              <p
                style={{
                  marginTop: "0.75rem",
                  padding: "0.65rem 0.9rem",
                  borderRadius: "10px",
                  background: "var(--gold-soft)",
                  border: "1px solid var(--hairline-strong)",
                  fontSize: "0.82rem",
                  color: "var(--ink-primary)",
                }}
              >
                {authReason}
              </p>
            )}

            {/* 1. Primary Google Sign-In Button (Firebase GoogleAuthProvider) */}
            <div style={{ marginTop: "1.05rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <button
                type="button"
                id="google-oauth-live-btn"
                className="btn-primary"
                disabled={busy}
                onClick={() => void signInWithGoogle()}
                style={{ width: "100%", justifyContent: "center", paddingBlock: "0.8rem" }}
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                <span>المتابعة بحساب Google</span>
              </button>

              {/* Quick Admin Preview Sign-In shown only before Firebase keys are linked */}
              {!firebaseConfigured && (
                <button
                  type="button"
                  id="admin-google-signin-btn"
                  className="btn-outline btn-sm"
                  disabled={busy}
                  onClick={() => void signInPreviewAdmin()}
                  style={{ width: "100%", justifyContent: "center", borderColor: "var(--gold)" }}
                >
                  <ShieldCheck size={15} style={{ color: "var(--gold)" }} />
                  <span>دخول فوري بحسابك ({ADMIN_EMAIL})</span>
                  <VerifiedBadge size={15} />
                </button>
              )}
            </div>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBlock: "1rem", color: "var(--ink-muted)", fontSize: "0.76rem" }}>
              <span style={{ flex: 1, height: "1px", background: "var(--hairline)" }} />
              <span>أو عبر البريد الإلكتروني وكلمة المرور</span>
              <span style={{ flex: 1, height: "1px", background: "var(--hairline)" }} />
            </div>

            {/* Login vs Sign Up Tabs */}
            <div className="arch-tabs" style={{ borderRadius: "10px", marginBottom: "0.9rem" }}>
              <button
                type="button"
                className={`arch-tab${authTab === "login" ? " active" : ""}`}
                onClick={() => {
                  setAuthTab("login");
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
              >
                تسجيل الدخول بالإيميل
              </button>
              <button
                type="button"
                className={`arch-tab${authTab === "signup" ? " active" : ""}`}
                onClick={() => {
                  setAuthTab("signup");
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
              >
                إنشاء حساب جديد
              </button>
            </div>

            {/* 2. Email & Password Form (Firebase Auth Email/Password Provider) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (authTab === "login") {
                  void signInWithEmail(emailInput, passwordInput);
                } else {
                  void signUpWithEmail(nameInput, emailInput, passwordInput, signInput);
                }
              }}
              style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}
            >
              {authTab === "signup" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "0.55rem" }}>
                  <div style={{ position: "relative" }}>
                    <input
                      type="text"
                      className="arch-input"
                      placeholder="الاسم الظاهر في بروفايلك"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      required
                    />
                  </div>
                  <select
                    className="arch-select"
                    value={signInput}
                    onChange={(e) => setSignInput(e.target.value)}
                    aria-label="برجك"
                  >
                    {ZODIAC_SIGNS.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.symbol} {s.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <Mail size={15} style={{ position: "absolute", insetInlineStart: "12px", color: "var(--ink-muted)", pointerEvents: "none" }} />
                <input
                  type="email"
                  className="arch-input"
                  dir="ltr"
                  placeholder="name@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  style={{ paddingInlineStart: "2.35rem", textAlign: "left" }}
                  required
                />
              </div>

              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <KeyRound size={15} style={{ position: "absolute", insetInlineStart: "12px", color: "var(--ink-muted)", pointerEvents: "none" }} />
                <input
                  type="password"
                  className="arch-input"
                  dir="ltr"
                  placeholder="كلمة المرور (6 أحرف على الأقل)"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  style={{ paddingInlineStart: "2.35rem", textAlign: "left" }}
                  minLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                id="email-auth-submit-btn"
                className="btn-primary"
                disabled={busy}
                style={{ width: "100%", justifyContent: "center", marginTop: "0.2rem" }}
              >
                <User size={15} />
                <span>
                  {busy
                    ? "جارٍ المصادقة..."
                    : authTab === "login"
                    ? "تسجيل الدخول بالبريد الإلكتروني"
                    : "إنشاء حساب جديد بالبريد الإلكتروني"}
                </span>
              </button>

              {authTab === "login" && (
                <button
                  type="button"
                  onClick={() => void resetPassword(emailInput)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--gold)",
                    fontSize: "0.78rem",
                    cursor: "pointer",
                    alignSelf: "flex-start",
                    marginTop: "0.15rem",
                  }}
                >
                  نسيت كلمة المرور؟
                </button>
              )}
            </form>

            {authError && (
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--terracotta)",
                  background: "rgba(194, 109, 90, 0.12)",
                  border: "1px solid rgba(194, 109, 90, 0.35)",
                  borderRadius: "10px",
                  padding: "0.6rem 0.85rem",
                  marginTop: "0.75rem",
                  lineHeight: 1.6,
                }}
              >
                {authError}
              </p>
            )}

            {authSuccess && (
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--emerald)",
                  background: "rgba(75, 156, 117, 0.12)",
                  border: "1px solid rgba(75, 156, 117, 0.35)",
                  borderRadius: "10px",
                  padding: "0.6rem 0.85rem",
                  marginTop: "0.75rem",
                  lineHeight: 1.6,
                }}
              >
                {authSuccess}
              </p>
            )}
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAbragAuth() {
  return useContext(AuthContext);
}
