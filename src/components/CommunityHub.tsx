"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Clapperboard,
  Film,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Play,
  Send,
  Share2,
  Trash2,
  Upload,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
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
  syncFromFirestore,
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

  // Calm Threads / Facebook Feed filters
  const [feedFilter, setFeedFilter] = useState<"all" | "friends" | "photos" | "reels">("all");
  const [signFilter, setSignFilter] = useState<string>("all");

  // Calm Facebook / Threads Composer state
  const [mediaType, setMediaType] = useState<CommunityMediaType>("text");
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
    void syncFromFirestore();
    window.addEventListener("abrag:community-updated", refreshAll);
    return () => window.removeEventListener("abrag:community-updated", refreshAll);
  }, []);

  useEffect(() => {
    if (member?.signSlug) setPostSign(member.signSlug);
  }, [member?.signSlug]);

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

  const hasSidebar = incomingRequests.length > 0 || suggestedMembers.length > 0;
  const parsedYoutubePreview = useMemo(() => parseYouTubeVideoId(youtubeUrl), [youtubeUrl]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setComposerMsg({
        type: "err",
        text: "يُسمح برفع الصور فقط (JPG / PNG / WebP).",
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
        text: "رفع الفيديوهات والريلز متاح حصرياً لحساب الإدارة.",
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
      openAuthModal("سجّل دخولك أولاً لنشر مشاركتك.");
      return;
    }
    if (!caption.trim() && mediaType === "text") {
      setComposerMsg({ type: "err", text: "اكتب نص المنشور أولاً." });
      return;
    }
    setComposerBusy(true);
    setComposerMsg(null);
    try {
      const signObj = getSignBySlug(postSign);
      const firstLine = caption.trim().split("\n")[0].slice(0, 82);
      await createCommunityPost({
        author: member,
        titleAr: firstLine || (mediaType === "photo" ? "صورة جديدة" : "منشور جديد"),
        caption: caption.trim() || "مشاركة جديدة",
        mediaType,
        signSlug: postSign,
        tags: [signObj ? `برج_${signObj.nameAr}` : "أبراج"],
        imageFile,
        youtubeUrl,
        videoFile,
      });

      setCaption("");
      setImageFile(null);
      setImagePreview(null);
      setYoutubeUrl("");
      setVideoFile(null);
      setVideoPreview(null);
      setMediaType("text");
      setComposerMsg({ type: "ok", text: "تم النشر بنجاح." });
      setTimeout(() => setComposerMsg(null), 3200);
    } catch (err) {
      setComposerMsg({
        type: "err",
        text: err instanceof Error ? err.message : "تعذر النشر حالياً.",
      });
    } finally {
      setComposerBusy(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك للإعجاب بالمنشورات.");
      return;
    }
    await toggleLikePost(postId, member.username);
  };

  const handleAddComment = async (postId: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك لإضافة تعليق.");
      return;
    }
    const text = commentDrafts[postId] || "";
    if (!text.trim()) return;
    await addCommentToPost(postId, member, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleSharePost = async (post: CommunityPost) => {
    const shareUrl = `https://${BRAND_DOMAIN}${getCommunityPostHref(post.slug)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(post.slug);
      setTimeout(() => setCopiedSlug(null), 2200);
    } catch {
      // ignore
    }
  };

  const handleFriendAction = (targetUsername: string) => {
    if (!member) {
      openAuthModal("سجّل دخولك لإضافة الأصدقاء.");
      return;
    }
    const st = getFriendshipStatus(member.username, targetUsername);
    if (st === "none") sendFriendRequest(member.username, targetUsername);
    else if (st === "incoming_pending") acceptFriendRequest(targetUsername, member.username);
    else if (st === "outgoing_pending") declineOrCancelFriendRequest(member.username, targetUsername);
  };

  return (
    <div className={`threads-feed-shell${hasSidebar ? " has-sidebar" : ""}`}>
      {/* MAIN CALM FACEBOOK / THREADS FEED COLUMN */}
      <div className="threads-main-column">
        {/* Clean Minimal Threads Top Tabs */}
        <div className="threads-top-bar">
          <div className="threads-top-tabs" role="tablist">
            {[
              { id: "all", label: "الرئيسية" },
              ...(member ? [{ id: "friends", label: "الأصدقاء" }] : []),
              { id: "photos", label: "الصور" },
              ...(reelsPosts.length > 0 || isAdmin ? [{ id: "reels", label: "ريلز" }] : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={feedFilter === tab.id}
                className={`threads-tab-btn${feedFilter === tab.id ? " active" : ""}`}
                onClick={() => setFeedFilter(tab.id as typeof feedFilter)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            className="threads-sign-filter"
            value={signFilter}
            onChange={(e) => setSignFilter(e.target.value)}
            aria-label="تصفية حسب البرج"
          >
            <option value="all">كل الأبراج</option>
            {ZODIAC_SIGNS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.symbol} {s.nameAr}
              </option>
            ))}
          </select>
        </div>

        {/* Active Real Members Strip (Only shown once multiple real members join) */}
        {members.length > 1 && (
          <div className="community-stories-bar" aria-label="الأعضاء النشطون">
            {members.map((m) => {
              const sign = getSignBySlug(m.signSlug);
              return (
                <Link
                  key={m.username}
                  href={getCommunityMemberHref(m.username)}
                  className="community-story-item"
                  title={m.displayName}
                >
                  <span className={`community-story-ring${m.isAdmin ? " is-admin" : ""}`}>
                    <ResolvedImage src={m.avatarUrl} alt={m.displayName} className="community-story-avatar" />
                    {(m.verified || m.isAdmin) && (
                      <span className="community-story-verified-dot">
                        <VerifiedBadge size={15} />
                      </span>
                    )}
                  </span>
                  <span className="community-story-name">{m.displayName}</span>
                  <span className="community-story-sign">{sign?.symbol} {sign?.nameAr}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* CALM FACEBOOK / THREADS INLINE COMPOSER */}
        <form id="community-composer" onSubmit={handlePublish} className="threads-composer-card">
          <div className="threads-composer-top">
            {member ? (
              <Link href="/profile" className="threads-composer-avatar-link" aria-label="ملفي الشخصي">
                <ResolvedImage
                  src={member.avatarUrl}
                  alt={member.displayName}
                  className="threads-composer-avatar"
                />
              </Link>
            ) : (
              <div className="threads-composer-avatar threads-avatar-placeholder">
                <User size={18} />
              </div>
            )}

            <div className="threads-composer-input-col">
              {member && (
                <div className="threads-composer-author-row">
                  <strong>{member.displayName}</strong>
                  {(member.verified || isAdmin) && <VerifiedBadge size={15} />}
                </div>
              )}
              <textarea
                rows={2}
                className="threads-composer-textarea"
                placeholder={member ? "بم تفكر الآن؟ شارك خاطرة أو صورة..." : "سجّل دخولك لمشاركة أول منشور..."}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                onFocus={() => {
                  if (!member) openAuthModal("سجّل دخولك للكتابة والمشاركة.");
                }}
              />
            </div>
          </div>

          {/* Hidden File Inputs */}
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

          {/* Photo Preview */}
          {mediaType === "photo" && imagePreview && (
            <div className="threads-media-preview">
              <img src={imagePreview} alt="معاينة الصورة" />
              <button
                type="button"
                className="threads-media-remove"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                  setMediaType("text");
                }}
                aria-label="إزالة الصورة"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Admin-Only YouTube Reel Input */}
          {isAdmin && mediaType === "reel_youtube" && (
            <div className="threads-admin-media-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.45rem" }}>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 700 }}>رابط YouTube / Shorts</span>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: "26px", height: "26px" }}
                  onClick={() => {
                    setYoutubeUrl("");
                    setMediaType("text");
                  }}
                  aria-label="إلغاء"
                >
                  <X size={13} />
                </button>
              </div>
              <input
                type="url"
                className="arch-input"
                placeholder="https://youtube.com/shorts/..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                dir="ltr"
              />
              {parsedYoutubePreview && (
                <div className="reel-player-frame" style={{ marginTop: "0.75rem", maxWidth: "220px" }}>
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

          {/* Admin-Only Direct Video Preview */}
          {isAdmin && mediaType === "reel_video" && (
            <div className="threads-admin-media-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 700 }}>
                  {videoFile ? videoFile.name : "اختر ملف فيديو (MP4 / WebM)"}
                </span>
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  <button type="button" className="btn-outline btn-sm" onClick={() => videoInputRef.current?.click()}>
                    اختيار فيديو
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: "30px", height: "30px" }}
                    onClick={() => {
                      setVideoFile(null);
                      setVideoPreview(null);
                      setMediaType("text");
                    }}
                    aria-label="إلغاء"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
              {videoPreview && (
                <div className="reel-player-frame" style={{ marginTop: "0.75rem", maxWidth: "220px" }}>
                  <video src={videoPreview} controls playsInline muted />
                </div>
              )}
            </div>
          )}

          {/* Quiet Facebook / Threads Toolbar */}
          <div className="threads-composer-toolbar">
            <div className="threads-toolbar-left">
              <button
                type="button"
                className={`threads-tool-btn${mediaType === "photo" ? " active" : ""}`}
                onClick={() => {
                  if (!member) {
                    openAuthModal("سجّل دخولك لرفع الصور.");
                    return;
                  }
                  photoInputRef.current?.click();
                }}
              >
                <ImageIcon size={16} />
                <span>صورة</span>
              </button>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    id="composer-reel-youtube-btn"
                    className={`threads-tool-btn${mediaType === "reel_youtube" ? " active" : ""}`}
                    onClick={() => setMediaType(mediaType === "reel_youtube" ? "text" : "reel_youtube")}
                  >
                    <Clapperboard size={16} />
                    <span>يوتيوب ريلز</span>
                  </button>
                  <button
                    type="button"
                    id="composer-reel-upload-btn"
                    className={`threads-tool-btn${mediaType === "reel_video" ? " active" : ""}`}
                    onClick={() => {
                      setMediaType("reel_video");
                      videoInputRef.current?.click();
                    }}
                  >
                    <Upload size={15} />
                    <span>فيديو</span>
                  </button>
                </>
              )}

              <select
                className="threads-sign-mini"
                value={postSign}
                onChange={(e) => setPostSign(e.target.value)}
                aria-label="وسم البرج"
              >
                {ZODIAC_SIGNS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.symbol} {s.nameAr}
                  </option>
                ))}
              </select>
            </div>

            {member ? (
              <button
                type="submit"
                id="community-publish-btn"
                className="threads-publish-btn"
                disabled={composerBusy || (!caption.trim() && mediaType === "text")}
              >
                <Send size={14} />
                <span>{composerBusy ? "جارٍ النشر..." : "نشر"}</span>
              </button>
            ) : (
              <Link href="/login" className="threads-publish-btn">
                <span>تسجيل الدخول</span>
              </Link>
            )}
          </div>

          {composerMsg && (
            <div className={`threads-composer-notice ${composerMsg.type === "err" ? "is-err" : "is-ok"}`}>
              {composerMsg.text}
            </div>
          )}
        </form>

        {/* QUIET REELS STRIP (Only appears when real Reels have been posted) */}
        {reelsPosts.length > 0 && feedFilter !== "photos" && (
          <section className="threads-reels-strip">
            <div className="threads-reels-header">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.86rem", fontWeight: 700, color: "var(--ink-primary)" }}>
                <Film size={15} style={{ color: "var(--gold)" }} />
                ريلز
              </span>
            </div>
            <div className="community-reels-track">
              {reelsPosts.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  className="community-reel-card"
                  onClick={() => setActiveReelModal(reel)}
                >
                  {reel.mediaType === "reel_video" && reel.videoUrl ? (
                    <ResolvedVideo src={reel.videoUrl} muted loop controls={false} className="community-reel-bg" />
                  ) : (
                    <ResolvedImage
                      src={reel.imageUrl || `https://img.youtube.com/vi/${reel.youtubeId}/hqdefault.jpg`}
                      alt={reel.titleAr}
                      className="community-reel-bg"
                    />
                  )}
                  <div className="community-reel-scrim" />
                  <div className="community-reel-top">
                    <span className="community-reel-play-badge">
                      <Play size={15} fill="currentColor" />
                    </span>
                  </div>
                  <div className="community-reel-bottom">
                    <strong className="community-reel-title">{reel.titleAr}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* CALM POSTS STREAM */}
        {filteredPosts.length === 0 ? (
          <div className="threads-empty-state">
            <p className="threads-empty-title">لا توجد منشورات بعد</p>
            <p className="threads-empty-copy">
              {member
                ? "شارك أول منشور أو صورة في الخانة بالأعلى لتظهر هنا في الصفحة الرئيسية."
                : "سجّل دخولك لمشاركة أول منشور أو متابعة الأصدقاء."}
            </p>
          </div>
        ) : (
          <div className="threads-stream">
            {filteredPosts.map((post) => {
              const sign = getSignBySlug(post.signSlug);
              const isLiked = member ? post.likedBy.includes(member.username) : false;
              const isSaved = savedIds.includes(post.id);
              const friendStatus = getFriendshipStatus(member?.username, post.authorUsername);
              const canDelete = Boolean(
                member && (isAdmin || member.username.toLowerCase() === post.authorUsername.toLowerCase())
              );
              const showSeparateTitle =
                post.titleAr &&
                post.titleAr.trim() !== post.caption.trim() &&
                !post.caption.trim().startsWith(post.titleAr.trim());

              return (
                <article key={post.id} className="threads-post-card">
                  {/* Author Header */}
                  <div className="threads-post-header">
                    <Link href={getCommunityMemberHref(post.authorUsername)} className="community-post-author">
                      <ResolvedImage
                        src={post.authorAvatar}
                        alt={post.authorName}
                        className="threads-post-avatar"
                      />
                      <div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.32rem" }}>
                          <strong style={{ fontSize: "0.93rem", color: "var(--ink-primary)" }}>
                            {post.authorName}
                          </strong>
                          {post.authorIsAdmin && <VerifiedBadge size={15} />}
                        </div>
                        <div className="threads-post-meta">
                          <span>{formatRelativeArabic(post.createdAt)}</span>
                          {sign && (
                            <>
                              <span>·</span>
                              <span>{sign.symbol} {sign.nameAr}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>

                    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                      {friendStatus !== "self" && (
                        <button
                          type="button"
                          className={`threads-follow-btn${friendStatus === "friends" ? " is-friend" : ""}`}
                          onClick={() => handleFriendAction(post.authorUsername)}
                        >
                          {friendStatus === "friends" ? (
                            <>
                              <UserCheck size={13} />
                              <span>أصدقاء</span>
                            </>
                          ) : friendStatus === "outgoing_pending" ? (
                            <span>تم الإرسال</span>
                          ) : friendStatus === "incoming_pending" ? (
                            <span>قبول</span>
                          ) : (
                            <>
                              <UserPlus size={13} />
                              <span>إضافة</span>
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

                  {/* Post Text */}
                  <div className="threads-post-body">
                    {showSeparateTitle && (
                      <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--ink-primary)", marginBottom: "0.3rem" }}>
                        {post.titleAr}
                      </h3>
                    )}
                    <p className="threads-post-caption">{post.caption}</p>
                  </div>

                  {/* Media Body */}
                  {post.mediaType === "photo" && post.imageUrl && (
                    <div className="threads-post-media">
                      <ResolvedImage src={post.imageUrl} alt={post.titleAr} className="threads-post-photo" />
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

                  {/* Quiet Action Row */}
                  <div className="threads-post-actions">
                    <button
                      type="button"
                      className={`community-action-btn${isLiked ? " is-liked" : ""}`}
                      onClick={() => void handleLike(post.id)}
                    >
                      <Heart size={17} fill={isLiked ? "currentColor" : "none"} />
                      {post.likesCount > 0 && <span>{post.likesCount}</span>}
                    </button>

                    <button
                      type="button"
                      className="community-action-btn"
                      onClick={() => setOpenCommentsId((prev) => (prev === post.id ? null : post.id))}
                    >
                      <MessageCircle size={17} />
                      {post.comments.length > 0 && <span>{post.comments.length}</span>}
                    </button>

                    <button
                      type="button"
                      className="community-action-btn"
                      onClick={() => void handleSharePost(post)}
                    >
                      {copiedSlug === post.slug ? <Check size={16} /> : <Share2 size={16} />}
                      {copiedSlug === post.slug && <span>تم النسخ</span>}
                    </button>

                    <button
                      type="button"
                      className={`community-action-btn${isSaved ? " is-saved" : ""}`}
                      onClick={() => toggleSavePostId(post.id)}
                      style={{ marginInlineStart: "auto" }}
                      aria-label="حفظ"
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
                              <Link
                                href={getCommunityMemberHref(c.authorUsername)}
                                style={{ fontWeight: 700, fontSize: "0.8rem", color: "var(--ink-primary)" }}
                              >
                                {c.authorName}
                              </Link>
                              {c.authorIsAdmin && <VerifiedBadge size={13} />}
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

                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem" }}>
                        <input
                          type="text"
                          className="arch-input"
                          placeholder="أضف تعليقاً..."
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
            })}
          </div>
        )}
      </div>

      {/* QUIET SIDEBAR — ONLY SHOWN WHEN REAL FRIEND REQUESTS OR OTHER REAL MEMBERS EXIST */}
      {hasSidebar && (
        <aside className="community-sidebar">
          {member && incomingRequests.length > 0 && (
            <div className="threads-side-card">
              <div className="threads-side-title">
                <Users size={15} />
                <span>طلبات الصداقة ({incomingRequests.length})</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
                {incomingRequests.map((req) => {
                  const sender = members.find((m) => m.username.toLowerCase() === req.fromUsername.toLowerCase());
                  if (!sender) return null;
                  const sign = getSignBySlug(sender.signSlug);
                  return (
                    <div key={req.id} className="threads-side-person">
                      <Link href={getCommunityMemberHref(sender.username)} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <ResolvedImage src={sender.avatarUrl} alt={sender.displayName} className="community-comment-avatar" style={{ width: "38px", height: "38px" }} />
                        <div>
                          <strong style={{ fontSize: "0.85rem", display: "block" }}>{sender.displayName}</strong>
                          <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{sign?.symbol} {sign?.nameAr}</span>
                        </div>
                      </Link>
                      <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.45rem" }}>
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

          {suggestedMembers.length > 0 && (
            <div className="threads-side-card">
              <div className="threads-side-title">
                <UserPlus size={15} />
                <span>أشخاص قد تعرفهم</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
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
                      }}
                    >
                      <Link href={getCommunityMemberHref(m.username)} style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                        <ResolvedImage src={m.avatarUrl} alt={m.displayName} className="community-comment-avatar" style={{ width: "36px", height: "36px" }} />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ fontSize: "0.84rem", display: "inline-flex", alignItems: "center", gap: "0.25rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            <span>{m.displayName}</span>
                            {(m.verified || m.isAdmin) && <VerifiedBadge size={13} />}
                          </strong>
                          <span style={{ display: "block", fontSize: "0.71rem", color: "var(--ink-muted)" }}>
                            {sign?.symbol} {sign?.nameAr} · {compat?.overallScore ?? 85}%
                          </span>
                        </div>
                      </Link>
                      <button
                        type="button"
                        className="threads-follow-btn"
                        onClick={() => handleFriendAction(m.username)}
                      >
                        {status === "outgoing_pending" ? "مُرسَل" : status === "incoming_pending" ? "قبول" : "إضافة"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* REELS FULLSCREEN MODAL */}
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
                <strong style={{ fontSize: "0.88rem", color: "#fff", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <span>{activeReelModal.authorName}</span>
                  {activeReelModal.authorIsAdmin && <VerifiedBadge size={14} />}
                </strong>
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

            {activeReelModal.caption && (
              <p style={{ fontSize: "0.84rem", color: "#d5dae4", marginTop: "0.75rem", lineHeight: 1.65 }}>
                {activeReelModal.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
