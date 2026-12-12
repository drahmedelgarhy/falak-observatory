"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { Crown, ShieldCheck, Sparkles, User, X } from "lucide-react";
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

const SESSION_KEY = "abrag_auth_session_v1";

export interface AuthSessionUser {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  username: string;
  isAdmin: boolean;
  provider: "firebase-google" | "preview-google";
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
  signInPreviewAdmin: () => Promise<void>;
  signInPreviewMember: (name: string, email: string, signSlug: string) => Promise<void>;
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
  signInPreviewAdmin: async () => {},
  signInPreviewMember: async () => {},
  signOut: async () => {},
  refreshMember: () => {},
  updateProfile: async () => {},
  saveFirebaseConfigAndReload: () => {},
  disconnectFirebaseConfig: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [member, setMember] = useState<CommunityMember | null>(null);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Member sign-in preview inputs
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberSign, setMemberSign] = useState("leo");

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

  useEffect(() => {
    const cfg = getFirebaseConfig();
    setFirebaseConfigured(Boolean(cfg));

    // Restore persisted session first
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthSessionUser;
        if (parsed?.email) {
          parsed.isAdmin = isOwnerAdminEmail(parsed.email);
          setUser(parsed);
          hydrateMember(parsed);
        }
      }
    } catch {
      // ignore
    }

    // Attach Firebase real Auth listener if configured
    const fb = getFirebaseServices();
    let unsub: (() => void) | undefined;
    if (fb) {
      void syncFromFirestore();
      unsub = onAuthStateChanged(fb.auth, async (fbUser) => {
        if (fbUser && fbUser.email) {
          const ensured = await ensureMemberProfile({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || fbUser.email.split("@")[0],
            avatarUrl: fbUser.photoURL || undefined,
          });
          const session: AuthSessionUser = {
            uid: ensured.uid,
            email: ensured.email,
            displayName: ensured.displayName,
            avatarUrl: ensured.avatarUrl,
            username: ensured.username,
            isAdmin: ensured.isAdmin,
            provider: "firebase-google",
          };
          setUser(session);
          setMember(ensured);
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
          } catch {
            // ignore
          }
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
  }, [hydrateMember]);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthReason(reason || null);
    setAuthError(null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const fb = getFirebaseServices();
    if (!fb) {
      setAuthError(
        "مشروع Firebase (abrag) غير مربوط بمفاتيح الويب بعد — يمكنك الدخول الفوري أدناه بحساب الإدارة أو كعضو لتجربة كل المزايا فوراً، ثم ربط مفاتيح Firebase من لوحة الإدارة."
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
        const session: AuthSessionUser = {
          uid: ensured.uid,
          email: ensured.email,
          displayName: ensured.displayName,
          avatarUrl: ensured.avatarUrl,
          username: ensured.username,
          isAdmin: ensured.isAdmin,
          provider: "firebase-google",
        };
        setUser(session);
        setMember(ensured);
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setAuthModalOpen(false);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "تعذر تسجيل الدخول عبر جوجل حالياً.");
    } finally {
      setBusy(false);
    }
  }, []);

  const signInPreviewAdmin = useCallback(async () => {
    setBusy(true);
    setAuthError(null);
    try {
      const ensured = await ensureMemberProfile({
        uid: "admin-ahmed-elgarhy",
        email: ADMIN_EMAIL,
        displayName: "أحمد الجارحي — مؤسس أبراج",
        avatarUrl: "/images/abrag-emblem-3d-glass.webp",
        signSlug: "leo",
      });
      const session: AuthSessionUser = {
        uid: ensured.uid,
        email: ensured.email,
        displayName: ensured.displayName,
        avatarUrl: ensured.avatarUrl,
        username: ensured.username,
        isAdmin: true,
        provider: "preview-google",
      };
      setUser(session);
      setMember(ensured);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setAuthModalOpen(false);
    } finally {
      setBusy(false);
    }
  }, []);

  const signInPreviewMember = useCallback(async (name: string, email: string, signSlug: string) => {
    const cleanEmail = (email || "").trim().toLowerCase() || `member_${Date.now().toString(36)}@gmail.com`;
    const cleanName = name.trim() || "عضو جديد في أبراج";
    if (isOwnerAdminEmail(cleanEmail)) {
      await signInPreviewAdmin();
      return;
    }
    setBusy(true);
    setAuthError(null);
    try {
      const ensured = await ensureMemberProfile({
        uid: `member-${cleanEmail.replace(/[^a-z0-9]/g, "")}`,
        email: cleanEmail,
        displayName: cleanName,
        avatarUrl: `/images/zodiac/${signSlug || "leo"}.webp`,
        signSlug: signSlug || "leo",
      });
      const session: AuthSessionUser = {
        uid: ensured.uid,
        email: ensured.email,
        displayName: ensured.displayName,
        avatarUrl: ensured.avatarUrl,
        username: ensured.username,
        isAdmin: false,
        provider: "preview-google",
      };
      setUser(session);
      setMember(ensured);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setAuthModalOpen(false);
    } finally {
      setBusy(false);
    }
  }, [signInPreviewAdmin]);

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
        signInPreviewAdmin,
        signInPreviewMember,
        signOut,
        refreshMember,
        updateProfile,
        saveFirebaseConfigAndReload,
        disconnectFirebaseConfig,
      }}
    >
      {children}

      {/* Luxury Google Sign-In & Firebase Auth Modal */}
      {authModalOpen && (
        <div className="modal-backdrop" onClick={closeAuthModal}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "520px", padding: "1.6rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div>
                <span className="eyebrow">
                  <Sparkles size={13} />
                  حسابات أبراج × Firebase (abrag)
                </span>
                <h2 className="font-serif" style={{ fontSize: "1.55rem", marginTop: "0.25rem" }}>
                  تسجيل الدخول إلى مجتمع أبراج
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={closeAuthModal} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>

            {authReason && (
              <p
                style={{
                  marginTop: "0.85rem",
                  padding: "0.7rem 0.95rem",
                  borderRadius: "12px",
                  background: "var(--gold-soft)",
                  border: "1px solid var(--hairline-strong)",
                  fontSize: "0.84rem",
                  color: "var(--ink-primary)",
                }}
              >
                {authReason}
              </p>
            )}

            {/* Primary Live Google OAuth Button */}
            <div style={{ marginTop: "1.15rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {firebaseConfigured ? (
                <button
                  type="button"
                  id="google-oauth-live-btn"
                  className="btn-primary"
                  disabled={busy}
                  onClick={() => void signInWithGoogle()}
                  style={{ width: "100%", justifyContent: "center", paddingBlock: "0.85rem" }}
                >
                  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  </svg>
                  <span>المتابعة بحساب Google (Firebase abrag متصل)</span>
                </button>
              ) : (
                <>
                  <div
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "14px",
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--hairline-strong)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--gold)", fontWeight: 700, fontSize: "0.85rem" }}>
                      <Crown size={15} />
                      <span>دخول الإدارة المعتمد (يفتح لوحة التحكم + رفع الريلز والفيديو)</span>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", marginTop: "0.3rem", lineHeight: 1.65 }}>
                      مخصص لحساب جوجل المالك <strong className="tabular">{ADMIN_EMAIL}</strong> — يُظهر زر لوحة الإدارة في الهيدر ويتيح رفع فيديوهات الريلز من يوتيوب أو مباشرةً من جهازك + ربط مفاتيح Firebase (`abrag`).
                    </p>
                    <button
                      type="button"
                      id="admin-google-signin-btn"
                      className="btn-primary"
                      disabled={busy}
                      onClick={() => void signInPreviewAdmin()}
                      style={{ width: "100%", justifyContent: "center", marginTop: "0.75rem" }}
                    >
                      <ShieldCheck size={16} />
                      <span>الدخول بحساب الإدارة ({ADMIN_EMAIL})</span>
                    </button>
                  </div>

                  <div
                    style={{
                      padding: "0.95rem 1rem",
                      borderRadius: "14px",
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--hairline)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "var(--ink-primary)", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.65rem" }}>
                      <User size={15} style={{ color: "var(--gold)" }} />
                      <span>دخول عضو جديد في المجتمع (صور + منشورات + صداقات)</span>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void signInPreviewMember(memberName, memberEmail, memberSign);
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}
                    >
                      <input
                        type="text"
                        className="arch-input"
                        placeholder="الاسم الظاهر في بروفايلك (مثال: محمد حسن)"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        required
                      />
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 145px", gap: "0.55rem" }}>
                        <input
                          type="email"
                          className="arch-input"
                          placeholder="بريدك الإلكتروني (Gmail)"
                          value={memberEmail}
                          onChange={(e) => setMemberEmail(e.target.value)}
                          required
                        />
                        <select
                          className="arch-select"
                          value={memberSign}
                          onChange={(e) => setMemberSign(e.target.value)}
                        >
                          {ZODIAC_SIGNS.map((s) => (
                            <option key={s.slug} value={s.slug}>
                              {s.symbol} {s.nameAr}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="submit"
                        id="member-signin-submit-btn"
                        className="btn-outline"
                        disabled={busy}
                        style={{ width: "100%", justifyContent: "center", marginTop: "0.2rem" }}
                      >
                        <span>إنشاء / دخول حساب عضو</span>
                      </button>
                    </form>
                  </div>
                </>
              )}

              {authError && (
                <p style={{ fontSize: "0.8rem", color: "var(--terracotta)", marginTop: "0.25rem" }}>{authError}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAbragAuth() {
  return useContext(AuthContext);
}
