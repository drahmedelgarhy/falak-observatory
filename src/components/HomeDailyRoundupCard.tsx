"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ARTICLE_IMAGE_LIBRARY, getPublishingWindow } from "@/lib/abrag-config";
import { buildDailyRoundupArticle } from "@/lib/free-article-engine";
import { assetPath } from "@/lib/asset-path";

interface HomeDailyRoundupCardProps {
  initialDateIso: string;
}

export function HomeDailyRoundupCard({ initialDateIso }: HomeDailyRoundupCardProps) {
  const [dateIso, setDateIso] = useState(initialDateIso);
  const [isTomorrow, setIsTomorrow] = useState(false);

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    setDateIso(win.activeHeadlineDateIso);
    setIsTomorrow(win.isTomorrowPublished);
  }, []);

  const roundup = buildDailyRoundupArticle(dateIso);

  return (
    <Link href="/daily-horoscopes" className="editorial-pane" style={{ padding: 0, display: "block", overflow: "hidden" }}>
      <div className="photo-frame" style={{ height: "100%", minHeight: "420px", border: "none" }}>
        <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt={roundup.titleAr} />
        <div className="photo-overlay-caption">
          <span className="tag-pill tag-pill-gold" style={{ width: "fit-content", marginBottom: "0.75rem" }}>
            {isTomorrow ? "إصدار الساعة 10 مساءً" : `نشرة اليوم · ${roundup.dateArabic}`} · {roundup.wordCount} كلمة
          </span>
          <h3 className="font-serif" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2.15rem)", lineHeight: 1.32, color: "#fff" }}>
            {roundup.titleAr}
          </h3>
          <p style={{ fontSize: "0.88rem", opacity: 0.9, marginTop: "0.55rem", maxWidth: "56ch", color: "#e5ecf7" }}>
            {roundup.quickAnswerAr}
          </p>
        </div>
      </div>
    </Link>
  );
}
