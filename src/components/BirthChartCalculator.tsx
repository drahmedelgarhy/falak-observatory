"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import {
  getChineseZodiac,
  getLifePathNumber,
  getRisingSign,
  getSunSignFromDate,
} from "@/lib/astronomy";
import { getSignBySlug } from "@/data/zodiac";

const ARAB_CITIES = [
  { name: "القاهرة", tz: 2 },
  { name: "الرياض", tz: 3 },
  { name: "دبي / أبوظبي", tz: 4 },
  { name: "عمّان / دمشق / بيروت", tz: 3 },
  { name: "بغداد / الكويت / الدوحة", tz: 3 },
  { name: "الدار البيضاء / الرباط", tz: 1 },
  { name: "الجزائر / تونس", tz: 1 },
];

export function BirthChartCalculator() {
  const [birthDate, setBirthDate] = useState("1995-08-12");
  const [birthHour, setBirthHour] = useState(10);
  const [cityTz, setCityTz] = useState(3);

  const computed = useMemo(() => {
    const parts = birthDate.split("-").map(Number);
    const year = parts[0] || 1995;
    const month = parts[1] || 8;
    const day = parts[2] || 12;

    const sun = getSunSignFromDate(month, day);
    const rising = getRisingSign(sun.index, birthHour, cityTz);
    const chinese = getChineseZodiac(year);
    const lifePath = getLifePathNumber(year, month, day);
    const sunObj = getSignBySlug(sun.slug)!;
    const risingObj = getSignBySlug(rising.slug)!;
    const mmdd = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    return { sunObj, risingObj, chinese, lifePath, mmdd };
  }, [birthDate, birthHour, cityTz]);

  return (
    <div className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
      <div className="editorial-pane">
        <span className="eyebrow">
          <Compass size={14} />
          حاسبة الخريطة الفلكية الكاملة
        </span>
        <h2 className="font-serif" style={{ fontSize: "2rem" }}>
          اعرف برجك الشمسي، البرج الطالع، والبرج الصيني
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
          أدخل تاريخ وساعة ميلادك لاستخراج خريطتك الشخصية الفورية مع رقم مسار الحياة ورابط موسوعة يوم ميلادك الخاص.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
              تاريخ الميلاد (ميلادي)
            </label>
            <input
              type="date"
              id="birth-date-input"
              className="arch-input"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                ساعة الميلاد التقريبية ({String(birthHour).padStart(2, "0")}:00)
              </label>
              <select
                className="arch-select"
                value={birthHour}
                onChange={(e) => setBirthHour(Number(e.target.value))}
              >
                {Array.from({ length: 24 }).map((_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")}:00 {h < 12 ? "صباحاً" : "مساءً"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                المنطقة الزمنية / المدينة
              </label>
              <select
                className="arch-select"
                value={cityTz}
                onChange={(e) => setCityTz(Number(e.target.value))}
              >
                {ARAB_CITIES.map((c) => (
                  <option key={c.name} value={c.tz}>
                    {c.name} (UTC+{c.tz})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Dossier */}
      <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
          <div style={{ padding: "1.1rem", border: "1px solid var(--hairline-strong)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--gold)" }}>البرج الشمسي (الجوهر)</div>
            <div className="font-serif" style={{ fontSize: "1.55rem", fontWeight: 700, marginTop: "0.25rem" }}>
              {computed.sunObj.symbol} {computed.sunObj.fullNameAr}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
              العنصر: {computed.sunObj.element} · الحاكم: {computed.sunObj.rulingPlanetAr}
            </div>
          </div>

          <div style={{ padding: "1.1rem", border: "1px solid var(--hairline-strong)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--gold)" }}>البرج الطالع (الحضور الأول)</div>
            <div className="font-serif" style={{ fontSize: "1.55rem", fontWeight: 700, marginTop: "0.25rem" }}>
              {computed.risingObj.symbol} {computed.risingObj.fullNameAr}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
              طاقة الانطباع الخارجي والجاذبية
            </div>
          </div>

          <div style={{ padding: "1.1rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--gold)" }}>البرج الصيني</div>
            <div className="font-serif" style={{ fontSize: "1.35rem", fontWeight: 700, marginTop: "0.2rem" }}>
              {computed.chinese.animalAr} ({computed.chinese.elementAr})
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", marginTop: "0.25rem" }}>
              {computed.chinese.traitSummaryAr}
            </div>
          </div>

          <div style={{ padding: "1.1rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--gold)" }}>رقم مسار الحياة</div>
            <div className="font-serif" style={{ fontSize: "1.55rem", fontWeight: 700, color: "var(--gold)", marginTop: "0.15rem" }}>
              {computed.lifePath.number}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", marginTop: "0.25rem" }}>
              {computed.lifePath.meaningAr}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", paddingTop: "1rem", borderTop: "1px solid var(--hairline)" }}>
          <Link href={`/horoscope/${computed.sunObj.slug}`} className="btn-primary">
            <span>اقرأ حظك اليوم لـ {computed.sunObj.fullNameAr}</span>
            <ArrowLeft size={15} />
          </Link>
          <Link href={`/birthdays/${computed.mmdd}`} className="btn-outline">
            ملف مواليد يوم ميلادك ({computed.mmdd})
          </Link>
        </div>
      </div>
    </div>
  );
}
