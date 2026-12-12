"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  CheckCircle2,
  Crown,
  Film,
  Heart,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Play,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
  Clapperboard,
} from "lucide-react";
import {
  CommunityMediaType,
  CommunityMember,
  CommunityPost,
  FriendRequestRecord,
  getCommunityMemberHref,
  getCommunityPostHref,
  parseYouTubeVideoId,
} from "@/data/community-seed";
import {
  acceptFriendRequest,
  addCommentToPost,
  createCommunityPost,
  declineOrCancelFriendRequest,
  deleteCommunityPost,
  getFriendshipStatus,
  loadFriendRequests,
  loadMembers,
  loadPosts,
  loadSavedPostIds,
  sendFriendRequest,
  toggleLikePost,
  toggleSavePostId,
} from "@/lib/community-store";
import { useAbragAuth } from "./AuthProvider";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { getCompatibilityReport } from "@/data/compatibility";
import { ResolvedImage, ResolvedVideo } from "./ResolvedMedia";
import { VerifiedBadge } from "./VerifiedBadge";
import { BRAND_DOMAIN } from "@/lib/abrag-config";

function formatRelativeArabic(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `منذ ${mins} د`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `منذ ${hrs} س`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return new Date(iso).toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
}

export function CommunityHub() {
  const { user, member, isAdmin, openAuthModal } = useAbragAuth();
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [requests, setRequests] = useState<FriendRequestRecord[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Feed filters
  const [feedFilter, setFeedFilter] = useState<"all" | "reels" | "photos" | "text" | "friends">("all");
  const [signFilter, setSignFilter] = useState<string>("all");

  // Composer state
  const [mediaType, setMediaType] = useState<CommunityMediaType>("text");
  const [titleAr, setTitleAr] = useState("");
  const [caption, setCaption] = useState("");
  const [postSign, setPostSign] = useState("leo");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [composerBusy, setComposerBusy] = useState(false);
  const [composerMsg, setComposerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Interactions state
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [activeReelModal, setActiveReelModal] = useState<CommunityPost | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const refreshAll = () => {
    setMembers(loadMembers());
    setPosts(loadPosts());
    setRequests(loadFriendRequests());
    setSavedIds(loadSavedPostIds());
  };

  useEffect(() => {
    refreshAll();
    window.addEventListener("abrag:community-updated", refreshAll);
    return () => window.removeEventListener("abrag:community-updated", refreshAll);
  }, []);

  useEffect(() => {
    if (member?.signSlug) setPostSign(member.signSlug);
  }, [member?.signSlug]);

  // Reset admin-only media modes if user logs out or switches to non-admin
  useEffect(() => {
    if (!isAdmin && (mediaType === "reel_youtube" || mediaType === "reel_video")) {
      setMediaType("text");
    }
  }, [isAdmin, mediaType]);

  const reelsPosts = useMemo(
    () => posts.filter((p) => p.mediaType === "reel_youtube" || p.mediaType === "reel_video"),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (signFilter !== "all" && p.signSlug !== signFilter) return false;
      if (feedFilter === "reels") return p.mediaType === "reel_youtube" || p.mediaType === "reel_video";
      if (feedFilter === "photos") return p.mediaType === "photo";
      if (feedFilter === "text") return p.mediaType === "text";
      if (feedFilter === "friends" && member) {
        const isMe = p.authorUsername.toLowerCase() === member.username.toLowerCase();
        const isFriend = member.friends.some((f) => f.toLowerCase() === p.authorUsername.toLowerCase());
        return isMe || isFriend;
      }
      return true;
    });
  }, [feedFilter, member, posts, signFilter]);

  const incomingRequests = useMemo(() => {
    if (!member) return [];
    return requests.filter(
      (r) => r.status === "pending" && r.toUsername.toLowerCase() === member.username.toLowerCase()
    );
  }, [member, requests]);

  const suggestedMembers = useMemo(() => {
    const me = member?.username.toLowerCase();
    return members.filter((m) => {
      if (me && m.username.toLowerCase() === me) return false;
      if (me && member?.friends.some((f) => f.toLowerCase() === m.username.toLowerCase())) return false;
      return true;
    });
  }, [member, members]);

  const parsedYoutubePreview = useMemo(() => parseYouTubeVideoId(youtubeUrl), [youtubeUrl]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setComposerMsg({
        type: "err",
        text: "ممنوع رفع الفيديو لحسابات الأعضاء — يُسمح برفع الصور فقط (JPG / PNG / WebP).",
      });
      return;
    }
    setComposerMsg(null);
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
    setMediaType("photo");
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) {
      setComposerMsg({
        type: "err",
        text: "رفع الفيديوهات والريلز متاح حصرياً لحساب الإدارة (ahmed.elgarhy10@gmail.com).",
      });
      return;
    }
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("video/")) {
      setComposerMsg({ type: "err", text: "يرجى اختيار ملف فيديو صالح (MP4 / WebM / MOV)." });
      return;
    }
    setComposerMsg(null);
    setVideoFile(f);
    setVideoPreview(URL.createObjectURL(f));
    setMediaType("reel_video");
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member || !user) {
      openAuthModal("سجّل دخولك أولاً لنشر مشاركتك والتفاعل مع أعضاء مجتمع أبراج.");
      return;
    }
    if (!caption.trim() && mediaType === "text") {
      setComposerMsg({ type: "err", text: "اكتب نص المنشور أولاً قبل النشر." });
      return;
    }
    setComposerBusy(true);
    setComposerMsg(null);
    try {
      const signObj = getSignBySlug(postSign);
      await createCommunityPost({
        author: member,
        titleAr: titleAr.trim(),
        caption: caption.trim() || titleAr.trim() || "مشاركة جديدة على مجتمع أبراج",
        mediaType,
        signSlug: postSign,
        tags: [
          signObj ? `برج_${signObj.nameAr}` : "أبراج",
          mediaType === "reel_youtube" || mediaType === "reel_video" ? "ريلز_أبراج" : "مجتمع_أبراج",
        ],
        imageFile,
        youtubeUrl,
        videoFile,
      });

      setTitleAr("");
      setCaption("");
      setImageFile(null);
      setImagePreview(null);
      setYoutubeUrl("");
      setVideoFile(null);
      setVideoPreview(null);
      setMediaType("text");
      setComposerMsg({
        type: "ok",
        text:
          mediaType === "reel_youtube" || mediaType === "reel_video"
            ? "تم نشر الريلز الرسمي في المجتمع وبروفايلك بنجاح 🎬✨"
            : "تم نشر مشاركتك في مجتمع أبراج وتجهيزها للأرشفة في جوجل بنجاح ✨",
      });
      setTimeout(() => setComposerMsg(null), 4500);
    } catch (err) {
      setComposerMsg({
        type: "err",
        text: err instanceof Error ? err.message : "تعذر نشر المشاركة حالياً.",
      });
    } finally {
      setComposerBusy(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك للإعجاب بالمنشورات والتفاعل مع المجتمع.");
      return;
    }
    await toggleLikePost(postId, member.username);
  };

  const handleAddComment = async (postId: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك لإضافة تعليقك على المنشور.");
      return;
    }
    const text = commentDrafts[postId] || "";
    if (!text.trim()) return;
    await addCommentToPost(postId, member, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleSharePost = async (post: CommunityPost) => {
    const shareUrl = `https://${BRAND_DOMAIN}/community/post/${post.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(post.slug);
      setTimeout(() => setCopiedSlug(null), 2400);
    } catch {
      // ignore
    }
  };

  const handleFriendAction = (targetUsername: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك لإرسال طلبات الصداقة والتواصل مع الأعضاء.");
      return;
    }
    const st = getFriendshipStatus(member.username, targetUsername);
    if (st === "none") sendFriendRequest(member.username, targetUsername);
    else if (st === "incoming_pending") acceptFriendRequest(targetUsername, member.username);
    else if (st === "outgoing_pending") declineOrCancelFriendRequest(member.username, targetUsername);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.65rem" }}>
      {/* 1. INSTAGRAM-STYLE ACTIVE MEMBERS / STORIES RING STRIP */}
      <div className="community-stories-bar" aria-label="أعضاء مجتمع أبراج النشطون">
        {members.map((m) => {
          const sign = getSignBySlug(m.signSlug);
          return (
            <Link
              key={m.username}
              href={getCommunityMemberHref(m.username)}
              className="community-story-item"
              title={`زيارة بروفايل ${m.displayName}`}
            >
              <span className={`community-story-ring${m.isAdmin ? " is-admin" : ""}`}>
                <ResolvedImage src={m.avatarUrl} alt={m.displayName} className="community-story-avatar" />
                {(m.verified || m.isAdmin) && (
                  <span
                    style={{
                      position: "absolute",
                      bottom: "-2px",
                      insetInlineEnd: "-2px",
                      background: "var(--bg-surface)",
                      borderRadius: "50%",
                      padding: "1px",
                      display: "inline-flex",
                    }}
                  >
                    <VerifiedBadge size={16} />
                  </span>
                )}
              </span>
              <span className="community-story-name">{m.displayName.split("—")[0].trim()}</span>
              <span className="community-story-sign">{sign?.symbol} {sign?.nameAr}</span>
            </Link>
          );
        })}
      </div>

      {/* 2. OFFICIAL ABRAG REELS CAROUSEL (9:16 VERTICAL VIDEO SHOWCASE) */}
      {reelsPosts.length > 0 && (
        <section className="community-reels-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
            <div>
              <span className="eyebrow">
                <Film size={14} />
                ريلز أبراج الرسمية · EXCLUSIVE REELS
              </span>
              <h2 className="font-serif" style={{ fontSize: "1.45rem", marginTop: "0.15rem" }}>
                مقاطع ريلز حصرية من إدارة أبراج
              </h2>
            </div>
            {isAdmin && (
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => {
                  setMediaType("reel_youtube");
                  document.getElementById("community-composer")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <Video size={14} />
                <span>نشر ريلز جديد (إدارة)</span>
              </button>
            )}
          </div>

          <div className="community-reels-track">
            {reelsPosts.map((reel) => {
              const sign = getSignBySlug(reel.signSlug);
              return (
                <button
                  key={reel.id}
                  type="button"
                  className="community-reel-card"
                  onClick={() => setActiveReelModal(reel)}
                >
                  {reel.mediaType === "reel_video" && reel.videoUrl ? (
                    <ResolvedVideo
                      src={reel.videoUrl}
                      muted
                      loop
                      controls={false}
                      className="community-reel-bg"
                    />
                  ) : (
                    <ResolvedImage
                      src={reel.imageUrl || `https://img.youtube.com/vi/${reel.youtubeId}/hqdefault.jpg`}
                      alt={reel.titleAr}
                      className="community-reel-bg"
                    />
                  )}
                  <div className="community-reel-scrim" />
                  <div className="community-reel-top">
                    <span className="tag-pill tag-pill-gold" style={{ fontSize: "0.68rem", backdropFilter: "blur(8px)" }}>
                      <Crown size={11} /> ريلز رسمي
                    </span>
                    <span className="community-reel-play-badge">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                  <div className="community-reel-bottom">
                    <span style={{ fontSize: "0.7rem", color: "#ebd096", fontWeight: 700 }}>
                      {sign?.symbol} {sign?.fullNameAr}
                    </span>
                    <strong className="community-reel-title">{reel.titleAr}</strong>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.72rem", color: "#e8eef9", marginTop: "0.25rem" }}>
                      <span>♥ {reel.likesCount}</span>
                      <span>💬 {reel.comments.length}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. MAIN 2-COLUMN COMMUNITY LAYOUT (FEED + FRIENDS SIDEBAR) */}
      <div className="community-layout">
        {/* PRIMARY FEED COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", minWidth: 0 }}>
          {/* SMART POST COMPOSER */}
          <div id="community-composer" className="editorial-pane" style={{ padding: "1.25rem 1.35rem", gap: "0.95rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                {member ? (
                  <ResolvedImage
                    src={member.avatarUrl}
                    alt={member.displayName}
                    style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--gold)" }}
                  />
                ) : (
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: "var(--gold-soft)",
                      border: "1px solid var(--hairline-strong)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--gold)",
                    }}
                  >
                    <Sparkles size={18} />
                  </div>
                )}
                <div>
                  <strong style={{ fontSize: "0.95rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    {member ? member.displayName : "شارك مجتمع أبراج منشورك اليوم"}
                    {isAdmin && <VerifiedBadge size={16} />}
                  </strong>
                  <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                    {isAdmin
                      ? "صلاحية الإدارة المفعّلة: صور + منشورات + ريلز يوتيوب + رفع فيديو مباشر 🎬"
                      : "متاح للجميع: منشورات نصية + صور (الفيديوهات والريلز حصرية لحساب الإدارة)"}
                  </div>
                </div>
              </div>

              {!member && (
                <button type="button" className="btn-primary btn-sm" onClick={() => openAuthModal()}>
                  تسجيل الدخول للنشر
                </button>
              )}
            </div>

            {/* Composer Media Mode Selector */}
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`filter-chip${mediaType === "text" ? " active" : ""}`}
                onClick={() => setMediaType("text")}
              >
                <Sparkles size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                منشور نصي
              </button>

              <button
                type="button"
                className={`filter-chip${mediaType === "photo" ? " active" : ""}`}
                onClick={() => {
                  setMediaType("photo");
                  photoInputRef.current?.click();
                }}
              >
                <ImageIcon size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                رفع صورة
              </button>

              {isAdmin ? (
                <>
                  <button
                    type="button"
                    id="composer-reel-youtube-btn"
                    className={`filter-chip${mediaType === "reel_youtube" ? " active" : ""}`}
                    onClick={() => setMediaType("reel_youtube")}
                  >
                    <Clapperboard size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                    ريلز عبر رابط يوتيوب (إدارة)
                  </button>
                  <button
                    type="button"
                    id="composer-reel-upload-btn"
                    className={`filter-chip${mediaType === "reel_video" ? " active" : ""}`}
                    onClick={() => {
                      setMediaType("reel_video");
                      videoInputRef.current?.click();
                    }}
                  >
                    <Upload size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                    رفع فيديو ريلز من الجهاز (إدارة)
                  </button>
                </>
              ) : (
                <span
                  className="filter-chip"
                  style={{ opacity: 0.65, cursor: "not-allowed", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                  title="نشر الفيديوهات والريلز متاح حصرياً لحساب إدارة أبراج (ahmed.elgarhy10@gmail.com)"
                >
                  <Lock size={12} />
                  الفيديوهات والريلز (للإدارة فقط)
                </span>
              )}
            </div>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoSelect}
              style={{ display: "none" }}
            />
            {isAdmin && (
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoSelect}
                style={{ display: "none" }}
              />
            )}

            <form onSubmit={handlePublish} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 165px", gap: "0.6rem" }} className="composer-title-row">
                <input
                  type="text"
                  className="arch-input"
                  placeholder="عنوان المنشور (يظهر في نتائج بحث جوجل SEO)..."
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                />
                <select
                  className="arch-select"
                  value={postSign}
                  onChange={(e) => setPostSign(e.target.value)}
                  aria-label="وسم البرج"
                >
                  {ZODIAC_SIGNS.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.symbol} {s.fullNameAr}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                className="arch-input"
                placeholder="اكتب خاطرة، سؤال عن توافق الأبراج، أو تجربة تشاركها مع أصدقائك في أبراج..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                style={{ resize: "vertical" }}
              />

              {/* Photo Preview */}
              {mediaType === "photo" && imagePreview && (
                <div style={{ position: "relative", borderRadius: "14px", overflow: "hidden", border: "1px solid var(--hairline-strong)", maxHeight: "320px" }}>
                  <img src={imagePreview} alt="معاينة الصورة" style={{ width: "100%", maxHeight: "320px", objectFit: "cover" }} />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                      setMediaType("text");
                    }}
                    style={{ position: "absolute", top: "10px", insetInlineEnd: "10px", background: "rgba(0,0,0,0.72)", color: "#fff" }}
                    aria-label="إزالة الصورة"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {/* Admin YouTube URL Reel Input + Live 9:16 Preview */}
              {isAdmin && mediaType === "reel_youtube" && (
                <div style={{ padding: "0.9rem", borderRadius: "14px", background: "var(--bg-canvas)", border: "1px solid var(--gold)" }}>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", fontWeight: 700, marginBottom: "0.4rem" }}>
                    رابط فيديو YouTube أو YouTube Shorts (يظهر للمستخدمين كريلز عمودي 9:16)
                  </label>
                  <input
                    type="url"
                    className="arch-input"
                    placeholder="https://www.youtube.com/watch?v=... أو https://youtube.com/shorts/..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    dir="ltr"
                  />
                  {parsedYoutubePreview && (
                    <div className="reel-player-frame" style={{ marginTop: "0.85rem", maxWidth: "240px" }}>
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${parsedYoutubePreview}?rel=0&modestbranding=1`}
                        title="معاينة ريلز يوتيوب"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Admin Direct Device Video Upload Preview */}
              {isAdmin && mediaType === "reel_video" && (
                <div style={{ padding: "0.9rem", borderRadius: "14px", background: "var(--bg-canvas)", border: "1px solid var(--gold)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--gold)", fontWeight: 700 }}>
                      {videoFile ? `الفيديو المختار: ${videoFile.name}` : "اختر ملف فيديو (MP4 / WebM) من جهازك"}
                    </span>
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => videoInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>اختيار فيديو من الجهاز</span>
                    </button>
                  </div>
                  {videoPreview && (
                    <div className="reel-player-frame" style={{ marginTop: "0.85rem", maxWidth: "240px" }}>
                      <video src={videoPreview} controls playsInline muted />
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                  كل منشور عام يحصل على رابط مستقل ومُهيّأ للأرشفة في محرك بحث Google.
                </span>
                <button type="submit" id="community-publish-btn" className="btn-primary btn-sm" disabled={composerBusy}>
                  <Send size={14} />
                  <span>{composerBusy ? "جارٍ النشر..." : "نشر الآن"}</span>
                </button>
              </div>

              {composerMsg && (
                <p
                  style={{
                    fontSize: "0.82rem",
                    padding: "0.6rem 0.9rem",
                    borderRadius: "10px",
                    background: composerMsg.type === "ok" ? "var(--gold-soft)" : "rgba(194, 109, 90, 0.14)",
                    border: `1px solid ${composerMsg.type === "ok" ? "var(--gold)" : "var(--terracotta)"}`,
                    color: "var(--ink-primary)",
                  }}
                >
                  {composerMsg.text}
                </p>
              )}
            </form>
          </div>

          {/* FEED FILTER BAR */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {[
                { id: "all", label: `الكل (${posts.length})` },
                { id: "reels", label: `الريلز (${reelsPosts.length})` },
                { id: "photos", label: "الصور" },
                { id: "text", label: "المنشورات" },
                ...(member ? [{ id: "friends", label: "الأصدقاء فقط" }] : []),
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`filter-chip${feedFilter === tab.id ? " active" : ""}`}
                  onClick={() => setFeedFilter(tab.id as typeof feedFilter)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              className="arch-select"
              value={signFilter}
              onChange={(e) => setSignFilter(e.target.value)}
              style={{ width: "auto", minWidth: "150px", paddingBlock: "0.45rem" }}
              aria-label="تصفية حسب البرج"
            >
              <option value="all">جميع الأبراج (12)</option>
              {ZODIAC_SIGNS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.symbol} {s.fullNameAr}
                </option>
              ))}
            </select>
          </div>

          {/* POSTS STREAM */}
          {filteredPosts.length === 0 ? (
            <div className="editorial-pane" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
              <p style={{ color: "var(--ink-secondary)" }}>لا توجد منشورات مطابقة لهذا الفلتر حالياً — كن أول من ينشر!</p>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const sign = getSignBySlug(post.signSlug);
              const isLiked = member ? post.likedBy.includes(member.username) : false;
              const isSaved = savedIds.includes(post.id);
              const friendStatus = getFriendshipStatus(member?.username, post.authorUsername);
              const canDelete = Boolean(
                member && (isAdmin || member.username.toLowerCase() === post.authorUsername.toLowerCase())
              );

              return (
                <article key={post.id} className="community-post-card">
                  {/* Post Author Header */}
                  <div className="community-post-header">
                    <Link href={getCommunityMemberHref(post.authorUsername)} className="community-post-author">
                      <ResolvedImage
                        src={post.authorAvatar}
                        alt={post.authorName}
                        className="community-post-avatar"
                      />
                      <div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "0.94rem", color: "var(--ink-primary)" }}>{post.authorName}</strong>
                          {post.authorIsAdmin && <VerifiedBadge size={16} />}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                          <span dir="ltr">@{post.authorUsername}</span>
                          <span>·</span>
                          <span>{sign?.symbol} {sign?.fullNameAr}</span>
                          <span>·</span>
                          <span>{formatRelativeArabic(post.createdAt)}</span>
                        </div>
                      </div>
                    </Link>

                    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                      {friendStatus !== "self" && (
                        <button
                          type="button"
                          className={`filter-chip${friendStatus === "friends" ? " active" : ""}`}
                          onClick={() => handleFriendAction(post.authorUsername)}
                          style={{ fontSize: "0.74rem", padding: "0.32rem 0.65rem" }}
                        >
                          {friendStatus === "friends" ? (
                            <>
                              <UserCheck size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                              أصدقاء
                            </>
                          ) : friendStatus === "outgoing_pending" ? (
                            "تم إرسال الطلب"
                          ) : friendStatus === "incoming_pending" ? (
                            "قبول الصداقة"
                          ) : (
                            <>
                              <UserPlus size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                              إضافة صديق
                            </>
                          )}
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: "32px", height: "32px" }}
                          onClick={() => member && void deleteCommunityPost(post.id, member)}
                          title="حذف المنشور"
                          aria-label="حذف المنشور"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Post Title & Copy */}
                  <div style={{ paddingInline: "1.2rem" }}>
                    <Link href={getCommunityPostHref(post.slug)} style={{ display: "block" }}>
                      <h3 className="font-serif" style={{ fontSize: "1.18rem", lineHeight: 1.4, color: "var(--ink-primary)", marginBottom: "0.35rem" }}>
                        {post.titleAr}
                      </h3>
                    </Link>
                    <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)", lineHeight: 1.82, whiteSpace: "pre-line" }}>
                      {post.caption}
                    </p>
                  </div>

                  {/* Media Body: Photo OR Admin Vertical 9:16 Reel */}
                  {post.mediaType === "photo" && post.imageUrl && (
                    <div className="community-post-photo-wrap">
                      <ResolvedImage src={post.imageUrl} alt={post.titleAr} className="community-post-photo" />
                    </div>
                  )}

                  {post.mediaType === "reel_youtube" && post.youtubeId && (
                    <div className="community-reel-inline-stage">
                      <div className="reel-player-frame">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${post.youtubeId}?rel=0&modestbranding=1`}
                          title={post.titleAr}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}

                  {post.mediaType === "reel_video" && post.videoUrl && (
                    <div className="community-reel-inline-stage">
                      <div className="reel-player-frame">
                        <ResolvedVideo src={post.videoUrl} controls loop />
                      </div>
                    </div>
                  )}

                  {/* Tags & SEO Link */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", paddingInline: "1.2rem" }}>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      {post.tags.map((t) => (
                        <span key={t} style={{ fontSize: "0.74rem", color: "var(--gold)" }}>
                          #{t}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={getCommunityPostHref(post.slug)}
                      style={{ fontSize: "0.74rem", color: "var(--ink-muted)", textDecoration: "underline" }}
                    >
                      صفحة المنشور المؤرشفة ←
                    </Link>
                  </div>

                  {/* Action Footer */}
                  <div className="community-post-actions">
                    <button
                      type="button"
                      className={`community-action-btn${isLiked ? " is-liked" : ""}`}
                      onClick={() => void handleLike(post.id)}
                    >
                      <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
                      <span>{post.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      className="community-action-btn"
                      onClick={() => setOpenCommentsId((prev) => (prev === post.id ? null : post.id))}
                    >
                      <MessageCircle size={16} />
                      <span>{post.comments.length} تعليق</span>
                    </button>

                    <button
                      type="button"
                      className="community-action-btn"
                      onClick={() => void handleSharePost(post)}
                    >
                      {copiedSlug === post.slug ? <Check size={16} /> : <Share2 size={16} />}
                      <span>{copiedSlug === post.slug ? "تم نسخ الرابط" : "مشاركة"}</span>
                    </button>

                    <button
                      type="button"
                      className={`community-action-btn${isSaved ? " is-saved" : ""}`}
                      onClick={() => toggleSavePostId(post.id)}
                      style={{ marginInlineStart: "auto" }}
                      aria-label="حفظ المنشور"
                    >
                      <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  {/* Comments Drawer */}
                  {(openCommentsId === post.id || post.comments.length > 0) && (
                    <div className="community-comments-box">
                      {post.comments.slice(0, openCommentsId === post.id ? 50 : 2).map((c) => (
                        <div key={c.id} className="community-comment-row">
                          <Link href={getCommunityMemberHref(c.authorUsername)}>
                            <ResolvedImage src={c.authorAvatar} alt={c.authorName} className="community-comment-avatar" />
                          </Link>
                          <div className="community-comment-bubble">
                            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                              <Link href={getCommunityMemberHref(c.authorUsername)} style={{ fontWeight: 700, fontSize: "0.8rem", color: "var(--ink-primary)" }}>
                                {c.authorName}
                              </Link>
                              {c.authorIsAdmin && <VerifiedBadge size={14} />}
                              <span style={{ fontSize: "0.68rem", color: "var(--ink-muted)" }}>
                                {formatRelativeArabic(c.createdAt)}
                              </span>
                            </div>
                            <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", marginTop: "0.15rem", lineHeight: 1.6 }}>
                              {c.text}
                            </p>
                          </div>
                        </div>
                      ))}

                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
                        <input
                          type="text"
                          className="arch-input"
                          placeholder="أضف تعليقك..."
                          value={commentDrafts[post.id] || ""}
                          onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void handleAddComment(post.id);
                            }
                          }}
                          style={{ paddingBlock: "0.48rem", fontSize: "0.84rem" }}
                        />
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          onClick={() => void handleAddComment(post.id)}
                        >
                          إرسال
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* SIDEBAR: FRIEND REQUESTS + SUGGESTED FRIENDS + COMMUNITY RULES */}
        <aside className="community-sidebar">
          {/* Incoming Friend Requests */}
          {member && incomingRequests.length > 0 && (
            <div className="editorial-pane" style={{ padding: "1.15rem" }}>
              <span className="eyebrow">
                <Users size={13} />
                طلبات الصداقة الواردة ({incomingRequests.length})
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.35rem" }}>
                {incomingRequests.map((req) => {
                  const sender = members.find((m) => m.username.toLowerCase() === req.fromUsername.toLowerCase());
                  if (!sender) return null;
                  const sign = getSignBySlug(sender.signSlug);
                  return (
                    <div
                      key={req.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.55rem",
                        padding: "0.75rem",
                        borderRadius: "12px",
                        background: "var(--bg-canvas)",
                        border: "1px solid var(--hairline)",
                      }}
                    >
                      <Link href={getCommunityMemberHref(sender.username)} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <ResolvedImage src={sender.avatarUrl} alt={sender.displayName} className="community-comment-avatar" style={{ width: "40px", height: "40px" }} />
                        <div>
                          <strong style={{ fontSize: "0.86rem", display: "block" }}>{sender.displayName}</strong>
                          <span style={{ fontSize: "0.72rem", color: "var(--gold)" }}>{sign?.symbol} {sign?.fullNameAr}</span>
                        </div>
                      </Link>
                      <div style={{ display: "flex", gap: "0.45rem" }}>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          style={{ flex: 1, justifyContent: "center" }}
                          onClick={() => acceptFriendRequest(sender.username, member.username)}
                        >
                          قبول
                        </button>
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          style={{ flex: 1, justifyContent: "center" }}
                          onClick={() => declineOrCancelFriendRequest(sender.username, member.username)}
                        >
                          تجاهل
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggested Friends with Zodiac Compatibility */}
          <div className="editorial-pane" style={{ padding: "1.15rem" }}>
            <span className="eyebrow">
              <UserPlus size={13} />
              أعضاء مقترحون لإضافتهم كأصدقاء
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem", marginTop: "0.35rem" }}>
              {suggestedMembers.slice(0, 6).map((m) => {
                const sign = getSignBySlug(m.signSlug);
                const status = getFriendshipStatus(member?.username, m.username);
                const compat = getCompatibilityReport(member?.signSlug || "leo", m.signSlug);
                return (
                  <div
                    key={m.username}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.6rem",
                      padding: "0.65rem 0.75rem",
                      borderRadius: "12px",
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--hairline)",
                    }}
                  >
                    <Link href={getCommunityMemberHref(m.username)} style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                      <ResolvedImage src={m.avatarUrl} alt={m.displayName} className="community-comment-avatar" style={{ width: "38px", height: "38px" }} />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: "0.84rem", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {m.displayName.split("—")[0].trim()}
                        </strong>
                        <span style={{ fontSize: "0.7rem", color: "var(--ink-muted)" }}>
                          {sign?.symbol} {sign?.nameAr} · توافق <strong style={{ color: "var(--gold)" }}>{compat?.overallScore ?? 85}%</strong>
                        </span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      style={{ padding: "0.32rem 0.6rem", fontSize: "0.72rem", flexShrink: 0 }}
                      onClick={() => handleFriendAction(m.username)}
                    >
                      {status === "outgoing_pending" ? "مُرسَل" : status === "incoming_pending" ? "قبول" : "إضافة"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Link to User's Instagram Profile */}
          <div className="editorial-pane" style={{ padding: "1.15rem" }}>
            <span className="eyebrow">
              <Sparkles size={13} />
              بروفايلك على نمط إنستغرام
            </span>
            <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", lineHeight: 1.7 }}>
              خصّص صورتك الشخصية، اعرض منشوراتك في شبكة مربعة فاخرة، وأدِر قائمة أصدقائك وطلبات الصداقة.
            </p>
            <Link href="/profile" className="btn-primary btn-sm" style={{ justifyContent: "center" }}>
              افتح ملفي الشخصي الآن ←
            </Link>
          </div>
        </aside>
      </div>

      {/* REELS FULLSCREEN CINEMA MODAL */}
      {activeReelModal && (
        <div className="modal-backdrop" onClick={() => setActiveReelModal(null)}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "430px", padding: "1.1rem", background: "#090a0d", borderColor: "var(--gold)" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <Link href={getCommunityMemberHref(activeReelModal.authorUsername)} style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                <ResolvedImage src={activeReelModal.authorAvatar} alt={activeReelModal.authorName} className="community-comment-avatar" />
                <div>
                  <strong style={{ fontSize: "0.86rem", color: "#fff", display: "block" }}>{activeReelModal.authorName}</strong>
                  <span style={{ fontSize: "0.7rem", color: "#ebd096" }}>ريلز أبراج الرسمي</span>
                </div>
              </Link>
              <button type="button" className="icon-btn" onClick={() => setActiveReelModal(null)} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>

            <div className="reel-player-frame" style={{ maxWidth: "380px" }}>
              {activeReelModal.mediaType === "reel_video" && activeReelModal.videoUrl ? (
                <ResolvedVideo src={activeReelModal.videoUrl} autoPlay controls loop />
              ) : (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeReelModal.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={activeReelModal.titleAr}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>

            <h3 className="font-serif" style={{ fontSize: "1.05rem", color: "#fff", marginTop: "0.85rem" }}>
              {activeReelModal.titleAr}
            </h3>
            <p style={{ fontSize: "0.82rem", color: "#c4c9d4", marginTop: "0.3rem", lineHeight: 1.65 }}>
              {activeReelModal.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
