"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calendar, Clock, Heart, User } from "lucide-react";
import { getPublishingWindow } from "@/lib/abrag-config";

interface SignHeroDailyActionsProps {
  signSlug: string;
  signFullNameAr: string;
  initialTodayIso: string;
  initialTomorrowIso: string;
  initialTodayArabic: string;
  initialTomorrowArabic: string;
  initialIsTomorrowPublished: boolean;
}

export function SignHeroDailyActions({
  signSlug,
  signFullNameAr,
  initialTodayIso,
  initialTomorrowIso,
  initialTodayArabic,
  initialTomorrowArabic,
  initialIsTomorrowPublished,
}: SignHeroDailyActionsProps) {
  const [dates, setDates] = useState({
    todayIso: initialTodayIso,
    tomorrowIso: initialTomorrowIso,
    todayArabic: initialTodayArabic,
    tomorrowArabic: initialTomorrowArabic,
    isTomorrowPublished: initialIsTomorrowPublished,
  });

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    setDates({
      todayIso: win.todayIso,
      tomorrowIso: win.tomorrowIso,
      todayArabic: win.todayArabic,
      tomorrowArabic: win.tomorrowArabic,
      isTomorrowPublished: win.isTomorrowPublished,
    });
  }, []);

  const dailyHubHref = `/daily-horoscopes/${signSlug}`;
  const tomorrowHubHref = `/daily-horoscopes/${signSlug}?day=tomorrow`;
  const todayDatedArticleHref = `/articles/daily-${signSlug}-${dates.todayIso}`;

  return (
    <div
      style={{
        marginTop: "1.25rem",
        padding: "1rem 1.15rem",
        borderRadius: "16px",
        border: "1px solid var(--hairline-strong)",
        background: "linear-gradient(135deg, rgba(212,175,106,0.10) 0%, rgba(212,175,106,0.03) 100%)",
        display: "flex",
        flexDirection: "column",
        gap: "0.85rem",
      }}
      aria-label={`روابط حظك اليوم السريعة لـ ${signFullNameAr}`}
    >
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Link
          href={dailyHubHref}
          className="btn-primary"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.55rem",
            padding: "0.72rem 1.25rem",
            fontSize: "0.94rem",
            fontWeight: 700,
          }}
        >
          <Calendar size={16} />
          <span>اعرف حظك اليوم لـ {signFullNameAr}</span>
          <span
            style={{
              fontSize: "0.74rem",
              opacity: 0.88,
              fontWeight: 600,
              paddingInlineStart: "0.45rem",
              borderInlineStart: "1px solid rgba(0,0,0,0.22)",
            }}
          >
            {dates.todayArabic}
          </span>
          <ArrowLeft size={15} />
        </Link>

        <Link
          href={tomorrowHubHref}
          className="btn-outline"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.68rem 1.05rem",
            fontSize: "0.86rem",
          }}
        >
          <Clock size={15} />
          <span>
            {dates.isTomorrowPublished
              ? `حظك غداً (منشور الآن) · ${dates.tomorrowArabic}`
              : `حظك غداً · ${dates.tomorrowArabic}`}
          </span>
        </Link>
      </div>

      <div
        style={{
          display: "flex",
          gap: "0.45rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Link
          href={todayDatedArticleHref}
          className="tag-pill"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", textDecoration: "none" }}
        >
          <Calendar size={12} />
          <span>مقالة اليوم المؤرّخة</span>
        </Link>
        <a
          href="#compatibility"
          className="tag-pill"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", textDecoration: "none" }}
        >
          <Heart size={12} />
          <span>توافق {signFullNameAr}</span>
        </a>
        <a
          href="#psychology-traits"
          className="tag-pill"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", textDecoration: "none" }}
        >
          <BookOpen size={12} />
          <span>الصفات والعيوب</span>
        </a>
        <a
          href="#gender-profiles"
          className="tag-pill"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", textDecoration: "none" }}
        >
          <User size={12} />
          <span>الرجل والمرأة</span>
        </a>
      </div>
    </div>
  );
}
