"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ChevronRight, Share2 } from "lucide-react";
import { isBookmarked, toggleBookmark } from "@/lib/user-store";
import { shareContent, triggerHaptic } from "@/lib/native-bridge";
import { NativeAdSlot } from "./NativeAdSlot";

interface ProArticleReaderBarProps {
  title: string;
  categoryLabel: string;
  href: string;
  fallbackBackHref?: string;
  shareUrl?: string;
}

const FONT_SCALES = [1, 1.12, 1.24] as const;
const FONT_STORAGE_KEY = "abrag_reader_font_scale_idx";

export function ProArticleReaderBar({
  title,
  categoryLabel,
  href,
  fallbackBackHref = "/articles",
  shareUrl,
}: ProArticleReaderBarProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [saved, setSaved] = useState(false);
  const [scaleIdx, setScaleIdx] = useState(0);

  useEffect(() => {
    setSaved(isBookmarked(href));
    try {
      const stored = Number(localStorage.getItem(FONT_STORAGE_KEY) || "0");
      if (stored >= 0 && stored < FONT_SCALES.length) {
        setScaleIdx(stored);
        document.documentElement.style.setProperty(
          "--reader-font-scale",
          String(FONT_SCALES[stored])
        );
      }
    } catch {
      // ignore
    }

    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      setScrolledPastHero(scrollTop > 130);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.documentElement.style.removeProperty("--reader-font-scale");
    };
  }, [href]);

  const handleBack = () => {
    void triggerHaptic("light");
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackBackHref);
    }
  };

  const handleCycleFont = () => {
    void triggerHaptic("light");
    const nextIdx = (scaleIdx + 1) % FONT_SCALES.length;
    setScaleIdx(nextIdx);
    const val = FONT_SCALES[nextIdx];
    document.documentElement.style.setProperty("--reader-font-scale", String(val));
    try {
      localStorage.setItem(FONT_STORAGE_KEY, String(nextIdx));
    } catch {
      // ignore
    }
  };

  const handleToggleBookmark = () => {
    void triggerHaptic("medium");
    const res = toggleBookmark({ href, title, category: categoryLabel });
    setSaved(res.saved);
  };

  const handleShare = () => {
    void shareContent({
      title,
      text: `${title} — أبراج نت`,
      url: shareUrl || (typeof window !== "undefined" ? window.location.href : undefined),
    });
  };

  return (
    <>
      <div className="ios-reader-bar" role="region" aria-label="شريط قراءة المقال">
        <div className="ios-reader-bar-inner">
          <button
            type="button"
            className="ios-reader-back"
            onClick={handleBack}
            aria-label="رجوع"
          >
            <ChevronRight size={19} strokeWidth={2.2} />
            <span>رجوع</span>
          </button>

          <div className={`ios-reader-title-slot${scrolledPastHero ? " is-article" : ""}`}>
            <span className="ios-reader-bar-title">
              {scrolledPastHero ? title : categoryLabel || "مجلة أبراج"}
            </span>
          </div>

          <div className="ios-reader-actions">
            <button
              type="button"
              className={`ios-reader-icon-btn${scaleIdx > 0 ? " is-active" : ""}`}
              onClick={handleCycleFont}
              aria-label="تغيير حجم الخط"
              title="تغيير حجم الخط"
            >
              <span style={{ fontSize: "0.78rem", fontWeight: 800, lineHeight: 1 }}>
                {scaleIdx === 0 ? "أ+" : scaleIdx === 1 ? "أ++" : "أ"}
              </span>
            </button>

            <button
              type="button"
              className={`ios-reader-icon-btn${saved ? " is-active" : ""}`}
              onClick={handleToggleBookmark}
              aria-label={saved ? "إزالة من المحفوظات" : "حفظ المقال"}
              title={saved ? "محفوظ في ملفك" : "حفظ للقراءة لاحقاً"}
            >
              <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
            </button>

            <button
              type="button"
              className="ios-reader-icon-btn"
              onClick={handleShare}
              aria-label="مشاركة المقال"
              title="مشاركة"
            >
              <Share2 size={15} />
            </button>
          </div>
        </div>

        <div className="ios-reader-progress-track" aria-hidden="true">
          <div
            className="ios-reader-progress-fill"
            style={{ width: `${progress.toFixed(1)}%` }}
          />
        </div>
      </div>

      <div className="native-ad-page-band">
        <NativeAdSlot slotKey="reader-top" size="small" />
      </div>
    </>
  );
}
