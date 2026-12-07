"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BookMarked, Crown, Flame, Plus, Settings, Trash2 } from "lucide-react";
import {
  DEFAULT_PROFILE,
  JournalEntry,
  SavedBookmark,
  UserProfile,
  addJournalEntry,
  deleteJournalEntry,
  loadBookmarks,
  loadJournalEntries,
  loadUserProfile,
  toggleBookmark,
} from "@/lib/user-store";
import { getSignBySlug } from "@/data/zodiac";
import { subscribeDailyHoroscopePush, triggerHaptic } from "@/lib/native-bridge";

export function ProfileDashboard() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);

  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");
  const [entryType, setEntryType] = useState<"dream" | "coffee" | "note">("dream");
  const [toast, setToast] = useState<string | null>(null);

  const syncAll = () => {
    setProfile(loadUserProfile());
    setJournal(loadJournalEntries());
    setBookmarks(loadBookmarks());
  };

  useEffect(() => {
    syncAll();
    window.addEventListener("abrag:profile-updated", syncAll);
    window.addEventListener("abrag:journal-updated", syncAll);
    window.addEventListener("abrag:bookmarks-updated", syncAll);
    return () => {
      window.removeEventListener("abrag:profile-updated", syncAll);
      window.removeEventListener("abrag:journal-updated", syncAll);
      window.removeEventListener("abrag:bookmarks-updated", syncAll);
    };
  }, []);

  const sun = getSignBySlug(profile.sunSignSlug);
  const rising = getSignBySlug(profile.risingSignSlug);

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryTitle.trim() || !entryContent.trim()) return;
    await triggerHaptic("light");
    addJournalEntry({
      type: entryType,
      title: entryTitle.trim(),
      content: entryContent.trim(),
    });
    setEntryTitle("");
    setEntryContent("");
    setToast("تم حفظ التدوينة محلياً على جهازك (تعمل بدون إنترنت).");
    setTimeout(() => setToast(null), 3000);
  };

  const handleToggleNotify = async () => {
    const res = await subscribeDailyHoroscopePush(profile.sunSignSlug, profile.notifyHour || 8);
    setToast(res.messageAr);
    setTimeout(() => setToast(null), 3500);
  };

  const handleEditProfile = () => {
    window.dispatchEvent(new CustomEvent("abrag:open-onboarding"));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {toast && (
        <div
          style={{
            border: "1px solid var(--gold)",
            background: "var(--gold-soft)",
            padding: "0.9rem 1.25rem",
            fontSize: "0.88rem",
            color: "var(--ink-primary)",
          }}
        >
          {toast}
        </div>
      )}

      {/* Personal Astrological Identity Card */}
      <div className="editorial-split-2" style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">بطاقتك الفلكية الشخصية · OFFLINE PROFILE</span>
              <h1 className="font-serif" style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.7rem)", marginTop: "0.3rem" }}>
                {profile.name ? `أهلاً بك يا ${profile.name}` : "ملفك الشخصي في أبراج"}
              </h1>
            </div>
            {profile.isVip && (
              <span className="tag-pill tag-pill-gold">
                <Crown size={13} /> عضو VIP بلس
              </span>
            )}
          </div>

          <div className="hairline-grid-3" style={{ marginTop: "0.5rem" }}>
            <div className="hairline-cell">
              <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>البرج الشمسي</span>
              <strong className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
                {sun?.symbol} {sun?.fullNameAr}
              </strong>
            </div>
            <div className="hairline-cell">
              <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>البرج الطالع</span>
              <strong className="font-serif" style={{ fontSize: "1.3rem" }}>
                {rising?.symbol} {rising?.fullNameAr}
              </strong>
            </div>
            <div className="hairline-cell">
              <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>سلسلة الحضور</span>
              <strong className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                <Flame size={17} /> {profile.streakDays} {profile.streakDays === 1 ? "يوم" : "أيام"}
              </strong>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
            <button type="button" className="btn-primary btn-sm" onClick={handleEditProfile}>
              <Settings size={14} />
              <span>تعديل الاسم وتاريخ الميلاد</span>
            </button>
            <button type="button" className="btn-outline btn-sm" onClick={handleToggleNotify}>
              <Bell size={14} />
              <span>
                {profile.notificationsEnabled
                  ? `التنبيه الصباحي مفعّل (${String(profile.notifyHour).padStart(2, "0")}:00)`
                  : "تفعيل إشعار حظك اليوم الصباحي"}
              </span>
            </button>
            <Link href="/vip" className="btn-outline btn-sm">
              <Crown size={14} />
              <span>{profile.isVip ? "إدارة باقة VIP" : "الترقية لباقة VIP"}</span>
            </Link>
          </div>
        </div>

        {/* Add Offline Dream / Reading Journal Entry */}
        <div className="editorial-pane">
          <span className="eyebrow">دفتر الأحلام والقراءات الشخصي (بدون إنترنت)</span>
          <form onSubmit={handleAddJournal} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "0.65rem" }}>
              <input
                type="text"
                className="arch-input"
                placeholder="عنوان الحلم أو الملاحظة (مثال: حلم البحر والمطر)"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
              />
              <select
                className="arch-select"
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as typeof entryType)}
              >
                <option value="dream">حلم</option>
                <option value="coffee">فنجان</option>
                <option value="note">ملاحظة</option>
              </select>
            </div>
            <textarea
              className="arch-textarea"
              style={{ minHeight: "88px" }}
              placeholder="دوّن تفاصيل حلمك فور الاستيقاظ أو خلاصة قراءة فنجانك لتعود إليها في أي وقت حتى دون إنترنت..."
              value={entryContent}
              onChange={(e) => setEntryContent(e.target.value)}
            />
            <button type="submit" className="btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>حفظ في دفتري الشخصي</span>
            </button>
          </form>
        </div>
      </div>

      {/* Saved Journal Entries + Saved Bookmarks */}
      <div className="editorial-split-2" style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <span className="eyebrow">تدويناتك المحفوظة ({journal.length})</span>
          {journal.length === 0 ? (
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              دفترك فارغ حالياً. أضف أول حلم أو احفظ بطاقة «رسالة اليوم» لتظهر هنا وتبقى متاحة دون إنترنت.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {journal.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: "1px solid var(--hairline)",
                    background: "var(--bg-canvas)",
                    padding: "1rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <strong className="font-serif" style={{ fontSize: "1.15rem", color: "var(--gold)" }}>
                      {item.title}
                    </strong>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: "30px", height: "30px" }}
                      onClick={() => deleteJournalEntry(item.id)}
                      aria-label="حذف"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginTop: "0.4rem" }}>
                    {item.content}
                  </p>
                  {item.summary && (
                    <p style={{ fontSize: "0.8rem", color: "var(--gold)", marginTop: "0.35rem" }}>
                      «{item.summary}»
                    </p>
                  )}
                  <div style={{ fontSize: "0.7rem", color: "var(--ink-muted)", marginTop: "0.45rem" }}>
                    {item.createdAt.slice(0, 10)} · محفوظ محلياً على جهازك
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="editorial-pane">
          <span className="eyebrow">
            <BookMarked size={13} />
            المفضلات المحفوظة للوصول السريع ({bookmarks.length})
          </span>
          {bookmarks.length === 0 ? (
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              اضغط زر «حفظ بدون إنترنت» في أي صفحة برج أو حلم أو توافق ليظهر هنا فوراً.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {bookmarks.map((bm) => (
                <div
                  key={bm.href}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.75rem",
                    paddingBlock: "0.75rem",
                    borderBottom: "1px solid var(--hairline)",
                  }}
                >
                  <Link href={bm.href} style={{ flex: 1 }}>
                    <span className="tag-pill tag-pill-gold" style={{ marginBottom: "0.25rem" }}>
                      {bm.category}
                    </span>
                    <div style={{ fontSize: "0.92rem", fontWeight: 600 }}>{bm.title}</div>
                  </Link>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: "30px", height: "30px" }}
                    onClick={() => toggleBookmark({ href: bm.href, title: bm.title, category: bm.category })}
                    aria-label="إزالة من المفضلات"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
