"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardPaste,
  Cloud,
  ExternalLink,
  Film,
  Lock,
  Send,
  ShieldCheck,
  Upload,
  Clapperboard,
} from "lucide-react";
import { useAbragAuth } from "./AuthProvider";
import {
  getFirebaseConfig,
  parseFirebaseConfigSnippet,
} from "@/lib/firebase";
import { createCommunityPost } from "@/lib/community-store";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { parseYouTubeVideoId } from "@/data/community-seed";
import { VerifiedBadge } from "./VerifiedBadge";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const {
    user,
    member,
    isAdmin,
    firebaseConfigured,
    saveFirebaseConfigAndReload,
    disconnectFirebaseConfig,
  } = useAbragAuth();

  // Admin Quick Reels Publisher state
  const [reelMode, setReelMode] = useState<"reel_youtube" | "reel_video">("reel_youtube");
  const [reelTitle, setReelTitle] = useState("");
  const [reelCaption, setReelCaption] = useState("");
  const [reelSign, setReelSign] = useState("leo");
  const [reelYoutubeUrl, setReelYoutubeUrl] = useState("");
  const [reelFile, setReelFile] = useState<File | null>(null);
  const [reelStatus, setReelStatus] = useState<string | null>(null);
  const [reelBusy, setReelBusy] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Firebase Project 'abrag' Live Connection form + 1-Paste Smart Parser
  const existingCfg = typeof window !== "undefined" ? getFirebaseConfig() : null;
  const [rawSnippet, setRawSnippet] = useState("");
  const [snippetMsg, setSnippetMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [apiKey, setApiKey] = useState(existingCfg?.apiKey || "");
  const [authDomain, setAuthDomain] = useState(existingCfg?.authDomain || "abrag-70837.firebaseapp.com");
  const [projectId, setProjectId] = useState(existingCfg?.projectId || "abrag-70837");
  const [storageBucket, setStorageBucket] = useState(existingCfg?.storageBucket || "abrag-70837.firebasestorage.app");
  const [messagingSenderId, setMessagingSenderId] = useState(existingCfg?.messagingSenderId || "413852969391");
  const [appId, setAppId] = useState(existingCfg?.appId || "1:413852969391:web:40561f216a28a52a51e75a");

  if (!isAdmin) {
    return (
      <div
        className="editorial-pane"
        style={{
          maxWidth: "560px",
          marginInline: "auto",
          marginBlock: "2.5rem",
          padding: "2.5rem 1.75rem",
          textAlign: "center",
          alignItems: "center",
          borderColor: "var(--gold)",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "var(--gold-soft)",
            border: "1.5px solid var(--gold)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--gold)",
          }}
        >
          <Lock size={28} />
        </div>

        <span className="eyebrow" style={{ marginTop: "0.5rem" }}>
          لوحة التحكم الإدارية المحمية · ADMIN ONLY
        </span>
        <h1 className="font-serif" style={{ fontSize: "1.8rem", marginTop: "0.2rem" }}>
          هذه الصفحة مخصصة لحساب الإدارة فقط
        </h1>
        <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>
          سجّل دخولك بحساب الإدارة المعتمد لفتح أدوات النشر، إدارة مشروع Firebase، ونشر فيديوهات الريلز الحصرية.
        </p>

        {user && (
          <p style={{ fontSize: "0.8rem", color: "var(--terracotta)" }}>
            الحساب الحالي ({user.email}) لا يملك صلاحيات الإدارة.
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.65rem" }}>
          <Link href="/login" className="btn-primary">
            <ShieldCheck size={16} />
            <span>الانتقال لصفحة تسجيل الدخول</span>
          </Link>
          <Link href="/" className="btn-outline">
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const handlePublishReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setReelBusy(true);
    setReelStatus(null);
    try {
      const created = await createCommunityPost({
        author: member,
        titleAr: reelTitle.trim() || "ريلز رسمي جديد على أبراج",
        caption: reelCaption.trim() || "شاهد أحدث ريلز فلكي حصري على منصة أبراج",
        mediaType: reelMode,
        signSlug: reelSign,
        tags: ["ريلز_أبراج", "فيديو_حصري"],
        youtubeUrl: reelYoutubeUrl,
        videoFile: reelFile,
      });
      setReelTitle("");
      setReelCaption("");
      setReelYoutubeUrl("");
      setReelFile(null);
      setReelStatus(`تم نشر الريلز «${created.titleAr}» بنجاح في المجتمع وبروفايلك.`);
    } catch (err) {
      setReelStatus(err instanceof Error ? err.message : "حدث خطأ أثناء نشر الريلز.");
    } finally {
      setReelBusy(false);
    }
  };

  const handleSmartParseSnippet = (autoConnect: boolean) => {
    setSnippetMsg(null);
    const parsed = parseFirebaseConfigSnippet(rawSnippet);
    if (!parsed) {
      setSnippetMsg({
        type: "err",
        text: "لم نجد مفاتيح firebaseConfig صالحة داخل النص الملصق — انسخ كود const firebaseConfig = { ... } كاملاً من Firebase Console.",
      });
      return;
    }

    const nextApiKey = parsed.apiKey || apiKey;
    const nextProjectId = parsed.projectId || projectId || "abrag";
    const nextAuthDomain = parsed.authDomain || `${nextProjectId}.firebaseapp.com`;
    const nextStorageBucket = parsed.storageBucket || `${nextProjectId}.firebasestorage.app`;
    const nextSenderId = parsed.messagingSenderId || messagingSenderId;
    const nextAppId = parsed.appId || appId;

    setApiKey(nextApiKey);
    setProjectId(nextProjectId);
    setAuthDomain(nextAuthDomain);
    setStorageBucket(nextStorageBucket);
    setMessagingSenderId(nextSenderId);
    setAppId(nextAppId);

    if (autoConnect && nextApiKey && nextProjectId && nextAppId) {
      saveFirebaseConfigAndReload({
        apiKey: nextApiKey,
        authDomain: nextAuthDomain,
        projectId: nextProjectId,
        storageBucket: nextStorageBucket,
        messagingSenderId: nextSenderId,
        appId: nextAppId,
      });
      return;
    }

    setSnippetMsg({
      type: "ok",
      text: `تم استخراج مفاتيح مشروع (${nextProjectId}) تلقائياً — اضغط حفظ وتفعيل لإتمام الربط.`,
    });
  };

  const handleConnectFirebase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim() || !appId.trim()) return;
    saveFirebaseConfigAndReload({
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim() || `${projectId.trim()}.firebasestorage.app`,
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
    });
  };

  const parsedYt = parseYouTubeVideoId(reelYoutubeUrl);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
      {/* Verified Admin Welcome Strip */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          padding: "0.95rem 1.25rem",
          borderRadius: "16px",
          background: "var(--gold-soft)",
          border: "1px solid var(--gold)",
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.65rem" }}>
          <ShieldCheck size={20} style={{ color: "var(--gold)" }} />
          <div>
            <strong style={{ fontSize: "0.96rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
              <span>مرحباً {user?.displayName || "Ahmed Elgarhy"}</span>
              <VerifiedBadge size={16} />
            </strong>
            <span style={{ fontSize: "0.76rem", color: "var(--ink-secondary)", display: "block" }}>
              صلاحية إدارة المقالات، ربط Firebase Console (abrag)، ونشر فيديوهات الريلز الحصرية مفعّلة.
            </span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Link href="/profile" className="btn-outline btn-sm">
            ملفي الشخصي
          </Link>
          <Link href="/community" className="btn-primary btn-sm">
            المجتمع والريلز ←
          </Link>
        </div>
      </div>

      {/* ADMIN EXCLUSIVE REELS PUBLISHER + FIREBASE ABRAG 1-PASTE CONNECTION PANEL */}
      <div className="editorial-split-2">
        {/* 1. Admin-Only Reels & Direct Video Publisher */}
        <div className="editorial-pane">
          <span className="eyebrow">
            <Film size={14} />
            استوديو نشر الريلز الحصري للإدارة (يوتيوب + رفع مباشر)
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.45rem" }}>
            ارفع فيديو ريلز يظهر لجميع مستخدمي أبراج
          </h2>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={`filter-chip${reelMode === "reel_youtube" ? " active" : ""}`}
              onClick={() => setReelMode("reel_youtube")}
            >
              <Clapperboard size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
              عبر رابط يوتيوب (YouTube / Shorts)
            </button>
            <button
              type="button"
              className={`filter-chip${reelMode === "reel_video" ? " active" : ""}`}
              onClick={() => setReelMode("reel_video")}
            >
              <Upload size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
              رفع فيديو مباشر من جهازك (MP4)
            </button>
          </div>

          <form onSubmit={handlePublishReel} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 145px", gap: "0.55rem" }}>
              <input
                type="text"
                className="arch-input"
                placeholder="عنوان الريلز (مثال: أسرار برج الأسد هذا الأسبوع)..."
                value={reelTitle}
                onChange={(e) => setReelTitle(e.target.value)}
                required
              />
              <select className="arch-select" value={reelSign} onChange={(e) => setReelSign(e.target.value)}>
                {ZODIAC_SIGNS.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.symbol} {s.nameAr}</option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              className="arch-input"
              placeholder="وصف الريلز الذي يظهر أسفل الفيديو وفي أرشفة جوجل..."
              value={reelCaption}
              onChange={(e) => setReelCaption(e.target.value)}
            />

            {reelMode === "reel_youtube" ? (
              <div>
                <input
                  type="url"
                  className="arch-input"
                  placeholder="ضع رابط يوتيوب أو Shorts هنا (https://youtube.com/shorts/...)"
                  value={reelYoutubeUrl}
                  onChange={(e) => setReelYoutubeUrl(e.target.value)}
                  dir="ltr"
                  required
                />
                {parsedYt && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.76rem", color: "var(--emerald)", marginTop: "0.35rem" }}>
                    <CheckCircle2 size={13} /> تم التعرف على فيديو يوتيوب ({parsedYt}) — سيُعرض بنمط Reels 9:16
                  </span>
                )}
              </div>
            ) : (
              <div>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => setReelFile(e.target.files?.[0] || null)}
                  style={{ display: "none" }}
                />
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => videoInputRef.current?.click()}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <Upload size={15} />
                  <span>{reelFile ? `تم اختيار: ${reelFile.name}` : "اختر ملف فيديو (MP4 / WebM / MOV) من جهازك"}</span>
                </button>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={reelBusy} style={{ justifyContent: "center" }}>
              <Send size={15} />
              <span>{reelBusy ? "جارٍ رفع ونشر الريلز..." : "نشر الريلز الآن في المجتمع"}</span>
            </button>

            {reelStatus && (
              <p style={{ fontSize: "0.82rem", color: "var(--gold)", marginTop: "0.2rem" }}>{reelStatus}</p>
            )}
          </form>
        </div>

        {/* 2. Firebase Console (abrag) 1-Paste Live Connector */}
        <div className="editorial-pane">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <span className="eyebrow">
              <Cloud size={14} />
              ربط Firebase Console (مشروع abrag)
            </span>
            <span className={`tag-pill${firebaseConfigured ? " tag-pill-gold" : ""}`} style={{ fontSize: "0.72rem" }}>
              {firebaseConfigured ? "متصل بـ Firebase Auth ✓" : "بانتظار لصق firebaseConfig"}
            </span>
          </div>

          {/* 3-Step Checklist */}
          <div
            style={{
              padding: "0.75rem 0.9rem",
              borderRadius: "12px",
              background: "var(--bg-canvas)",
              border: "1px solid var(--hairline)",
              fontSize: "0.78rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.75,
            }}
          >
            <strong style={{ display: "block", color: "var(--ink-primary)", marginBottom: "0.25rem" }}>
              خطوات تفعيل تسجيل الدخول الحقيقي بـ Google في 60 ثانية:
            </strong>
            <div>
              1) افتح{" "}
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--gold)", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}
              >
                Firebase Console
                <ExternalLink size={11} />
              </a>{" "}
              → مشروع <strong>abrag</strong> → <strong>Authentication → Sign-in method</strong> وفعّل <strong>Google</strong> + <strong>Email/Password</strong>.
            </div>
            <div>
              2) من <strong>Authentication → Settings → Authorized domains</strong> أضف:{" "}
              <code dir="ltr">drahmedelgarhy.github.io</code> و <code dir="ltr">abrag.net</code>
            </div>
            <div>
              3) من <strong>Project Settings → Your apps (Web)</strong> انسخ كود <code dir="ltr">firebaseConfig</code> كاملاً والصقه بالأسفل:
            </div>
          </div>

          {/* 1-Paste Smart Config Box */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            <textarea
              id="firebase-smart-paste-box"
              rows={3}
              dir="ltr"
              className="arch-input"
              style={{ fontFamily: "monospace", fontSize: "0.75rem" }}
              placeholder={'const firebaseConfig = {\n  apiKey: "AIzaSy...",\n  projectId: "abrag",\n  appId: "1:..."\n};'}
              value={rawSnippet}
              onChange={(e) => setRawSnippet(e.target.value)}
            />
            <button
              type="button"
              id="firebase-smart-connect-btn"
              className="btn-primary btn-sm"
              style={{ justifyContent: "center" }}
              onClick={() => handleSmartParseSnippet(true)}
            >
              <ClipboardPaste size={14} />
              <span>استخراج المفاتيح وتفعيل Firebase Auth فوراً</span>
            </button>
            {snippetMsg && (
              <p style={{ fontSize: "0.77rem", color: snippetMsg.type === "ok" ? "var(--emerald)" : "var(--terracotta)" }}>
                {snippetMsg.text}
              </p>
            )}
          </div>

          {/* Manual Fields (Auto-filled by Smart Paste or editable individually) */}
          <form onSubmit={handleConnectFirebase} style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem" }}>
              <input className="arch-input" dir="ltr" placeholder="apiKey" value={apiKey} onChange={(e) => setApiKey(e.target.value)} required />
              <input className="arch-input" dir="ltr" placeholder="projectId (abrag)" value={projectId} onChange={(e) => setProjectId(e.target.value)} required />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem" }}>
              <input className="arch-input" dir="ltr" placeholder="authDomain" value={authDomain} onChange={(e) => setAuthDomain(e.target.value)} />
              <input className="arch-input" dir="ltr" placeholder="storageBucket" value={storageBucket} onChange={(e) => setStorageBucket(e.target.value)} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem" }}>
              <input className="arch-input" dir="ltr" placeholder="messagingSenderId" value={messagingSenderId} onChange={(e) => setMessagingSenderId(e.target.value)} />
              <input className="arch-input" dir="ltr" placeholder="appId" value={appId} onChange={(e) => setAppId(e.target.value)} required />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.15rem" }}>
              <button type="submit" className="btn-outline btn-sm" style={{ flex: 1, justifyContent: "center" }}>
                حفظ المفاتيح يدوياً
              </button>
              {firebaseConfigured && (
                <button type="button" className="btn-outline btn-sm" onClick={disconnectFirebaseConfig}>
                  فصل
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Existing 10 PM Free Article Factory & 5,000+ SEO Engine */}
      {children}
    </div>
  );
}

