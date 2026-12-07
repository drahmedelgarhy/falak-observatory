"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { isBookmarked, toggleBookmark } from "@/lib/user-store";
import { triggerHaptic } from "@/lib/native-bridge";

export function BookmarkButton({
  href,
  title,
  category,
}: {
  href: string;
  title: string;
  category: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isBookmarked(href));
  }, [href]);

  const handleToggle = async () => {
    await triggerHaptic("light");
    const res = toggleBookmark({ href, title, category });
    setSaved(res.saved);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`pin-btn${saved ? " pinned" : ""}`}
      aria-label={saved ? "إزالة من المفضلات" : "حفظ في المفضلات للوصول بدون إنترنت"}
    >
      {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
      <span>{saved ? "محفوظ في مفضلاتي" : "حفظ بدون إنترنت"}</span>
    </button>
  );
}
