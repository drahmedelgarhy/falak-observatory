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
import { X } from "lucide-react";
import {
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
import { AuthCard } from "./AuthCard";
import { syncSubscriptionFromFirestore } from "@/lib/vision-quota";

const SESSION_KEY = "abrag_auth_session_v1";

export interface AuthActionResult {
  ok: boolean;
  message?: string;
}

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
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (name: string, email: string, password: string, signSlug: string) => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshMember: () => void;
  updateProfile: (
    updates: Partial<Pick<CommunityMember, "displayName" | "bio" | "links" | "signSlug" | "risingSignSlug" | "avatarUrl">>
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
  signInWithGoogle: async () => ({ ok: false }),
  signInWithEmail: async () => ({ ok: false }),
  signUpWithEmail: async () => ({ ok: false }),
  resetPassword: async () => ({ ok: false }),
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
    return "كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "تم إغلاق نافذة Google قبل إتمام تسجيل الدخول.";
  }
  if (code === "auth/unauthorized-domain") {
    return "الدومين الحالي غير مضاف في Authorized Domains داخل إعدادات Firebase Authentication.";
  }
  return err instanceof Error ? err.message : "تعذر إتمام تسجيل الدخول حالياً، يرجى المحاولة مرة أخرى.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [member, setMember] = useState<CommunityMember | null>(null);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);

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

    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthSessionUser;
        if (parsed?.email) {
          parsed.isAdmin = isOwnerAdminEmail(parsed.email);
          if (parsed.isAdmin && (parsed.displayName.includes("أحمد الجارحي") || !parsed.displayName)) {
            parsed.displayName = "Ahmed Elgarhy";
          }
          setUser(parsed);
          hydrateMember(parsed);
        }
      }
    } catch {
      // ignore
    }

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
            displayName:
              fbUser.displayName ||
              (isOwnerAdminEmail(fbUser.email) ? "Ahmed Elgarhy" : fbUser.email.split("@")[0]),
            avatarUrl: fbUser.photoURL || undefined,
            preferIncomingIdentity: isGoogle,
          });
          persistSession(ensured, isGoogle ? "firebase-google" : "firebase-email");
          void syncSubscriptionFromFirestore(fbUser.uid);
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
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    const fb = getFirebaseServices();
    if (!fb) {
      return {
        ok: false,
        message:
          "يتطلب تسجيل الدخول المباشر بـ Google ربط مفاتيح مشروع Firebase أولاً — يمكنك الدخول بالبريد الإلكتروني الآن أو تفعيل المفاتيح من لوحة الإدارة.",
      };
    }
    try {
      const cred = await signInWithPopup(fb.auth, fb.googleProvider);
      if (cred.user?.email) {
        const ensured = await ensureMemberProfile({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName:
            cred.user.displayName ||
            (isOwnerAdminEmail(cred.user.email) ? "Ahmed Elgarhy" : cred.user.email.split("@")[0]),
          avatarUrl: cred.user.photoURL || undefined,
          preferIncomingIdentity: true,
        });
        persistSession(ensured, "firebase-google");
        setAuthModalOpen(false);
        return { ok: true };
      }
      return { ok: false, message: "لم يتم استلام بيانات الحساب من Google." };
    } catch (err) {
      return { ok: false, message: mapFirebaseErrorAr(err) };
    }
  }, [persistSession]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, message: "يرجى إدخال البريد الإلكتروني وكلمة المرور." };
      }
      try {
        const fb = getFirebaseServices();
        if (fb) {
          const cred = await signInWithEmailAndPassword(fb.auth, cleanEmail, password);
          const ensured = await ensureMemberProfile({
            uid: cred.user.uid,
            email: cred.user.email || cleanEmail,
            displayName:
              cred.user.displayName ||
              (isOwnerAdminEmail(cleanEmail) ? "Ahmed Elgarhy" : cleanEmail.split("@")[0]),
            avatarUrl: cred.user.photoURL || undefined,
          });
          persistSession(ensured, "firebase-email");
        } else {
          const isAdminMail = isOwnerAdminEmail(cleanEmail);
          const ensured = await ensureMemberProfile({
            uid: isAdminMail ? "admin-ahmed-elgarhy" : `member-${cleanEmail.replace(/[^a-z0-9]/g, "")}`,
            email: cleanEmail,
            displayName: isAdminMail ? "Ahmed Elgarhy" : cleanEmail.split("@")[0],
            avatarUrl: isAdminMail ? "/images/abrag-emblem-3d-glass.webp" : "/images/zodiac/leo.webp",
            signSlug: "leo",
          });
          persistSession(ensured, "preview");
        }
        setAuthModalOpen(false);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: mapFirebaseErrorAr(err) };
      }
    },
    [persistSession]
  );

  const signUpWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      signSlug: string
    ): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (!cleanName || !cleanEmail || password.length < 6) {
        return { ok: false, message: "يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور (6 أحرف على الأقل)." };
      }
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
            displayName: isAdminMail ? "Ahmed Elgarhy" : cleanName,
            avatarUrl: isAdminMail
              ? "/images/abrag-emblem-3d-glass.webp"
              : `/images/zodiac/${signSlug || "leo"}.webp`,
            signSlug: signSlug || "leo",
          });
          persistSession(ensured, "preview");
        }
        setAuthModalOpen(false);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: mapFirebaseErrorAr(err) };
      }
    },
    [persistSession]
  );

  const resetPassword = useCallback(async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, message: "يرجى كتابة بريدك الإلكتروني أولاً لاستعادة كلمة المرور." };
    }
    const fb = getFirebaseServices();
    if (!fb) {
      return { ok: true, message: "سيُفعَّل إرسال رابط استعادة كلمة المرور تلقائياً فور ربط مفاتيح Firebase." };
    }
    try {
      await sendPasswordResetEmail(fb.auth, cleanEmail);
      return { ok: true, message: "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني." };
    } catch (err) {
      return { ok: false, message: mapFirebaseErrorAr(err) };
    }
  }, []);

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
      updates: Partial<
        Pick<CommunityMember, "displayName" | "bio" | "links" | "signSlug" | "risingSignSlug" | "avatarUrl">
      >
    ) => {
      if (!user) return;
      const updated = await updateMemberProfileDetails(user.username, updates);
      if (updated) {
        const fb = getFirebaseServices();
        if (fb?.auth.currentUser && updates.displayName) {
          try {
            await firebaseUpdateProfile(fb.auth.currentUser, {
              displayName: updated.displayName,
            });
          } catch {
            // ignore if offline
          }
        }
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
        signOut,
        refreshMember,
        updateProfile,
        saveFirebaseConfigAndReload,
        disconnectFirebaseConfig,
      }}
    >
      {children}

      {/* Clean Luxury Modal using shared AuthCard (Zero AI Icons, Zero Dev Text) */}
      {authModalOpen && (
        <div className="modal-backdrop" onClick={closeAuthModal}>
          <div
            className="modal-panel auth-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn auth-modal-close"
              onClick={closeAuthModal}
              aria-label="إغلاق"
            >
              <X size={16} />
            </button>
            <AuthCard reason={authReason} onSuccess={closeAuthModal} />
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAbragAuth() {
  return useContext(AuthContext);
}
