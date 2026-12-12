"use client";

import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  CommunityComment,
  CommunityMediaType,
  CommunityMember,
  CommunityPost,
  FriendRequestRecord,
  LEGACY_FAKE_MEMBER_USERNAMES,
  LEGACY_FAKE_POST_IDS,
  LEGACY_FAKE_REQUEST_IDS,
  ProfileLink,
  SEED_FRIEND_REQUESTS,
  SEED_MEMBERS,
  SEED_POSTS,
  parseYouTubeVideoId,
} from "@/data/community-seed";
import { getFirebaseServices, isOwnerAdminEmail } from "@/lib/firebase";
import { compressImageToDataUrl, saveMediaBlob } from "@/lib/media-db";

const MEMBERS_KEY = "abrag_community_members_v1";
const POSTS_KEY = "abrag_community_posts_v1";
const REQUESTS_KEY = "abrag_community_friend_reqs_v1";
const SAVED_POSTS_KEY = "abrag_community_saved_posts_v1";

function emitCommunityUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("abrag:community-updated"));
  }
}

function normalizeDisplayName(name: string, email?: string): string {
  const cleaned = name.replace(/\s*[—-]\s*مؤسس أبراج\s*/g, "").trim();
  if ((email && isOwnerAdminEmail(email)) || cleaned === "أحمد الجارحي") {
    if (!cleaned || cleaned === "أحمد الجارحي") return "Ahmed Elgarhy";
  }
  return cleaned;
}

export function sanitizeProfileLinks(links?: ProfileLink[]): ProfileLink[] {
  if (!Array.isArray(links)) return [];
  const out: ProfileLink[] = [];
  for (const item of links) {
    const rawUrl = (item?.url || "").trim();
    if (!rawUrl) continue;
    const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    try {
      const parsed = new URL(normalizedUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
      const cleanLabel = (item?.label || "").trim().slice(0, 40) || parsed.hostname.replace(/^www\./, "");
      out.push({ label: cleanLabel, url: parsed.toString().slice(0, 300) });
      if (out.length >= 5) break;
    } catch {
      // ignore invalid url
    }
  }
  return out;
}

export function loadMembers(): CommunityMember[] {
  if (typeof window === "undefined") return SEED_MEMBERS;
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    if (!raw) return SEED_MEMBERS;
    const parsed = JSON.parse(raw) as CommunityMember[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_MEMBERS;
    const map = new Map<string, CommunityMember>();
    for (const s of SEED_MEMBERS) map.set(s.username.toLowerCase(), s);
    for (const m of parsed) {
      const uname = (m.username || "").toLowerCase();
      if (!uname || LEGACY_FAKE_MEMBER_USERNAMES.has(uname)) continue;
      const cleanedName = normalizeDisplayName(m.displayName || "", m.email);
      const cleanedBio =
        m.bio?.startsWith("مؤسس منصة أبراج") ||
        m.bio === "محتوى يومي مميز عن الأبراج، الريلز الفلكية، ونصائح الطاقة العملية."
          ? ""
          : (m.bio || "").replace(/✨/g, "").trim();
      const cleanedFriends = (m.friends || []).filter(
        (f) => !LEGACY_FAKE_MEMBER_USERNAMES.has(f.toLowerCase())
      );
      map.set(uname, {
        ...m,
        displayName: cleanedName,
        bio: cleanedBio,
        links: sanitizeProfileLinks(m.links),
        friends: cleanedFriends,
      });
    }
    return Array.from(map.values());
  } catch {
    return SEED_MEMBERS;
  }
}

function saveMembers(members: CommunityMember[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  } catch {
    // ignore storage quota
  }
  emitCommunityUpdate();
}

export function loadPosts(): CommunityPost[] {
  if (typeof window === "undefined") return SEED_POSTS;
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) return SEED_POSTS;
    const parsed = JSON.parse(raw) as CommunityPost[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_POSTS;
    const map = new Map<string, CommunityPost>();
    for (const p of parsed) {
      if (!p?.id || LEGACY_FAKE_POST_IDS.has(p.id)) continue;
      if (LEGACY_FAKE_MEMBER_USERNAMES.has((p.authorUsername || "").toLowerCase())) continue;
      map.set(p.id, {
        ...p,
        authorName: normalizeDisplayName(p.authorName || "", p.authorEmail),
        comments: (p.comments || [])
          .filter((c) => !LEGACY_FAKE_MEMBER_USERNAMES.has((c.authorUsername || "").toLowerCase()))
          .map((c) => ({
            ...c,
            authorName: normalizeDisplayName(
              c.authorName || "",
              c.authorIsAdmin ? "ahmed.elgarhy10@gmail.com" : undefined
            ),
          })),
      });
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return SEED_POSTS;
  }
}

function savePosts(posts: CommunityPost[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch {
    // ignore storage quota
  }
  emitCommunityUpdate();
}

export function loadFriendRequests(): FriendRequestRecord[] {
  if (typeof window === "undefined") return SEED_FRIEND_REQUESTS;
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) return SEED_FRIEND_REQUESTS;
    const parsed = JSON.parse(raw) as FriendRequestRecord[];
    if (!Array.isArray(parsed)) return SEED_FRIEND_REQUESTS;
    return parsed.filter(
      (r) =>
        r?.id &&
        !LEGACY_FAKE_REQUEST_IDS.has(r.id) &&
        !LEGACY_FAKE_MEMBER_USERNAMES.has((r.fromUsername || "").toLowerCase()) &&
        !LEGACY_FAKE_MEMBER_USERNAMES.has((r.toUsername || "").toLowerCase())
    );
  } catch {
    return SEED_FRIEND_REQUESTS;
  }
}

