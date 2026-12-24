"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Share2 } from "lucide-react";
import { shareContent, triggerHaptic } from "@/lib/native-bridge";
import { NativeAdSlot } from "./NativeAdSlot";

interface SignSegmentedNavProps {
  signSlug: string;
  signFullNameAr: string;
  shareUrl: string;
}

export type SignSegmentId = "all" | "daily" | "traits" | "love" | "compatibility" | "faqs";

const SEGMENTS: Array<{ id: SignSegmentId; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "daily", label: "حظك اليوم" },
  { id: "traits", label: "الصفات" },
  { id: "love", label: "الحب" },
  { id: "compatibility", label: "التوافق" },
  { id: "faqs", label: "الأسئلة" },
];

export function SignSegmentedNav({
  signSlug,
  signFullNameAr,
  shareUrl,
}: SignSegmentedNavProps) {
  const router = useRouter();
  const [active, setActive] = useState<SignSegmentId>("all");

  useEffect(() => {
    const shell = document.getElementById("sign-dossier-shell");
    if (shell) {
      shell.setAttribute("data-sign-tab", active);
    }
    return () => {
      if (shell) shell.removeAttribute("data-sign-tab");
    };
  }, [active]);

  const handleSelect = (id: SignSegmentId) => {
    void triggerHaptic("light");
    setActive(id);
    if (typeof window !== "undefined") {
      if (window.innerWidth <= 1024) {
        // On mobile/native app, tab filtering brings the chosen section right under the segmented bar
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (id !== "all") {
        const targetMap: Record<Exclude<SignSegmentId, "all">, string> = {
          daily: "daily-horoscope",
          traits: "identity-facts",
          love: "love-relationships",
          compatibility: "compatibility",
          faqs: "faqs",
        };
        const el = document.getElementById(targetMap[id]);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 40);
        }
      }
    }
  };

  const handleBack = () => {
    void triggerHaptic("light");
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/daily-horoscopes");
    }
  };

  const handleShare = () => {
    void shareContent({
      title: `${signFullNameAr} — الدليل الشامل وحظك اليوم | أبراج نت`,
      text: `اكتشف صفات وتوافق وحظك اليوم لـ ${signFullNameAr} على تطبيق أبراج نت`,
      url: shareUrl,
    });
  };

  return (
    <>
      {/* Translucent iOS Top Header (Mobile & Native App) */}
      <div className="ios-sign-topbar" role="region" aria-label={`شريط ${signFullNameAr}`}>
        <button type="button" className="ios-reader-icon-btn" onClick={handleBack} aria-label="رجوع">
          <ChevronRight size={19} strokeWidth={2.2} />
        </button>
        <span className="ios-sign-topbar-title">{signFullNameAr}</span>
        <button
          type="button"
          className="ios-reader-icon-btn"
          onClick={handleShare}
          aria-label={`مشاركة ${signFullNameAr}`}
          data-sign={signSlug}
        >
          <Share2 size={15} />
        </button>
      </div>

      {/* Sleek iOS Segmented Control Pill Bar */}
      <div className="ios-segmented-wrap" role="tablist" aria-label={`أقسام ${signFullNameAr}`}>
        <div className="ios-segmented-track">
          {SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              type="button"
              role="tab"
              aria-selected={active === seg.id}
              className={`ios-segmented-pill${active === seg.id ? " is-active" : ""}`}
              onClick={() => handleSelect(seg.id)}
            >
              {seg.label}
            </button>
          ))}
        </div>
      </div>

      <div className="native-ad-page-band">
        <NativeAdSlot slotKey="sign-top" size="small" />
      </div>
    </>
  );
}
