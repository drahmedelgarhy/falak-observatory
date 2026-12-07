"use client";

/**
 * Offline-First Personal Profile, Dream/Coffee Journal, Bookmarks & Daily Streak Store
 * Persists cleanly in localStorage so the Android Capacitor APK works 100% offline.
 */

export interface UserProfile {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthHour: number;
  cityTz: number;
  sunSignSlug: string;
  risingSignSlug: string;
  chineseSignAr: string;
  onboarded: boolean;
  notifyHour: number;
  notificationsEnabled: boolean;
  isVip: boolean;
  streakDays: number;
  lastVisitDate: string; // YYYY-MM-DD
  bonusReadingsUnlocked: number;
}

export interface JournalEntry {
  id: string;
  type: "dream" | "coffee" | "oracle" | "note";
  title: string;
  content: string;
  summary?: string;
  createdAt: string;
}

export interface SavedBookmark {
  href: string;
  title: string;
  category: string;
  savedAt: string;
}

const PROFILE_KEY = "abrag_user_profile_v1";
const JOURNAL_KEY = "abrag_journal_entries_v1";
const BOOKMARKS_KEY = "abrag_saved_bookmarks_v1";

export const DEFAULT_PROFILE: UserProfile = {
  name: "",
  birthDate: "1995-08-12",
  birthHour: 10,
  cityTz: 3,
  sunSignSlug: "leo",
  risingSignSlug: "libra",
  chineseSignAr: "الخنزير",
  onboarded: false,
  notifyHour: 8,
  notificationsEnabled: false,
  isVip: false,
  streakDays: 1,
  lastVisitDate: "",
  bonusReadingsUnlocked: 0,
};

export function loadUserProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(patch: Partial<UserProfile>): UserProfile {
  const next = { ...loadUserProfile(), ...patch };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      if (patch.sunSignSlug) {
        localStorage.setItem("falak_pinned_sign", patch.sunSignSlug);
      }
      window.dispatchEvent(new CustomEvent("abrag:profile-updated", { detail: next }));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function recordDailyVisit(): UserProfile {
  const profile = loadUserProfile();
  const today = new Date().toISOString().slice(0, 10);
  if (profile.lastVisitDate === today) return profile;

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak = profile.lastVisitDate === yesterday ? profile.streakDays + 1 : 1;

  return saveUserProfile({
    lastVisitDate: today,
    streakDays: nextStreak,
  });
}

export function loadJournalEntries(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    return raw ? (JSON.parse(raw) as JournalEntry[]) : [];
  } catch {
    return [];
  }
}

export function addJournalEntry(entry: Omit<JournalEntry, "id" | "createdAt">): JournalEntry[] {
  const list = loadJournalEntries();
  const next: JournalEntry[] = [
    {
      ...entry,
      id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    },
    ...list,
  ].slice(0, 100);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("abrag:journal-updated"));
    } catch {
      // ignore
    }
  }
  return next;
}

export function deleteJournalEntry(id: string): JournalEntry[] {
  const next = loadJournalEntries().filter((e) => e.id !== id);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("abrag:journal-updated"));
    } catch {
      // ignore
    }
  }
  return next;
}

export function loadBookmarks(): SavedBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as SavedBookmark[]) : [];
  } catch {
    return [];
  }
}

export function isBookmarked(href: string): boolean {
  return loadBookmarks().some((b) => b.href === href);
}

export function toggleBookmark(item: Omit<SavedBookmark, "savedAt">): { saved: boolean; list: SavedBookmark[] } {
  const list = loadBookmarks();
  const exists = list.some((b) => b.href === item.href);
  const next = exists
    ? list.filter((b) => b.href !== item.href)
    : [{ ...item, savedAt: new Date().toISOString() }, ...list].slice(0, 80);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("abrag:bookmarks-updated"));
    } catch {
      // ignore
    }
  }
  return { saved: !exists, list: next };
}