function saveFriendRequests(reqs: FriendRequestRecord[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(reqs));
  } catch {
    // ignore
  }
  emitCommunityUpdate();
}

export function loadSavedPostIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_POSTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed.filter((id) => !LEGACY_FAKE_POST_IDS.has(id)) : [];
  } catch {
    return [];
  }
}

export function toggleSavePostId(postId: string): boolean {
  const current = loadSavedPostIds();
  const exists = current.includes(postId);
  const next = exists ? current.filter((id) => id !== postId) : [postId, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(SAVED_POSTS_KEY, JSON.stringify(next));
    emitCommunityUpdate();
  }
  return !exists;
}

/** Strips undefined values so Cloud Firestore setDoc never rejects optional fields */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/** Splits user profile cleanly: private `users/{uid}` (with email) vs public `users_public/{uid}` (ZERO PII) */
async function persistUserToFirestore(member: CommunityMember): Promise<void> {
  const fb = getFirebaseServices();
  if (!fb) return;
  const publicDoc = stripUndefined({
    uid: member.uid,
    username: member.username,
    displayName: member.displayName,
    avatarUrl: member.avatarUrl,
    bio: member.bio || "",
    links: sanitizeProfileLinks(member.links),
    customProfile: Boolean(member.customProfile),
    signSlug: member.signSlug,
    risingSignSlug: member.risingSignSlug,
    isAdmin: member.isAdmin,
    verified: member.verified,
    joinedAt: member.joinedAt,
    friends: member.friends || [],
  });
  const privateDoc = stripUndefined({
    ...publicDoc,
    email: member.email,
  });
  try {
    await Promise.all([
      setDoc(doc(fb.db, "users", member.uid), privateDoc, { merge: true }),
      setDoc(doc(fb.db, "users_public", member.uid), publicDoc, { merge: true }),
    ]);
  } catch {
    // Fallback cleanly if offline or rules pending
  }
}

