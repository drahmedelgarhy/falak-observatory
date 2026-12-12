"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Camera,
  CheckCircle2,
  ExternalLink,
  Film,
  Grid3x3,
  Heart,
  HeartHandshake,
  Link2,
  MessageCircle,
  Play,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  CommunityMember,
  CommunityPost,
  FriendRequestRecord,
  ProfileLink,
  getCommunityMemberHref,
  getCommunityPostHref,
} from "@/data/community-seed";
import {
  acceptFriendRequest,
  addCommentToPost,
  declineOrCancelFriendRequest,
  deleteCommunityPost,
  getFriendshipStatus,
  loadFriendRequests,
  loadMembers,
  loadPosts,
  loadSavedPostIds,
  removeFriend,
  sendFriendRequest,
  syncFromFirestore,
  toggleLikePost,
  uploadProfileAvatar,
} from "@/lib/community-store";
import { useAbragAuth } from "./AuthProvider";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { getCompatibilityReport } from "@/data/compatibility";
import { ResolvedImage, ResolvedVideo } from "./ResolvedMedia";
import { VerifiedBadge } from "./VerifiedBadge";
import {
  JournalEntry,
  SavedBookmark,
  addJournalEntry,
  deleteJournalEntry,
  loadBookmarks,
  loadJournalEntries,
  toggleBookmark,
} from "@/lib/user-store";

interface InstagramProfileViewProps {
  /** If omitted, renders the currently signed-in user's own editable Instagram profile (/profile) */
  targetUsername?: string;
}

