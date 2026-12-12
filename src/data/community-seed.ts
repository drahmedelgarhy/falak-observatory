export type CommunityMediaType = "text" | "photo" | "reel_youtube" | "reel_video";

export interface ProfileLink {
  label: string;
  url: string;
}

export interface CommunityMember {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  bio: string;
  links?: ProfileLink[];
  customProfile?: boolean;
  signSlug: string;
  risingSignSlug: string;
  isAdmin: boolean;
  verified: boolean;
  joinedAt: string;
  friends: string[]; // array of member usernames
}

export interface CommunityComment {
  id: string;
  authorUid: string;
  authorUsername: string;
  authorName: string;
  authorAvatar: string;
  authorIsAdmin?: boolean;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  slug: string;
  authorUid: string;
  authorUsername: string;
  authorName: string;
  authorEmail: string;
  authorAvatar: string;
  authorSignSlug: string;
  authorIsAdmin: boolean;
  titleAr: string;
  caption: string;
  mediaType: CommunityMediaType;
  imageUrl?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  videoUrl?: string; // Firebase Storage HTTPS URL or idb:// local vault ref (Admin ONLY)
  signSlug: string;
  tags: string[];
  likesCount: number;
  likedBy: string[]; // usernames or uids
  comments: CommunityComment[];
  createdAt: string;
}

export interface FriendRequestRecord {
  id: string;
  fromUsername: string;
  toUsername: string;
  status: "pending" | "accepted";
  createdAt: string;
}

/** Legacy seed IDs purged cleanly from existing browsers' localStorage */
export const LEGACY_FAKE_MEMBER_USERNAMES = new Set([
  "sara_leo",
  "omar_scorpio",
  "nadia_libra",
  "karim_aquarius",
  "mariam_pisces",
  "youssef_aries",
]);

export const LEGACY_FAKE_POST_IDS = new Set([
  "post-reel-abrag-lunar-guide",
  "post-reel-abrag-zodiac-elements",
  "post-sara-leo-morning-coffee",
  "post-omar-scorpio-loyalty",
  "post-nadia-libra-balance-photo",
  "post-karim-aquarius-sky",
  "post-mariam-pisces-dreams",
  "post-youssef-aries-motivation",
]);

export const LEGACY_FAKE_REQUEST_IDS = new Set([
  "fr-mariam-to-admin",
  "fr-youssef-to-admin",
]);

export const SEED_MEMBERS: CommunityMember[] = [
  {
    uid: "admin-ahmed-elgarhy",
    username: "ahmedelgarhy",
    displayName: "Ahmed Elgarhy",
    email: "ahmed.elgarhy10@gmail.com",
    avatarUrl: "/images/abrag-emblem-3d-glass.webp",
    bio: "",
    links: [],
    signSlug: "leo",
    risingSignSlug: "sagittarius",
    isAdmin: true,
    verified: true,
    joinedAt: "2026-01-01T10:00:00Z",
    friends: [],
  },
];

export const SEED_POSTS: CommunityPost[] = [];

export const SEED_FRIEND_REQUESTS: FriendRequestRecord[] = [];

export function getSeedPostBySlug(slug: string): CommunityPost | undefined {
  return SEED_POSTS.find((p) => p.slug === slug);
}

export function getSeedMemberByUsername(username: string): CommunityMember | undefined {
  return SEED_MEMBERS.find((m) => m.username.toLowerCase() === username.toLowerCase());
}

export function getCommunityPostHref(slug: string): string {
  return `/community/post?slug=${encodeURIComponent(slug)}`;
}

export function getCommunityMemberHref(username: string): string {
  return getSeedMemberByUsername(username)
    ? `/community/member/${username}`
    : `/community/member?u=${encodeURIComponent(username)}`;
}

/** Extracts clean 11-char YouTube Video ID from standard, shorts, embed, or youtu.be URLs */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}