/** Pulls latest posts & public profiles from Cloud Firestore (abrag-70837) */
export async function syncFromFirestore(): Promise<void> {
  const fb = getFirebaseServices();
  if (!fb) return;
  try {
    const postsSnap = await getDocs(query(collection(fb.db, "posts"), orderBy("createdAt", "desc")));
    if (!postsSnap.empty) {
      const remotePosts = postsSnap.docs.map((d) => {
        const raw = d.data() as Partial<CommunityPost>;
        return {
          ...raw,
          authorEmail: raw.authorEmail || "",
          comments: Array.isArray(raw.comments) ? raw.comments : [],
          likedBy: Array.isArray(raw.likedBy) ? raw.likedBy : [],
          tags: Array.isArray(raw.tags) ? raw.tags : ["أبراج"],
        } as CommunityPost;
      });
      const local = loadPosts();
      const map = new Map<string, CommunityPost>();
      for (const p of local) map.set(p.id, p);
      for (const p of remotePosts) map.set(p.id, p);
      savePosts(
        Array.from(map.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    }

    const usersSnap = await getDocs(collection(fb.db, "users_public"));
    if (!usersSnap.empty) {
      const remoteUsers = usersSnap.docs.map((d) => {
        const raw = d.data() as Partial<CommunityMember>;
        return {
          ...raw,
          email: raw.email || "",
          links: sanitizeProfileLinks(raw.links),
          friends: Array.isArray(raw.friends) ? raw.friends : [],
        } as CommunityMember;
      });
      const localMembers = loadMembers();
      const map = new Map<string, CommunityMember>();
      for (const m of localMembers) map.set(m.username.toLowerCase(), m);
      for (const m of remoteUsers) {
        const uname = (m.username || "").toLowerCase();
        if (!uname || LEGACY_FAKE_MEMBER_USERNAMES.has(uname)) continue;
        const prev = map.get(uname);
        map.set(uname, {
          ...m,
          email: prev?.email || m.email || "",
        });
      }
      saveMembers(Array.from(map.values()));
    }
  } catch {
    // Fallback cleanly to local data
  }
}

export function buildUsernameFromEmail(email: string, fallback = "member"): string {
  if (isOwnerAdminEmail(email)) return "ahmedelgarhy";
  const prefix = (email.split("@")[0] || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return prefix || `${fallback}_${Math.floor(Math.random() * 900 + 100)}`;
}

export async function ensureMemberProfile(params: {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  signSlug?: string;
  preferIncomingIdentity?: boolean;
}): Promise<CommunityMember> {
  const isAdmin = isOwnerAdminEmail(params.email);
  const members = loadMembers();
  const existing = members.find(
    (m) =>
      m.email.toLowerCase() === params.email.toLowerCase() ||
      m.uid === params.uid
  );

  const incomingCleanName = normalizeDisplayName(params.displayName, params.email);

  if (existing) {
    const resolvedName =
      !existing.customProfile && params.preferIncomingIdentity && incomingCleanName
        ? incomingCleanName
        : normalizeDisplayName(existing.displayName, params.email);
    const resolvedAvatar =
      !existing.customProfile && params.preferIncomingIdentity && params.avatarUrl && existing.avatarUrl.startsWith("/images/")
        ? params.avatarUrl
        : existing.avatarUrl;

    const updated: CommunityMember = {
      ...existing,
      uid: params.uid,
      displayName: resolvedName,
      avatarUrl: resolvedAvatar,
      links: sanitizeProfileLinks(existing.links),
      isAdmin,
      verified: isAdmin || existing.verified,
    };
    const nextList = members.map((m) => (m.username === existing.username ? updated : m));
    saveMembers(nextList);
    await persistUserToFirestore(updated);
    return updated;
  }

  const username = buildUsernameFromEmail(params.email);
  const created: CommunityMember = {
    uid: params.uid,
    username,
    displayName: incomingCleanName || (isAdmin ? "Ahmed Elgarhy" : "عضو أبراج"),
    email: params.email,
    avatarUrl: params.avatarUrl || `/images/zodiac/${params.signSlug || "leo"}.webp`,
    bio: "",
    links: [],
    customProfile: false,
    signSlug: params.signSlug || "leo",
    risingSignSlug: "libra",
    isAdmin,
    verified: isAdmin,
    joinedAt: new Date().toISOString(),
    friends: [],
  };

  saveMembers([created, ...members]);
  await persistUserToFirestore(created);
  return created;
}

export async function updateMemberProfileDetails(
  username: string,
  updates: Partial<Pick<CommunityMember, "displayName" | "bio" | "links" | "signSlug" | "risingSignSlug" | "avatarUrl">>
): Promise<CommunityMember | null> {
  const members = loadMembers();
  const target = members.find((m) => m.username.toLowerCase() === username.toLowerCase());
  if (!target) return null;

  const updated: CommunityMember = {
    ...target,
    ...updates,
    links: updates.links !== undefined ? sanitizeProfileLinks(updates.links) : sanitizeProfileLinks(target.links),
    customProfile: true,
  };
  const nextMembers = members.map((m) =>
    m.username.toLowerCase() === username.toLowerCase() ? updated : m
  );
  saveMembers(nextMembers);

  // Sync updated avatar & display name onto the member's posts
  const posts = loadPosts();
  const nextPosts = posts.map((p) =>
    p.authorUsername.toLowerCase() === username.toLowerCase()
      ? {
          ...p,
          authorName: updated.displayName,
          authorAvatar: updated.avatarUrl,
          authorSignSlug: updated.signSlug,
        }
      : p
  );
  savePosts(nextPosts);
  await persistUserToFirestore(updated);
  return updated;
}

/** Uploads member avatar image (image/* ONLY) to Firebase Storage or compressed local dataURL */
export async function uploadProfileAvatar(uid: string, file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("يُسمح فقط برفع صور (JPG / PNG / WebP) للصورة الشخصية.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("حجم الصورة الشخصية يجب ألا يتجاوز 5 ميجابايت.");
  }

  const fb = getFirebaseServices();
  if (fb) {
    try {
      const sRef = storageRef(fb.storage, `avatars/${uid}/${Date.now()}_${file.name}`);
      await uploadBytes(sRef, file, { contentType: file.type });
      return await getDownloadURL(sRef);
    } catch {
      // Fallback gracefully to compressed data URL
    }
  }
  return await compressImageToDataUrl(file, 480, 0.86);
}

/** Uploads post image (image/* ONLY) */
export async function uploadPostPhoto(uid: string, file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("يُسمح للأعضاء برفع الصور فقط (JPG / PNG / WebP). الفيديوهات والريلز حصرية لحساب الإدارة.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("الحد الأقصى لحجم الصورة هو 10 ميجابايت.");
  }

  const fb = getFirebaseServices();
  if (fb) {
    try {
      const sRef = storageRef(fb.storage, `posts/${uid}/${Date.now()}_${file.name}`);
      await uploadBytes(sRef, file, { contentType: file.type });
      return await getDownloadURL(sRef);
    } catch {
      // fallback
    }
  }
  return await compressImageToDataUrl(file, 1080, 0.85);
}

/** Uploads direct Reel video (STRICTLY ADMIN ahmed.elgarhy10@gmail.com ONLY) */
export async function uploadAdminReelVideo(authorEmail: string, file: File): Promise<string> {
  if (!isOwnerAdminEmail(authorEmail)) {
    throw new Error("رفع الفيديوهات المباشرة متاح حصرياً لحساب الإدارة المعتمد.");
  }
  if (!file.type.startsWith("video/")) {
    throw new Error("يرجى اختيار ملف فيديو صالح (MP4 / WebM / MOV).");
  }
  if (file.size > 250 * 1024 * 1024) {
    throw new Error("الحد الأقصى لحجم الفيديو هو 250 ميجابايت.");
  }

  const fb = getFirebaseServices();
  if (fb) {
    try {
      const sRef = storageRef(fb.storage, `reels/${Date.now()}_${file.name}`);
      await uploadBytes(sRef, file, { contentType: file.type });
      return await getDownloadURL(sRef);
    } catch {
      // fallback to IndexedDB blob vault for instant local playback
    }
  }

  const key = `reel_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return await saveMediaBlob(key, file);
}

function buildPostSlug(title: string, signSlug: string): string {
  const cleanEn = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);
  const stamp = Date.now().toString(36).slice(-5);
  return `${signSlug}-${cleanEn || "post"}-${stamp}`;
}

export async function createCommunityPost(params: {
  author: CommunityMember;
  titleAr: string;
  caption: string;
  mediaType: CommunityMediaType;
  signSlug: string;
  tags?: string[];
  imageFile?: File | null;
  youtubeUrl?: string;
  videoFile?: File | null;
}): Promise<CommunityPost> {
  const isAdmin = isOwnerAdminEmail(params.author.email);

  // STRICT ROLE ENFORCEMENT: Only owner admin can publish YouTube Reels or Direct Videos
  if ((params.mediaType === "reel_youtube" || params.mediaType === "reel_video") && !isAdmin) {
    throw new Error("نشر الفيديوهات والريلز متاح حصرياً لحساب الإدارة المعتمد.");
  }

  let imageUrl: string | undefined;
  let youtubeId: string | undefined;
  let youtubeUrl: string | undefined;
  let videoUrl: string | undefined;

  if (params.mediaType === "photo") {
    if (!params.imageFile) {
      throw new Error("يرجى اختيار صورة لنشر منشور مصوّر.");
    }
    imageUrl = await uploadPostPhoto(params.author.uid, params.imageFile);
  } else if (params.mediaType === "reel_youtube") {
    const parsedId = parseYouTubeVideoId(params.youtubeUrl || "");
    if (!parsedId) {
      throw new Error("رابط يوتيوب غير صالح. أدخل رابط فيديو أو Shorts صحيح من YouTube.");
    }
    youtubeId = parsedId;
    youtubeUrl = `https://www.youtube.com/watch?v=${parsedId}`;
    imageUrl = `https://img.youtube.com/vi/${parsedId}/hqdefault.jpg`;
  } else if (params.mediaType === "reel_video") {
    if (!params.videoFile) {
      throw new Error("يرجى اختيار ملف فيديو من جهازك لنشر الريلز.");
    }
    videoUrl = await uploadAdminReelVideo(params.author.email, params.videoFile);
  }

  const trimmedCaption = params.caption.trim();
  const titleAr =
    params.titleAr.trim() ||
    trimmedCaption.split("\n")[0].slice(0, 82) ||
    `مشاركة من ${params.author.displayName}`;

  const post: CommunityPost = {
    id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug: buildPostSlug(titleAr, params.signSlug),
    authorUid: params.author.uid,
    authorUsername: params.author.username,
    authorName: params.author.displayName,
    authorEmail: params.author.email,
    authorAvatar: params.author.avatarUrl,
    authorSignSlug: params.author.signSlug,
    authorIsAdmin: isAdmin,
    titleAr,
    caption: trimmedCaption,
    mediaType: params.mediaType,
    imageUrl,
    youtubeId,
    youtubeUrl,
    videoUrl,
    signSlug: params.signSlug,
    tags: params.tags && params.tags.length > 0 ? params.tags : ["مجتمع_أبراج"],
    likesCount: 0,
    likedBy: [],
    comments: [],
    createdAt: new Date().toISOString(),
  };

  const posts = loadPosts();
  savePosts([post, ...posts]);

  const fb = getFirebaseServices();
  if (fb) {
    try {
      const { authorEmail: _omitPii, ...publicPost } = post;
      void _omitPii;
      await setDoc(doc(fb.db, "posts", post.id), stripUndefined(publicPost as Record<string, unknown>));
    } catch {
      // keep local copy smoothly
    }
  }

  return post;
}

export async function toggleLikePost(postId: string, username: string): Promise<void> {
  const posts = loadPosts();
  const target = posts.find((p) => p.id === postId);
  if (!target) return;
  const already = target.likedBy.includes(username);
  const nextLikedBy = already
    ? target.likedBy.filter((u) => u !== username)
    : [...target.likedBy, username];
  const nextLikesCount = Math.max(0, target.likesCount + (already ? -1 : 1));

  savePosts(
    posts.map((p) =>
      p.id === postId ? { ...p, likedBy: nextLikedBy, likesCount: nextLikesCount } : p
    )
  );

  const fb = getFirebaseServices();
  if (fb) {
    try {
      await updateDoc(doc(fb.db, "posts", postId), {
        likedBy: already ? arrayRemove(username) : arrayUnion(username),
        likesCount: nextLikesCount,
      });
    } catch {
      // ignore
    }
  }
}

export async function addCommentToPost(
  postId: string,
  author: CommunityMember,
  text: string
): Promise<void> {
  const clean = text.trim();
  if (!clean) return;
  const comment: CommunityComment = {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    authorUid: author.uid,
    authorUsername: author.username,
    authorName: author.displayName,
    authorAvatar: author.avatarUrl,
    authorIsAdmin: author.isAdmin,
    text: clean,
    createdAt: new Date().toISOString(),
  };

  const posts = loadPosts();
  savePosts(
    posts.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p))
  );

  const fb = getFirebaseServices();
  if (fb) {
    try {
      await setDoc(doc(fb.db, "posts", postId, "comments", comment.id), comment);
    } catch {
      // ignore
    }
  }
}

