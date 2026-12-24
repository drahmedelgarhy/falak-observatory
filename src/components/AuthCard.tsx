"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, LogOut, Mail, ShieldCheck, User } from "lucide-react";
import { useAbragAuth } from "./AuthProvider";
import { useFalakTheme } from "./ThemeProvider";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { syncAndroidHomeWidgets } from "@/lib/widget-bridge";
import { saveUserProfile } from "@/lib/user-store";
import { openPrimarySignPicker, PRIMARY_SIGN_CHOSEN_KEY } from "./ZodiacWelcomePicker";
import { ResolvedImage } from "./ResolvedMedia";
import { VerifiedBadge } from "./VerifiedBadge";

interface AuthCardProps {
  /** Called after successful authentication (e.g. close modal or redirect) */
  onSuccess?: () => void;
  /** Optional contextual notice (e.g. "سجّل دخولك لإضافة الأصدقاء") */
  reason?: string | null;
  /** True when rendered inside the dedicated /login page */
  standalone?: boolean;
}

export function AuthCard({ onSuccess, reason, standalone = false }: AuthCardProps) {
  const router = useRouter();
  const { setPinnedSign } = useFalakTheme();
  const {
    user,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    signOut,
  } = useAbragAuth();

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signSlug, setSignSlug] = useState("leo");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleDone = (chosenSignSlug?: string) => {
    if (chosenSignSlug) {
      saveUserProfile({ sunSignSlug: chosenSignSlug, onboarded: true });
      setPinnedSign(chosenSignSlug);
      try {
        localStorage.setItem(PRIMARY_SIGN_CHOSEN_KEY, "1");
        localStorage.setItem("falak_pinned_sign", chosenSignSlug);
      } catch {
        // ignore
      }
      void syncAndroidHomeWidgets(chosenSignSlug);
    } else if (typeof window !== "undefined" && localStorage.getItem(PRIMARY_SIGN_CHOSEN_KEY) !== "1") {
      // Prompt first-time Google/Email sign-in user to pick their primary zodiac sign
      setTimeout(() => openPrimarySignPicker(), 350);
    }

    if (onSuccess) {
      onSuccess();
    } else if (standalone) {
      router.push("/");
    }
  };

  if (standalone && user) {
    return (
      <div className="auth-card-shell is-standalone auth-signed-in-card">
        <div className="auth-brand-header">
          <div className="auth-brand-logos">
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
              alt="شعار أبراج"
              className="auth-emblem-img"
            />
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass)}
              alt="أبراج"
              className="auth-wordmark-img"
            />
          </div>
          <div className="auth-signed-avatar-ring">
            <ResolvedImage
              src={user.avatarUrl}
              alt={user.displayName}
              className="auth-signed-avatar-img"
            />
          </div>
          <h1 className="auth-heading auth-signed-name">
            <span>{user.displayName}</span>
            {isAdmin && <VerifiedBadge size={20} />}
          </h1>
          <p className="auth-subheading" dir="ltr">
            {user.email}
          </p>
        </div>

        <div className="auth-signed-actions">
          <Link href="/profile" className="auth-submit-btn">
            <span>الانتقال إلى ملفي الشخصي</span>
            <ArrowLeft size={16} />
          </Link>
          <Link href="/community" className="auth-secondary-btn">
            <span>تصفح مجتمع أبراج</span>
          </Link>
          {isAdmin && (
            <Link href="/admin" className="auth-secondary-btn is-gold">
              <ShieldCheck size={16} />
              <span>لوحة التحكم الإدارية والريلز</span>
            </Link>
          )}
          <button
            type="button"
            className="auth-signout-link"
            onClick={() => void signOut()}
          >
            <LogOut size={15} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  const handleGoogle = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await signInWithGoogle();
      if (res.ok) {
        handleDone(tab === "signup" ? signSlug : undefined);
      } else if (res.message) {
        setInfoMsg(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res =
        tab === "login"
          ? await signInWithEmail(email, password)
          : await signUpWithEmail(name, email, password, signSlug);
      if (res.ok) {
        handleDone(tab === "signup" ? signSlug : undefined);
      } else if (res.message) {
        setErrorMsg(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await resetPassword(email);
      if (res.ok && res.message) setInfoMsg(res.message);
      else if (res.message) setErrorMsg(res.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`auth-card-shell${standalone ? " is-standalone" : ""}`}>
      {/* Genuine 3D Brand Lockup (Zero AI Icons) */}
      <div className="auth-brand-header">
        <div className="auth-brand-logos">
          <img
            src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
            alt="شعار أبراج"
            className="auth-emblem-img"
          />
          <img
            src={assetPath(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass)}
            alt="أبراج"
            className="auth-wordmark-img"
          />
        </div>
        <h1 className="auth-heading">
          {tab === "login" ? "مرحباً بعودتك" : "إنشاء حساب جديد"}
        </h1>
        <p className="auth-subheading">
          {tab === "login"
            ? "سجّل دخولك للوصول إلى ملفك الشخصي، أصدقائك، ومتابعة مجتمع أبراج."
            : "انضم إلى مجتمع أبراج، خصّص بروفايلك، وشارك صورك ومنشوراتك."}
        </p>
      </div>

      {reason && <div className="auth-reason-banner">{reason}</div>}

      {/* Authentic High-Craft White Google Sign-In Button */}
      <button
        type="button"
        id="google-oauth-live-btn"
        className="auth-google-btn"
        disabled={busy}
        onClick={() => void handleGoogle()}
      >
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        <span>المتابعة باستخدام Google</span>
      </button>

      {/* Clean Divider */}
      <div className="auth-divider">
        <span />
        <p>أو باستخدام البريد الإلكتروني</p>
        <span />
      </div>

      {/* Sleek Segmented Mode Switcher */}
      <div className="auth-segmented" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "login"}
          className={`auth-seg-btn${tab === "login" ? " active" : ""}`}
          onClick={() => {
            setTab("login");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
        >
          تسجيل الدخول
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "signup"}
          className={`auth-seg-btn${tab === "signup" ? " active" : ""}`}
          onClick={() => {
            setTab("signup");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
        >
          حساب جديد
        </button>
      </div>

      {/* Email & Password Form */}
      <form onSubmit={handleSubmit} className="auth-form">
        {tab === "signup" && (
          <div className="auth-signup-row">
            <div className="auth-field">
              <label htmlFor="auth-name-input" className="auth-label">
                الاسم الكامل
              </label>
              <div className="auth-input-wrap">
                <User size={16} className="auth-input-icon" />
                <input
                  id="auth-name-input"
                  type="text"
                  className="auth-input"
                  placeholder="الاسم الذي يظهر في بروفايلك"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-sign-select" className="auth-label">
                برجك
              </label>
              <select
                id="auth-sign-select"
                className="auth-select"
                value={signSlug}
                onChange={(e) => setSignSlug(e.target.value)}
              >
                {ZODIAC_SIGNS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.symbol} {s.nameAr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="auth-email-input" className="auth-label">
            البريد الإلكتروني
          </label>
          <div className="auth-input-wrap">
            <Mail size={16} className="auth-input-icon" />
            <input
              id="auth-email-input"
              type="email"
              dir="ltr"
              className="auth-input auth-input-ltr"
              placeholder="name@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label htmlFor="auth-pass-input" className="auth-label">
              كلمة المرور
            </label>
            {tab === "login" && (
              <button
                type="button"
                className="auth-forgot-link"
                onClick={() => void handleReset()}
              >
                نسيت كلمة المرور؟
              </button>
            )}
          </div>
          <div className="auth-input-wrap">
            <Lock size={16} className="auth-input-icon" />
            <input
              id="auth-pass-input"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              className="auth-input auth-input-ltr auth-input-pass"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              minLength={6}
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          id="email-auth-submit-btn"
          className="auth-submit-btn"
          disabled={busy}
        >
          <span>
            {busy
              ? "جارٍ تسجيل الدخول..."
              : tab === "login"
              ? "تسجيل الدخول"
              : "إنشاء الحساب"}
          </span>
          <ArrowLeft size={16} />
        </button>
      </form>

      {errorMsg && <div className="auth-feedback is-error">{errorMsg}</div>}
      {infoMsg && <div className="auth-feedback is-info">{infoMsg}</div>}

      <div className="auth-footer-note">
        <span>حساب موحّد وآمن على {BRAND_DOMAIN}</span>
        <span>·</span>
        <Link href="/privacy">الخصوصية</Link>
        <span>·</span>
        <Link href="/terms">الشروط</Link>
      </div>
    </div>
  );
}