export function InstagramProfileView({ targetUsername }: InstagramProfileViewProps) {
  const { user, member: currentMember, isAdmin, openAuthModal, updateProfile } = useAbragAuth();
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [requests, setRequests] = useState<FriendRequestRecord[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);

  const [activeTab, setActiveTab] = useState<"posts" | "reels" | "friends" | "saved">("posts");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [lightboxPost, setLightboxPost] = useState<CommunityPost | null>(null);
  const [commentText, setCommentText] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Edit profile form (Avatar, Display Name, Bio, Clickable Links, Sun/Rising Sign)
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLinks, setEditLinks] = useState<ProfileLink[]>([]);
  const [editSign, setEditSign] = useState("leo");
  const [editRising, setEditRising] = useState("libra");

  // Dream journal quick form (preserved in Saved & Journal tab)
  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const syncAll = () => {
    setMembers(loadMembers());
    setPosts(loadPosts());
    setRequests(loadFriendRequests());
    setSavedPostIds(loadSavedPostIds());
    setJournal(loadJournalEntries());
    setBookmarks(loadBookmarks());
  };

  useEffect(() => {
    syncAll();
    void syncFromFirestore();
    window.addEventListener("abrag:community-updated", syncAll);
    window.addEventListener("abrag:journal-updated", syncAll);
    window.addEventListener("abrag:bookmarks-updated", syncAll);
    return () => {
      window.removeEventListener("abrag:community-updated", syncAll);
      window.removeEventListener("abrag:journal-updated", syncAll);
      window.removeEventListener("abrag:bookmarks-updated", syncAll);
    };
  }, []);

  const profileMember: CommunityMember | null = useMemo(() => {
    if (targetUsername) {
      return members.find((m) => m.username.toLowerCase() === targetUsername.toLowerCase()) || null;
    }
    return currentMember;
  }, [currentMember, members, targetUsername]);

  const isOwnProfile = Boolean(
    currentMember &&
      profileMember &&
      currentMember.username.toLowerCase() === profileMember.username.toLowerCase()
  );

  const memberPosts = useMemo(() => {
    if (!profileMember) return [];
    return posts.filter(
      (p) => p.authorUsername.toLowerCase() === profileMember.username.toLowerCase()
    );
  }, [posts, profileMember]);

  const memberReels = useMemo(
    () => memberPosts.filter((p) => p.mediaType === "reel_youtube" || p.mediaType === "reel_video"),
    [memberPosts]
  );

  const savedPosts = useMemo(
    () => posts.filter((p) => savedPostIds.includes(p.id)),
    [posts, savedPostIds]
  );

  const totalLikes = useMemo(
    () => memberPosts.reduce((sum, p) => sum + p.likesCount, 0),
    [memberPosts]
  );

  const friendMembers = useMemo(() => {
    if (!profileMember) return [];
    const set = new Set(profileMember.friends.map((f) => f.toLowerCase()));
    return members.filter((m) => set.has(m.username.toLowerCase()));
  }, [members, profileMember]);

  const incomingRequests = useMemo(() => {
    if (!isOwnProfile || !profileMember) return [];
    return requests.filter(
      (r) => r.status === "pending" && r.toUsername.toLowerCase() === profileMember.username.toLowerCase()
    );
  }, [isOwnProfile, profileMember, requests]);

  const openEdit = () => {
    if (!profileMember) return;
    setEditName(profileMember.displayName);
    setEditBio(profileMember.bio || "");
    setEditLinks(profileMember.links && profileMember.links.length > 0 ? [...profileMember.links] : []);
    setEditSign(profileMember.signSlug);
    setEditRising(profileMember.risingSignSlug);
    setEditModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName: editName.trim() || profileMember?.displayName || "عضو أبراج",
      bio: editBio.trim().slice(0, 300),
      links: editLinks,
      signSlug: editSign,
      risingSignSlug: editRising,
    });
    setEditModalOpen(false);
    setToast("تم تحديث بيانات بروفايلك بنجاح.");
    setTimeout(() => setToast(null), 3000);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setAvatarBusy(true);
    try {
      const url = await uploadProfileAvatar(user.uid, file);
      await updateProfile({ avatarUrl: url });
      setToast("تم تحديث صورتك الشخصية بنجاح في بروفايلك ومنشوراتك.");
      setTimeout(() => setToast(null), 3200);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "تعذر تحديث الصورة الشخصية.");
      setTimeout(() => setToast(null), 3500);
    } finally {
      setAvatarBusy(false);
    }
  };

  // Keep lightbox post synced with latest likes/comments
  const syncedLightbox = useMemo(
    () => (lightboxPost ? posts.find((p) => p.id === lightboxPost.id) || lightboxPost : null),
    [lightboxPost, posts]
  );

  // If visiting /profile while signed out -> clean Instagram Welcome Gate
  if (!profileMember && !targetUsername) {
    return (
      <div className="editorial-pane" style={{ maxWidth: "640px", marginInline: "auto", textAlign: "center", padding: "3rem 1.8rem", alignItems: "center" }}>
        <span className="eyebrow">
          <User size={14} />
          بروفايلك الشخصي · ABRAG PROFILE
        </span>
        <h1 className="font-serif" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.45rem)", marginTop: "0.35rem" }}>
          أنشئ بروفايلك الشخصي في مجتمع أبراج
        </h1>
        <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", maxWidth: "46ch", lineHeight: 1.8 }}>
          سجّل دخولك بحساب Google أو البريد الإلكتروني لتغيير صورتك الشخصية، نشر صورك ومنشوراتك المؤرشفة، إضافة الأصدقاء، ومتابعة ريلز أبراج الحصرية.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.75rem" }}>
          <Link href="/login" className="btn-primary">
            تسجيل الدخول أو إنشاء حساب
          </Link>
          <Link href="/community" className="btn-outline">
            تصفح مجتمع أبراج ←
          </Link>
        </div>
      </div>
    );
  }

  if (!profileMember) {
    return (
      <div className="editorial-pane" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
        <h1 className="font-serif">لم يتم العثور على هذا البروفايل</h1>
        <Link href="/community" className="btn-primary btn-sm" style={{ marginInline: "auto", marginTop: "0.75rem" }}>
          العودة إلى مجتمع أبراج
        </Link>
      </div>
    );
  }

  const sun = getSignBySlug(profileMember.signSlug);
  const rising = getSignBySlug(profileMember.risingSignSlug);
  const friendStatus = getFriendshipStatus(currentMember?.username, profileMember.username);
  const compatPair = getCompatibilityReport(
    currentMember?.signSlug || "leo",
    profileMember.signSlug
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.65rem" }}>
      {toast && (
        <div
          style={{
            padding: "0.8rem 1.15rem",
            borderRadius: "12px",
            background: "var(--gold-soft)",
            border: "1px solid var(--gold)",
            fontSize: "0.86rem",
            color: "var(--ink-primary)",
          }}
        >
          {toast}
        </div>
      )}

      {/* INSTAGRAM-STYLE PROFILE HEADER CARD */}
      <section className="ig-profile-header">
        <div className="ig-avatar-col">
          <div className={`ig-avatar-ring${profileMember.isAdmin ? " is-admin" : ""}`}>
            <ResolvedImage
              src={profileMember.avatarUrl}
              alt={profileMember.displayName}
              className="ig-avatar-img"
            />
            {isOwnProfile && (
              <>
                <button
                  type="button"
                  id="change-avatar-btn"
                  className="ig-avatar-edit-badge"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarBusy}
                  title="تغيير الصورة الشخصية"
                  aria-label="تغيير الصورة الشخصية"
                >
                  <Camera size={15} />
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  style={{ display: "none" }}
                />
              </>
            )}
          </div>
        </div>

        <div className="ig-info-col">
          <div className="ig-top-row">
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
              <h1 className="font-serif" style={{ fontSize: "clamp(1.45rem, 2.6vw, 1.95rem)", margin: 0 }}>
                {profileMember.displayName}
              </h1>
              {(profileMember.verified || profileMember.isAdmin) && <VerifiedBadge size={22} />}
            </div>

            <div className="ig-action-buttons">
              {isOwnProfile ? (
                <>
                  <button type="button" className="btn-outline btn-sm" onClick={openEdit}>
                    <Settings size={14} />
                    <span>تعديل الملف</span>
                  </button>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarBusy}
                  >
                    <Camera size={14} />
                    <span>{avatarBusy ? "جارٍ الرفع..." : "تغيير الصورة"}</span>
                  </button>
                  <Link href="/community" className="btn-primary btn-sm">
                    <Plus size={14} />
                    <span>منشور جديد</span>
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" className="btn-primary btn-sm">
                      <ShieldCheck size={14} />
                      <span>لوحة الإدارة</span>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  {friendStatus === "friends" ? (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => currentMember && removeFriend(currentMember.username, profileMember.username)}
                    >
                      <UserMinus size={14} />
                      <span>أصدقاء ✓ (إلغاء)</span>
                    </button>
                  ) : friendStatus === "outgoing_pending" ? (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() =>
                        currentMember && declineOrCancelFriendRequest(currentMember.username, profileMember.username)
                      }
                    >
                      <span>طلب صداقة مُرسَل (إلغاء)</span>
                    </button>
                  ) : friendStatus === "incoming_pending" ? (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => currentMember && acceptFriendRequest(profileMember.username, currentMember.username)}
                    >
                      <UserCheck size={14} />
                      <span>قبول طلب الصداقة</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => {
                        if (!currentMember) {
                          openAuthModal("سجّل دخولك لإضافة الأصدقاء في مجتمع أبراج.");
                          return;
                        }
                        sendFriendRequest(currentMember.username, profileMember.username);
                      }}
                    >
                      <UserPlus size={14} />
                      <span>إضافة صديق</span>
                    </button>
                  )}

                  <Link
                    href={`/compatibility/${currentMember?.signSlug || "leo"}-${profileMember.signSlug}`}
                    className="btn-outline btn-sm"
                  >
                    <HeartHandshake size={14} />
                    <span>التوافق بيننا ({compatPair?.overallScore ?? 85}%)</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.84rem", color: "var(--ink-muted)" }}>
            <span dir="ltr" style={{ fontWeight: 700, color: "var(--gold)" }}>@{profileMember.username}</span>
            <span>·</span>
            <span>{sun?.symbol} {sun?.fullNameAr} ({sun?.element})</span>
            {rising && (
              <>
                <span>·</span>
                <span>الطالع: {rising.nameAr}</span>
              </>
            )}
          </div>

          {/* Instagram Counters Row */}
          <div className="ig-stats-row">
            <button type="button" className="ig-stat-item" onClick={() => setActiveTab("posts")}>
              <strong className="tabular">{memberPosts.length}</strong>
              <span>منشور</span>
            </button>
            <button type="button" className="ig-stat-item" onClick={() => setActiveTab("friends")}>
              <strong className="tabular">{friendMembers.length}</strong>
              <span>صديق</span>
            </button>
            <div className="ig-stat-item">
              <strong className="tabular">{totalLikes}</strong>
              <span>إعجاب</span>
            </div>
            {memberReels.length > 0 && (
              <button type="button" className="ig-stat-item" onClick={() => setActiveTab("reels")}>
                <strong className="tabular">{memberReels.length}</strong>
                <span>ريلز</span>
              </button>
            )}
          </div>

          {/* Bio */}
          {profileMember.bio ? (
            <p
              style={{
                fontSize: "0.94rem",
                color: "var(--ink-secondary)",
                lineHeight: 1.75,
                maxWidth: "60ch",
                whiteSpace: "pre-line",
                margin: 0,
              }}
            >
              {profileMember.bio}
            </p>
          ) : isOwnProfile ? (
            <button type="button" className="profile-inline-add-btn" onClick={openEdit}>
              + أضف نبذة تعريفية (بايو) وروابط لبروفايلك
            </button>
          ) : null}

          {/* Clickable Profile Links (Website, YouTube, Instagram, etc.) */}
          {profileMember.links && profileMember.links.length > 0 && (
            <div className="profile-links-row" aria-label="روابط البروفايل">
              {profileMember.links.map((lk, i) => (
                <a
                  key={`${lk.url}-${i}`}
                  href={lk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-link-chip"
                >
                  <Link2 size={13} />
                  <span>{lk.label}</span>
                  <ExternalLink size={11} style={{ opacity: 0.7 }} />
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* INSTAGRAM PROFILE TABS */}
      <div className="ig-tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "posts"}
          className={`ig-tab-btn${activeTab === "posts" ? " active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          <Grid3x3 size={15} />
          <span>المنشورات ({memberPosts.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "reels"}
          className={`ig-tab-btn${activeTab === "reels" ? " active" : ""}`}
          onClick={() => setActiveTab("reels")}
        >
          <Film size={15} />
          <span>الريلز ({memberReels.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "friends"}
          className={`ig-tab-btn${activeTab === "friends" ? " active" : ""}`}
          onClick={() => setActiveTab("friends")}
        >
          <Users size={15} />
          <span>
            الأصدقاء ({friendMembers.length}
            {incomingRequests.length > 0 ? ` · +${incomingRequests.length} طلب` : ""})
          </span>
        </button>

        {isOwnProfile && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "saved"}
            className={`ig-tab-btn${activeTab === "saved" ? " active" : ""}`}
            onClick={() => setActiveTab("saved")}
          >
            <Bookmark size={15} />
            <span>المحفوظات ودفتر الأحلام</span>
          </button>
        )}
      </div>

      {/* TAB 1: INSTAGRAM 3-COLUMN SQUARE GRID */}
      {activeTab === "posts" && (
        memberPosts.length === 0 ? (
          <div className="editorial-pane" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
            <p style={{ color: "var(--ink-secondary)" }}>لا توجد منشورات بعد في هذا البروفايل.</p>
            {isOwnProfile && (
              <Link href="/community" className="btn-primary btn-sm" style={{ marginInline: "auto", marginTop: "0.75rem" }}>
                أنشئ أول منشور لك الآن ←
              </Link>
            )}
          </div>
        ) : (
          <div className="ig-grid-3">
            {memberPosts.map((post) => {
              const isReel = post.mediaType === "reel_youtube" || post.mediaType === "reel_video";
              return (
                <button
                  key={post.id}
                  type="button"
                  className="ig-grid-tile"
                  onClick={() => setLightboxPost(post)}
                  aria-label={post.titleAr}
                >
                  {post.mediaType === "photo" && post.imageUrl ? (
                    <ResolvedImage src={post.imageUrl} alt={post.titleAr} className="ig-tile-media" />
                  ) : isReel ? (
                    <>
                      {post.mediaType === "reel_video" && post.videoUrl ? (
                        <ResolvedVideo src={post.videoUrl} muted controls={false} className="ig-tile-media" />
                      ) : (
                        <ResolvedImage
                          src={post.imageUrl || `https://img.youtube.com/vi/${post.youtubeId}/hqdefault.jpg`}
                          alt={post.titleAr}
                          className="ig-tile-media"
                        />
                      )}
                      <span className="ig-tile-type-badge">
                        <Play size={13} fill="currentColor" /> ريلز
                      </span>
                    </>
                  ) : (
                    <div className="ig-tile-text-card">
                      <span style={{ fontSize: "0.72rem", color: "var(--gold)", fontWeight: 700 }}>
                        {getSignBySlug(post.signSlug)?.symbol} {getSignBySlug(post.signSlug)?.fullNameAr}
                      </span>
                      <strong className="font-serif" style={{ fontSize: "1.02rem", color: "var(--ink-primary)", lineHeight: 1.45 }}>
                        {post.titleAr}
                      </strong>
                      <p style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", lineHeight: 1.55, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
                        {post.caption}
                      </p>
                    </div>
                  )}

                  <div className="ig-tile-overlay">
                    <span><Heart size={16} fill="currentColor" /> {post.likesCount}</span>
                    <span><MessageCircle size={16} fill="currentColor" /> {post.comments.length}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )
      )}

      {/* TAB 2: REELS GRID (9:16 VERTICAL) */}
      {activeTab === "reels" && (
        memberReels.length === 0 ? (
          <div className="editorial-pane" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
            <p style={{ color: "var(--ink-secondary)" }}>
              {profileMember.isAdmin
                ? "لم يتم نشر مقاطع ريلز بعد — يمكنك نشر ريلز يوتيوب أو فيديو مباشر من صفحة المجتمع أو لوحة الإدارة."
                : "مقاطع الريلز والفيديو حصرية لحساب إدارة أبراج الموثّق."}
            </p>
          </div>
        ) : (
          <div className="community-reels-track" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
            {memberReels.map((reel) => (
              <button
                key={reel.id}
                type="button"
                className="community-reel-card"
                style={{ width: "100%" }}
                onClick={() => setLightboxPost(reel)}
              >
                {reel.mediaType === "reel_video" && reel.videoUrl ? (
                  <ResolvedVideo src={reel.videoUrl} muted controls={false} className="community-reel-bg" />
                ) : (
                  <ResolvedImage
                    src={reel.imageUrl || `https://img.youtube.com/vi/${reel.youtubeId}/hqdefault.jpg`}
                    alt={reel.titleAr}
                    className="community-reel-bg"
                  />
                )}
                <div className="community-reel-scrim" />
                <div className="community-reel-top">
                  <span className="tag-pill tag-pill-gold" style={{ fontSize: "0.68rem" }}>
                    <Film size={11} /> ريلز
                  </span>
                  <span className="community-reel-play-badge">
                    <Play size={16} fill="currentColor" />
                  </span>
                </div>
                <div className="community-reel-bottom">
                  <strong className="community-reel-title">{reel.titleAr}</strong>
                  <div style={{ fontSize: "0.74rem", color: "#e8eef9" }}>♥ {reel.likesCount} · 💬 {reel.comments.length}</div>
                </div>
              </button>
            ))}
          </div>
        )
      )}

      {/* TAB 3: FRIENDS & INCOMING FRIEND REQUESTS */}
      {activeTab === "friends" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {isOwnProfile && incomingRequests.length > 0 && (
            <div className="editorial-pane">
              <span className="eyebrow">طلبات الصداقة بانتظار موافقتك ({incomingRequests.length})</span>
              <div className="hairline-grid-3" style={{ marginTop: "0.75rem" }}>
                {incomingRequests.map((req) => {
                  const sender = members.find((m) => m.username.toLowerCase() === req.fromUsername.toLowerCase());
                  if (!sender) return null;
                  return (
                    <div key={req.id} className="hairline-cell" style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
                      <Link href={getCommunityMemberHref(sender.username)} style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                        <ResolvedImage src={sender.avatarUrl} alt={sender.displayName} className="community-post-avatar" />
                        <div>
                          <strong style={{ display: "block", fontSize: "0.92rem" }}>{sender.displayName}</strong>
                          <span style={{ fontSize: "0.74rem", color: "var(--gold)" }}>@{sender.username}</span>
                        </div>
                      </Link>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          style={{ flex: 1, justifyContent: "center" }}
                          onClick={() => acceptFriendRequest(sender.username, profileMember.username)}
                        >
                          قبول الصداقة
                        </button>
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          style={{ flex: 1, justifyContent: "center" }}
                          onClick={() => declineOrCancelFriendRequest(sender.username, profileMember.username)}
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

          <div className="editorial-pane">
            <span className="eyebrow">قائمة الأصدقاء ({friendMembers.length})</span>
            {friendMembers.length === 0 ? (
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginTop: "0.5rem" }}>
                لا يوجد أصدقاء مضافون بعد — اكتشف أعضاء المجتمع وأضف أصدقاءك الآن!
              </p>
            ) : (
              <div className="hairline-grid-3" style={{ marginTop: "0.75rem" }}>
                {friendMembers.map((f) => {
                  const fSign = getSignBySlug(f.signSlug);
                  return (
                    <div key={f.username} className="hairline-cell" style={{ padding: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.65rem" }}>
                      <Link href={getCommunityMemberHref(f.username)} style={{ display: "flex", alignItems: "center", gap: "0.7rem", minWidth: 0 }}>
                        <ResolvedImage src={f.avatarUrl} alt={f.displayName} className="community-post-avatar" />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ fontSize: "0.9rem", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {f.displayName}
                          </strong>
                          <span style={{ fontSize: "0.74rem", color: "var(--gold)" }}>
                            {fSign?.symbol} {fSign?.fullNameAr}
                          </span>
                        </div>
                      </Link>
                      {isOwnProfile && (
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => removeFriend(profileMember.username, f.username)}
                          title="إزالة من الأصدقاء"
                          aria-label="إزالة من الأصدقاء"
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SAVED POSTS + OFFLINE DREAM JOURNAL & BOOKMARKS (OWN PROFILE) */}
      {activeTab === "saved" && isOwnProfile && (
        <div className="editorial-split-2">
          <div className="editorial-pane">
            <span className="eyebrow">المنشورات والصفحات المحفوظة ({savedPosts.length + bookmarks.length})</span>
            {savedPosts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxPost(p)}
                style={{
                  textAlign: "start",
                  padding: "0.8rem 1rem",
                  borderRadius: "12px",
                  border: "1px solid var(--hairline)",
                  background: "var(--bg-canvas)",
                  cursor: "pointer",
                }}
              >
                <strong style={{ display: "block", fontSize: "0.9rem" }}>{p.titleAr}</strong>
                <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>بواسطة {p.authorName}</span>
              </button>
            ))}
            {bookmarks.map((b) => (
              <div
                key={b.href}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.75rem 0.95rem",
                  borderRadius: "12px",
                  border: "1px solid var(--hairline)",
                  background: "var(--bg-canvas)",
                }}
              >
                <Link href={b.href} style={{ fontSize: "0.88rem", fontWeight: 600 }}>{b.title}</Link>
                <button type="button" className="icon-btn" onClick={() => toggleBookmark(b)} aria-label="حذف">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="editorial-pane">
            <span className="eyebrow">دفتر الأحلام والملاحظات الشخصي (خاص بك)</span>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!entryTitle.trim() || !entryContent.trim()) return;
                addJournalEntry({ type: "dream", title: entryTitle.trim(), content: entryContent.trim() });
                setEntryTitle("");
                setEntryContent("");
              }}
              style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}
            >
              <input
                type="text"
                className="arch-input"
                placeholder="عنوان الحلم أو الملاحظة..."
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
              />
              <textarea
                rows={3}
                className="arch-input"
                placeholder="دوّن ملاحظاتك هنا (تُحفظ محلياً على جهازك فقط)..."
                value={entryContent}
                onChange={(e) => setEntryContent(e.target.value)}
              />
              <button type="submit" className="btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>
                حفظ في الدفتر
              </button>
            </form>
            {journal.map((j) => (
              <div key={j.id} style={{ padding: "0.8rem", borderRadius: "12px", background: "var(--bg-canvas)", border: "1px solid var(--hairline)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: "0.9rem" }}>{j.title}</strong>
                  <button type="button" className="icon-btn" onClick={() => deleteJournalEntry(j.id)} aria-label="حذف">
                    <Trash2 size={13} />
                  </button>
                </div>
                <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", marginTop: "0.25rem" }}>{j.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL (Avatar + Name + Bio + Clickable Links + Signs) */}
      {editModalOpen && (
        <div className="modal-backdrop" onClick={() => setEditModalOpen(false)}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "520px", maxHeight: "90vh", overflowY: "auto", padding: "1.5rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 className="font-serif" style={{ fontSize: "1.4rem", margin: 0 }}>تعديل الملف الشخصي</h2>
              <button type="button" className="icon-btn" onClick={() => setEditModalOpen(false)} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              {/* 1. Avatar Change Row */}
              <div className="profile-edit-avatar-row">
                <ResolvedImage
                  src={profileMember.avatarUrl}
                  alt={profileMember.displayName}
                  className="profile-edit-avatar-preview"
                />
                <div style={{ flex: 1 }}>
                  <strong style={{ display: "block", fontSize: "0.9rem" }}>{profileMember.displayName}</strong>
                  <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }} dir="ltr">
                    @{profileMember.username}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarBusy}
                >
                  <Camera size={14} />
                  <span>{avatarBusy ? "جارٍ الرفع..." : "تغيير الصورة"}</span>
                </button>
              </div>

              {/* 2. Display Name */}
              <div>
                <label htmlFor="edit-profile-name" style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)", marginBottom: "0.3rem" }}>
                  الاسم
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  maxLength={80}
                  className="arch-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              {/* 3. Multiline Bio */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                  <label htmlFor="edit-profile-bio" style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)" }}>
                    النبذة التعريفية (البايو)
                  </label>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                    {editBio.length} / 300
                  </span>
                </div>
                <textarea
                  id="edit-profile-bio"
                  rows={3}
                  maxLength={300}
                  className="arch-input"
                  placeholder="اكتب نبذة قصيرة عنك..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                />
              </div>

              {/* 4. Profile Links Editor (up to 5 clickable links) */}
              <div className="profile-links-editor">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <Link2 size={14} />
                    <span>الروابط (حتى 5 روابط)</span>
                  </label>
                  {editLinks.length < 5 && (
                    <button
                      type="button"
                      id="add-profile-link-btn"
                      className="btn-outline btn-sm"
                      style={{ padding: "0.28rem 0.65rem", fontSize: "0.75rem" }}
                      onClick={() => setEditLinks((prev) => [...prev, { label: "", url: "" }])}
                    >
                      <Plus size={13} />
                      <span>إضافة رابط</span>
                    </button>
                  )}
                </div>

                {editLinks.length === 0 ? (
                  <p style={{ fontSize: "0.76rem", color: "var(--ink-muted)", margin: 0 }}>
                    أضف رابط موقعك، قناتك على يوتيوب، إنستغرام، أو أي رابط خارجي يظهر في بروفايلك.
                  </p>
                ) : (
                  editLinks.map((lk, idx) => (
                    <div key={idx} className="profile-link-edit-row">
                      <input
                        type="text"
                        className="arch-input profile-link-label-input"
                        placeholder="العنوان (مثال: موقعي)"
                        maxLength={40}
                        value={lk.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: val } : item)));
                        }}
                      />
                      <input
                        type="text"
                        dir="ltr"
                        className="arch-input"
                        placeholder="https://abrag.net"
                        value={lk.url}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, url: val } : item)));
                        }}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: "34px", height: "34px" }}
                        onClick={() => setEditLinks((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="حذف الرابط"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* 5. Zodiac Signs */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)", marginBottom: "0.3rem" }}>
                    البرج الشمسي
                  </label>
                  <select className="arch-select" value={editSign} onChange={(e) => setEditSign(e.target.value)}>
                    {ZODIAC_SIGNS.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.symbol} {s.fullNameAr}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)", marginBottom: "0.3rem" }}>
                    البرج الطالع
                  </label>
                  <select className="arch-select" value={editRising} onChange={(e) => setEditRising(e.target.value)}>
                    {ZODIAC_SIGNS.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.symbol} {s.fullNameAr}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" id="save-profile-btn" className="btn-primary" style={{ justifyContent: "center", marginTop: "0.25rem" }}>
                حفظ التغييرات
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INSTAGRAM POST LIGHTBOX MODAL */}
      {syncedLightbox && (
        <div className="modal-backdrop" onClick={() => setLightboxPost(null)}>
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "680px", maxHeight: "90vh", overflowY: "auto", padding: "1.25rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <ResolvedImage src={syncedLightbox.authorAvatar} alt={syncedLightbox.authorName} className="community-comment-avatar" />
                <div>
                  <strong style={{ fontSize: "0.92rem", display: "block" }}>{syncedLightbox.authorName}</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>@{syncedLightbox.authorUsername}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {currentMember && (isAdmin || currentMember.username === syncedLightbox.authorUsername) && (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={async () => {
                      await deleteCommunityPost(syncedLightbox.id, currentMember);
                      setLightboxPost(null);
                    }}
                    title="حذف المنشور"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <button type="button" className="icon-btn" onClick={() => setLightboxPost(null)} aria-label="إغلاق">
                  <X size={16} />
                </button>
              </div>
            </div>

            {syncedLightbox.mediaType === "photo" && syncedLightbox.imageUrl && (
              <ResolvedImage
                src={syncedLightbox.imageUrl}
                alt={syncedLightbox.titleAr}
                style={{ width: "100%", maxHeight: "420px", objectFit: "cover", borderRadius: "14px", marginBottom: "0.85rem" }}
              />
            )}

            {syncedLightbox.mediaType === "reel_youtube" && syncedLightbox.youtubeId && (
              <div className="reel-player-frame" style={{ maxWidth: "320px", marginBottom: "0.85rem" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${syncedLightbox.youtubeId}?rel=0&modestbranding=1`}
                  title={syncedLightbox.titleAr}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {syncedLightbox.mediaType === "reel_video" && syncedLightbox.videoUrl && (
              <div className="reel-player-frame" style={{ maxWidth: "320px", marginBottom: "0.85rem" }}>
                <ResolvedVideo src={syncedLightbox.videoUrl} controls loop />
              </div>
            )}

            <h3 className="font-serif" style={{ fontSize: "1.2rem" }}>{syncedLightbox.titleAr}</h3>
            <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8, marginTop: "0.35rem" }}>
              {syncedLightbox.caption}
            </p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "0.9rem", paddingTop: "0.75rem", borderTop: "1px solid var(--hairline)" }}>
              <button
                type="button"
                className="community-action-btn"
                onClick={() => {
                  if (!currentMember) {
                    openAuthModal();
                    return;
                  }
                  void toggleLikePost(syncedLightbox.id, currentMember.username);
                }}
              >
                <Heart size={16} fill={currentMember && syncedLightbox.likedBy.includes(currentMember.username) ? "currentColor" : "none"} />
                <span>{syncedLightbox.likesCount} إعجاب</span>
              </button>
              <Link href={getCommunityPostHref(syncedLightbox.slug)} style={{ fontSize: "0.78rem", color: "var(--gold)" }}>
                فتح الصفحة المؤرشفة في جوجل ←
              </Link>
            </div>

            <div style={{ marginTop: "0.85rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {syncedLightbox.comments.map((c) => (
                <div key={c.id} className="community-comment-row">
                  <ResolvedImage src={c.authorAvatar} alt={c.authorName} className="community-comment-avatar" />
                  <div className="community-comment-bubble">
                    <strong style={{ fontSize: "0.8rem" }}>{c.authorName}</strong>
                    <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{c.text}</p>
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem" }}>
                <input
                  type="text"
                  className="arch-input"
                  placeholder="أضف تعليقك..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={async () => {
                    if (!currentMember) {
                      openAuthModal();
                      return;
                    }
                    if (!commentText.trim()) return;
                    await addCommentToPost(syncedLightbox.id, currentMember, commentText);
                    setCommentText("");
                  }}
                >
                  تعليق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