export async function deleteCommunityPost(postId: string, actor: CommunityMember): Promise<boolean> {
  const posts = loadPosts();
  const target = posts.find((p) => p.id === postId);
  if (!target) return false;
  if (!actor.isAdmin && target.authorUsername.toLowerCase() !== actor.username.toLowerCase()) {
    return false;
  }
  savePosts(posts.filter((p) => p.id !== postId));

  const fb = getFirebaseServices();
  if (fb) {
    try {
      await deleteDoc(doc(fb.db, "posts", postId));
    } catch {
      // ignore
    }
  }
  return true;
}

/* ============================================================================
   FRIENDSHIP & FRIEND REQUESTS ENGINE
   ============================================================================ */
export type FriendshipStatus = "self" | "friends" | "outgoing_pending" | "incoming_pending" | "none";

export function getFriendshipStatus(
  currentUsername: string | null | undefined,
  targetUsername: string
): FriendshipStatus {
  if (!currentUsername) return "none";
  const me = currentUsername.toLowerCase();
  const them = targetUsername.toLowerCase();
  if (me === them) return "self";

  const members = loadMembers();
  const myMember = members.find((m) => m.username.toLowerCase() === me);
  if (myMember?.friends.some((f) => f.toLowerCase() === them)) {
    return "friends";
  }

  const reqs = loadFriendRequests();
  const outgoing = reqs.find(
    (r) => r.status === "pending" && r.fromUsername.toLowerCase() === me && r.toUsername.toLowerCase() === them
  );
  if (outgoing) return "outgoing_pending";

  const incoming = reqs.find(
    (r) => r.status === "pending" && r.fromUsername.toLowerCase() === them && r.toUsername.toLowerCase() === me
  );
  if (incoming) return "incoming_pending";

  return "none";
}

