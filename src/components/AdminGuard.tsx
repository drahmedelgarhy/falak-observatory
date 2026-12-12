"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Cloud,
  Crown,
  Film,
  Lock,
  Send,
  ShieldCheck,
  Upload,
  Clapperboard,
} from "lucide-react";
import { useAbragAuth } from "./AuthProvider";
import { ADMIN_EMAIL, getFirebaseConfig } from "@/lib/firebase";
import { createCommunityPost } from "@/lib/community-store";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { parseYouTubeVideoId } from "@/data/community-seed";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const {
    user,
    member,
    isAdmin,
    firebaseConfigured,
    openAuthModal,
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

  // Firebase Project 'abrag' Live Connection form
  const existingCfg = typeof window !== "undefined" ? getFirebaseConfig() : null;
  const [apiKey, setApiKey] = useState(existingCfg?.apiKey || "");
  const [authDomain, setAuthDomain] = useState(existingCfg?.authDomain || "abrag.firebaseapp.com");
  const [projectId, setProjectId] = useState(existingCfg?.projectId || "abrag");
  const [storageBucket, setStorageBucket] = useState(existingCfg?.storageBucket || "abrag.firebasestorage.app");
  const [messagingSenderId, setMessagingSenderId] = useState(existingCfg?.messagingSenderId || "");
  const [appId, setAppId] = useState(existingCfg?.appId || "");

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
          لا تظهر لوحة التحكم الإدارية أو أدوات نشر الريلز إلا بعد تسجيل الدخول بحساب جوجل المالك{" "}
          <strong className="tabular" style={{ color: "var(--gold)" }}>{ADMIN_EMAIL}</strong>.
        </p>

        {user && (
          <p style={{ fontSize: "0.8rem", color: "var(--terracotta)" }}>
            الحساب الحالي ({user.email}) لا يملك صلاحيات الإدارة.
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.65rem" }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => openAuthModal(`سجّل الدخول بحساب ${ADMIN_EMAIL} لفتح لوحة التحكم الإدارية.`)}
          >
            <ShieldCheck size={16} />
            <span>تسجيل الدخول بحساب الإدارة</span>
          </button>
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
        titleAr: reelTitle.trim() || "ريلز رسمي جديد من إدارة أبراج",
        caption: reelCaption.trim() || "شاهد أحدث ريلز فلكي حصري على منصة أبراج ✨",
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
      setReelStatus(`تم نشر الريلز «${created.titleAr}» بنجاح في المجتمع وبروفايلك! 🎉`);
    } catch (err) {
      setReelStatus(err instanceof Error ? err.message : "حدث خطأ أثناء نشر الريلز.");
    } finally {
      setReelBusy(false);
    }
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
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
          <Crown size={18} style={{ color: "var(--gold)" }} />
          <div>
            <strong style={{ fontSize: "0.95rem", display: "block" }}>
              مرحباً يا د. أحمد — تم التحقق من صلاحية المالك ({ADMIN_EMAIL})
            </strong>
            <span style={{ fontSize: "0.76rem", color: "var(--ink-secondary)" }}>
              لديك صلاحية كاملة لإدارة المقالات، ربط Firebase (abrag)، ونشر فيديوهات الريلز الحصرية.
            </span>
          </div>
        </div>
        <Link href="/community" className="btn-primary btn-sm">
          الانتقال إلى المجتمع والريلز ←
        </Link>
      </div>

      {/* ADMIN EXCLUSIVE REELS PUBLISHER + FIREBASE ABRAG CONNECTION PANEL */}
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

        {/* 2. Firebase Project 'abrag' Connection & Security Rules Status */}
        <div className="editorial-pane">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <span className="eyebrow">
              <Cloud size={14} />
              ربط مشروع Firebase (abrag)
            </span>
            <span className={`tag-pill${firebaseConfigured ? " tag-pill-gold" : ""}`} style={{ fontSize: "0.72rem" }}>
              {firebaseConfigured ? "متصل بـ Firebase ✓" : "بانتظار مفاتيح الويب"}
            </span>
          </div>

          <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", lineHeight: 1.7 }}>
            ملفات الحماية جاهزة داخل المستودع (<code>firebase.json</code> · <code>firestore.rules</code> ·{" "}
            <code>storage.rules</code>) ومضبوطة لحساب <strong>{ADMIN_EMAIL}</strong>. الصق مفاتيح Web App من لوحة{" "}
            <strong>Firebase Console → abrag</strong> هنا لتفعيل الدخول السحابي الحقيقي بـ Google وقاعدة بيانات Firestore:
          </p>

          <form onSubmit={handleConnectFirebase} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <input className="arch-input" dir="ltr" placeholder="apiKey" value={apiKey} onChange={(e) => setApiKey(e.target.value)} required />
              <input className="arch-input" dir="ltr" placeholder="projectId (abrag)" value={projectId} onChange={(e) => setProjectId(e.target.value)} required />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <input className="arch-input" dir="ltr" placeholder="authDomain" value={authDomain} onChange={(e) => setAuthDomain(e.target.value)} />
              <input className="arch-input" dir="ltr" placeholder="storageBucket" value={storageBucket} onChange={(e) => setStorageBucket(e.target.value)} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <input className="arch-input" dir="ltr" placeholder="messagingSenderId" value={messagingSenderId} onChange={(e) => setMessagingSenderId(e.target.value)} />
              <input className="arch-input" dir="ltr" placeholder="appId" value={appId} onChange={(e) => setAppId(e.target.value)} required />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.2rem" }}>
              <button type="submit" className="btn-primary btn-sm" style={{ flex: 1, justifyContent: "center" }}>
                حفظ وتفعيل Firebase (abrag)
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
