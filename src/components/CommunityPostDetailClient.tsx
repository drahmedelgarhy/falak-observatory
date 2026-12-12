"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Crown, Heart, MessageCircle, Share2, UserCheck, UserPlus } from "lucide-react";
import { CommunityPost, getCommunityMemberHref } from "@/data/community-seed";
import {
  acceptFriendRequest,
  addCommentToPost,
  getFriendshipStatus,
  loadPosts,
  sendFriendRequest,
  toggleLikePost,
} from "@/lib/community-store";
import { useAbragAuth } from "./AuthProvider";
import { getSignBySlug } from "@/data/zodiac";
import { ResolvedImage, ResolvedVideo } from "./ResolvedMedia";
import { BRAND_DOMAIN } from "@/lib/abrag-config";

export function CommunityPostDetailClient({ initialPost }: { initialPost: CommunityPost }) {
  const { member, openAuthModal } = useAbragAuth();
  const [post, setPost] = useState<CommunityPost>(initialPost);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      const found = loadPosts().find((p) => p.slug === initialPost.slug || p.id === initialPost.id);
      if (found) setPost(found);
    };
    sync();
    window.addEventListener("abrag:community-updated", sync);
    return () => window.removeEventListener("abrag:community-updated", sync);
  }, [initialPost.id, initialPost.slug]);

  const sign = getSignBySlug(post.signSlug);
  const isLiked = member ? post.likedBy.includes(member.username) : false;
  const friendStatus = getFriendshipStatus(member?.username, post.authorUsername);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${BRAND_DOMAIN}/community/post/${post.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ maxWidth: "780px", marginInline: "auto", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <article className="community-post-card">
        <div className="community-post-header">
          <Link href={getCommunityMemberHref(post.authorUsername)} className="community-post-author">
            <ResolvedImage src={post.authorAvatar} alt={post.authorName} className="community-post-avatar" />
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <strong style={{ fontSize: "1rem" }}>{post.authorName}</strong>
                {post.authorIsAdmin && (
                  <span className="tag-pill tag-pill-gold" style={{ fontSize: "0.68rem" }}>
                    <Crown size={11} /> الإدارة
                  </span>
                )}
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                <span dir="ltr">@{post.authorUsername}</span> · {sign?.symbol} {sign?.fullNameAr} ·{" "}
                {new Date(post.createdAt).toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
          </Link>

          {friendStatus !== "self" && (
            <button
              type="button"
              className={`filter-chip${friendStatus === "friends" ? " active" : ""}`}
              onClick={() => {
                if (!member) {
                  openAuthModal("سجّل دخولك لإضافة الأصدقاء.");
                  return;
                }
                if (friendStatus === "none") sendFriendRequest(member.username, post.authorUsername);
                else if (friendStatus === "incoming_pending") acceptFriendRequest(post.authorUsername, member.username);
              }}
            >
              {friendStatus === "friends" ? (
                <>
                  <UserCheck size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                  أصدقاء
                </>
              ) : friendStatus === "outgoing_pending" ? (
                "طلب مُرسَل"
              ) : (
                <>
                  <UserPlus size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                  إضافة صديق
                </>
              )}
            </button>
          )}
        </div>

        <div style={{ paddingInline: "1.35rem" }}>
          <h1 className="font-serif" style={{ fontSize: "clamp(1.45rem, 2.8vw, 2rem)", lineHeight: 1.35 }}>
            {post.titleAr}
          </h1>
          <p style={{ fontSize: "1rem", color: "var(--ink-secondary)", lineHeight: 1.9, marginTop: "0.65rem", whiteSpace: "pre-line" }}>
            {post.caption}
          </p>
        </div>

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

        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", paddingInline: "1.35rem" }}>
          {post.tags.map((t) => (
            <span key={t} className="tag-pill" style={{ fontSize: "0.74rem" }}>
              #{t}
            </span>
          ))}
        </div>

        <div className="community-post-actions">
          <button
            type="button"
            className={`community-action-btn${isLiked ? " is-liked" : ""}`}
            onClick={() => {
              if (!member) {
                openAuthModal();
                return;
              }
              void toggleLikePost(post.id, member.username);
            }}
          >
            <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
            <span>{post.likesCount} إعجاب</span>
          </button>

          <span className="community-action-btn" style={{ cursor: "default" }}>
            <MessageCircle size={16} />
            <span>{post.comments.length} تعليق</span>
          </span>

          <button type="button" className="community-action-btn" onClick={() => void handleCopy()}>
            {copied ? <Check size={16} /> : <Share2 size={16} />}
            <span>{copied ? "تم نسخ الرابط" : "نسخ رابط المنشور"}</span>
          </button>
        </div>

        <div className="community-comments-box">
          {post.comments.map((c) => (
            <div key={c.id} className="community-comment-row">
              <Link href={getCommunityMemberHref(c.authorUsername)}>
                <ResolvedImage src={c.authorAvatar} alt={c.authorName} className="community-comment-avatar" />
              </Link>
              <div className="community-comment-bubble">
                <Link href={getCommunityMemberHref(c.authorUsername)} style={{ fontWeight: 700, fontSize: "0.84rem" }}>
                  {c.authorName}
                </Link>
                <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginTop: "0.2rem" }}>{c.text}</p>
              </div>
            </div>
          ))}

          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
            <input
              type="text"
              className="arch-input"
              placeholder="شارك تعليقك هنا..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={async () => {
                if (!member) {
                  openAuthModal("سجّل دخولك للتعليق على هذا المنشور.");
                  return;
                }
                if (!commentText.trim()) return;
                await addCommentToPost(post.id, member, commentText);
                setCommentText("");
              }}
            >
              إرسال
            </button>
          </div>
        </div>
      </article>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <Link href="/community" className="btn-outline btn-sm">
          <ArrowRight size={14} />
          <span>العودة إلى مجتمع أبراج</span>
        </Link>
        <Link href={getCommunityMemberHref(post.authorUsername)} className="btn-primary btn-sm">
          زيارة بروفايل {post.authorName.split("—")[0].trim()} ←
        </Link>
      </div>
    </div>
  );
}