export function sendFriendRequest(fromUsername: string, toUsername: string): void {
  if (fromUsername.toLowerCase() === toUsername.toLowerCase()) return;
  const status = getFriendshipStatus(fromUsername, toUsername);
  if (status === "friends" || status === "outgoing_pending") return;

  if (status === "incoming_pending") {
    acceptFriendRequest(toUsername, fromUsername);
    return;
  }

  const reqs = loadFriendRequests();
  const nextReq: FriendRequestRecord = {
    id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fromUsername,
    toUsername,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  saveFriendRequests([nextReq, ...reqs]);
}

export function acceptFriendRequest(fromUsername: string, toUsername: string): void {
  const fromL = fromUsername.toLowerCase();
  const toL = toUsername.toLowerCase();

  const members = loadMembers().map((m) => {
    const u = m.username.toLowerCase();
    if (u === fromL && !m.friends.some((f) => f.toLowerCase() === toL)) {
      return { ...m, friends: [toUsername, ...m.friends] };
    }
    if (u === toL && !m.friends.some((f) => f.toLowerCase() === fromL)) {
      return { ...m, friends: [fromUsername, ...m.friends] };
    }
    return m;
  });
  saveMembers(members);

  const reqs = loadFriendRequests().filter(
    (r) =>
      !(
        (r.fromUsername.toLowerCase() === fromL && r.toUsername.toLowerCase() === toL) ||
        (r.fromUsername.toLowerCase() === toL && r.toUsername.toLowerCase() === fromL)
      )
  );
  saveFriendRequests(reqs);
}

export function declineOrCancelFriendRequest(userA: string, userB: string): void {
  const a = userA.toLowerCase();
  const b = userB.toLowerCase();
  const reqs = loadFriendRequests().filter(
    (r) =>
      !(
        (r.fromUsername.toLowerCase() === a && r.toUsername.toLowerCase() === b) ||
        (r.fromUsername.toLowerCase() === b && r.toUsername.toLowerCase() === a)
      )
  );
  saveFriendRequests(reqs);
}

export function removeFriend(userA: string, userB: string): void {
  const a = userA.toLowerCase();
  const b = userB.toLowerCase();
  const members = loadMembers().map((m) => {
    const u = m.username.toLowerCase();
    if (u === a) return { ...m, friends: m.friends.filter((f) => f.toLowerCase() !== b) };
    if (u === b) return { ...m, friends: m.friends.filter((f) => f.toLowerCase() !== a) };
    return m;
  });
  saveMembers(members);
}
