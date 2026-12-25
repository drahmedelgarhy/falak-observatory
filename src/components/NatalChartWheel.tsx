"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Compass, Lock, MapPin, Share2, ShieldCheck } from "lucide-react";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import {
  getChineseZodiac,
  getPlanetaryPositions,
  getRisingSign,
  getSunSignFromDate,
} from "@/lib/astronomy";
import { shareContent, triggerHaptic } from "@/lib/native-bridge";
import { trackGaEvent } from "@/lib/analytics";
import { loadUserProfile } from "@/lib/user-store";
import { requestCoinOrAdUnlock } from "./CoinGateModal";
import { NativeAdSlot } from "./NativeAdSlot";
import { ZodiacIcon } from "./ZodiacIcon";

const ARAB_CITIES = [
  { id: "cairo", nameAr: "القاهرة — مصر", tzOffset: 2 },
  { id: "riyadh", nameAr: "الرياض — السعودية", tzOffset: 3 },
  { id: "jeddah", nameAr: "جدة — السعودية", tzOffset: 3 },
  { id: "dubai", nameAr: "دبي — الإمارات", tzOffset: 4 },
  { id: "kuwait", nameAr: "مدينة الكويت — الكويت", tzOffset: 3 },
  { id: "doha", nameAr: "الدوحة — قطر", tzOffset: 3 },
  { id: "amman", nameAr: "عمّان — الأردن", tzOffset: 3 },
  { id: "beirut", nameAr: "بيروت — لبنان", tzOffset: 2 },
  { id: "baghdad", nameAr: "بغداد — العراق", tzOffset: 3 },
  { id: "casablanca", nameAr: "الدار البيضاء — المغرب", tzOffset: 1 },
  { id: "algiers", nameAr: "الجزائر — الجزائر", tzOffset: 1 },
  { id: "tunis", nameAr: "تونس — تونس", tzOffset: 1 },
  { id: "london", nameAr: "لندن — بريطانيا", tzOffset: 0 },
  { id: "newyork", nameAr: "نيويورك — أمريكا", tzOffset: -5 },
] as const;

const HOUSE_NAMES_AR = [
  "البيت الأول (الذات والحضور)",
  "البيت الثاني (الموارد والقيمة)",
  "البيت الثالث (التواصل والأفكار)",
  "البيت الرابع (الجذور والأسرة)",
  "البيت الخامس (الإبداع والبهجة)",
  "البيت السادس (العمل والروتين)",
  "البيت السابع (الشراكات والعلاقات)",
  "البيت الثامن (العمق والتحوّل)",
  "البيت التاسع (المعرفة والآفاق)",
  "البيت العاشر (الطموح والمهنة)",
  "البيت الحادي عشر (الصداقات والمجتمع)",
  "البيت الثاني عشر (التأمل والهدوء)",
];

const ROMAN_HOUSES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const ELEMENT_COLOR_MAP: Record<string, string> = {
  ناري: "#d97706",
  ترابي: "#059669",
  هوائي: "#1456d2",
  مائي: "#4f46e5",
};

const PLANET_SYMBOLS: Record<string, { glyph: string; shortAr: string }> = {
  sun: { glyph: "☉", shortAr: "شمس" },
  moon: { glyph: "☽", shortAr: "قمر" },
  mercury: { glyph: "☿", shortAr: "عطارد" },
  venus: { glyph: "♀", shortAr: "زهرة" },
  mars: { glyph: "♂", shortAr: "مريخ" },
  jupiter: { glyph: "♃", shortAr: "مشتري" },
  saturn: { glyph: "♄", shortAr: "زحل" },
};

const PLANET_INSIGHTS_AR: Record<string, string> = {
  sun: "يمثل الجوهر الأساسي لشخصيتك، مصدر ثقتك، وطريقتك الطبيعية في التعبير عن ذاتك.",
  moon: "يعكس عالمك العاطفي الداخلي، ما يمنحك الطمأنينة، وكيف تستجيب للمواقف اليومية.",
  mercury: "يرمز إلى أسلوب تفكيرك وتواصلك وتعلمك وطريقة تنظيمك للأفكار والقرارات.",
  venus: "يوضح ذوقك الجمالي، قيمك في المودة والانسجام، وما تقدّره في علاقاتك القريبة.",
  mars: "يشير إلى أسلوب مبادرتك، إدارة طاقتك العملية، وطريقتك في مواجهة التحديات.",
  jupiter: "يعبّر عن نظرتك للتوسّع الثقافي والتفاؤل والبحث عن المعنى والنمو الشخصي.",
  saturn: "يرتبط بالانضباط، بناء المهارات طويلة المدى، وتحمل المسؤولية بهدوء وثبات.",
};

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => {
  const period = h < 12 ? "صباحاً" : "مساءً";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { value: h, label: `${h12}:00 ${period}` };
});

interface AspectEdge {
  from: string;
  to: string;
  fromAngle: number;
  toAngle: number;
  typeAr: string;
  color: string;
}

function polarToXY(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export function NatalChartWheel() {
  const [birthDate, setBirthDate] = useState<string>("1995-08-12");
  const [birthHour, setBirthHour] = useState<number>(10);
  const [cityId, setCityId] = useState<string>("cairo");
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>("sun");
  const [deepUnlocked, setDeepUnlocked] = useState<boolean>(false);

  useEffect(() => {
    const p = loadUserProfile();
    if (p.birthDate) setBirthDate(p.birthDate);
  }, []);

  const city = ARAB_CITIES.find((c) => c.id === cityId) || ARAB_CITIES[0];

  const chart = useMemo(() => {
    const parts = birthDate.split("-").map(Number);
    const year = parts[0] || 1995;
    const month = parts[1] || 8;
    const day = parts[2] || 12;

    const sunSign = getSunSignFromDate(month, day);
    const rising = getRisingSign(sunSign.index, birthHour, city.tzOffset);
    const chinese = getChineseZodiac(year);
    const ascLongitude = (rising.index * 30 + ((birthHour % 2) * 15 + 7)) % 360;

    const planetsRaw = getPlanetaryPositions(birthDate);

    // Map ecliptic longitude to SVG wheel angle so Ascendant sits at 180 deg (left / 9 o'clock horizon)
    const toWheelDeg = (lon: number) => ((180 - (lon - ascLongitude)) % 360 + 360) % 360;

    // Anti-overlap radial & angular spreading so planets never collide visually
    const sortedByLon = [...planetsRaw].sort((a, b) => a.longitude - b.longitude);
    const displayAngles: Record<string, number> = {};
    const displayRadii: Record<string, number> = {};
    let clusterStep = 0;
    sortedByLon.forEach((p, idx) => {
      const prev = idx > 0 ? sortedByLon[idx - 1] : null;
      const close = prev && Math.abs(p.longitude - prev.longitude) < 15;
      clusterStep = close ? (clusterStep + 1) % 3 : 0;
      const radiiCycle = [118, 96, 118];
      const angleNudge = close ? (clusterStep === 1 ? -4 : 5) : 0;
      displayAngles[p.id] = (toWheelDeg(p.longitude) + angleNudge + 360) % 360;
      displayRadii[p.id] = radiiCycle[clusterStep];
    });

    const planets = planetsRaw.map((p) => {
      const rel = ((p.longitude - ascLongitude) % 360 + 360) % 360;
      const houseNum = Math.floor(rel / 30) + 1; // 1..12
      const sym = PLANET_SYMBOLS[p.id] || { glyph: "★", shortAr: p.nameAr };
      return {
        ...p,
        glyph: sym.glyph,
        shortAr: sym.shortAr,
        houseNum,
        houseLabelAr: HOUSE_NAMES_AR[houseNum - 1] || HOUSE_NAMES_AR[0],
        wheelDeg: displayAngles[p.id],
        wheelRadius: displayRadii[p.id],
      };
    });

    // Compute major geometric aspects across all 7 planets + Ascendant (AC) & Midheaven (MC)
    const mcLon = (ascLongitude + 270) % 360;
    const aspectNodes = [
      ...planets.map((p) => ({ nameAr: p.nameAr, longitude: p.longitude, wheelDeg: p.wheelDeg })),
      { nameAr: "الطالع AC", longitude: ascLongitude, wheelDeg: 180 },
      { nameAr: "وسط السماء MC", longitude: mcLon, wheelDeg: 270 },
    ];
    const aspects: AspectEdge[] = [];
    for (let i = 0; i < aspectNodes.length; i++) {
      for (let j = i + 1; j < aspectNodes.length; j++) {
        const a = aspectNodes[i];
        const b = aspectNodes[j];
        if (i >= planets.length && j >= planets.length) continue;
        let diff = Math.abs(a.longitude - b.longitude) % 360;
        if (diff > 180) diff = 360 - diff;

        let match: { typeAr: string; color: string } | null = null;
        if (diff <= 10) match = { typeAr: "اقتران (0°)", color: "#d4af6a" };
        else if (Math.abs(diff - 60) <= 7) match = { typeAr: "تسديس (60°)", color: "#3b82f6" };
        else if (Math.abs(diff - 90) <= 8) match = { typeAr: "تربيع (90°)", color: "#f43f5e" };
        else if (Math.abs(diff - 120) <= 8) match = { typeAr: "تثليث (120°)", color: "#10b981" };
        else if (Math.abs(diff - 180) <= 10) match = { typeAr: "مقابلة (180°)", color: "#f59e0b" };

        if (match) {
          aspects.push({
            from: a.nameAr,
            to: b.nameAr,
            fromAngle: a.wheelDeg,
            toAngle: b.wheelDeg,
            typeAr: match.typeAr,
            color: match.color,
          });
        }
      }
    }

    // Element distribution across all 7 planets + Ascendant
    const elCounts: Record<string, number> = { ناري: 0, ترابي: 0, هوائي: 0, مائي: 0 };
    const countSign = (slug: string) => {
      const obj = getSignBySlug(slug);
      if (obj && elCounts[obj.element] !== undefined) elCounts[obj.element] += 1;
    };
    planets.forEach((p) => countSign(p.signSlug));
    countSign(rising.slug);
    const totalCount = Object.values(elCounts).reduce((a, b) => a + b, 0) || 1;
    const elements = Object.entries(elCounts).map(([el, c]) => ({
      el,
      pct: Math.round((c / totalCount) * 100),
      color: ELEMENT_COLOR_MAP[el] || "#1456d2",
    }));

    const mcIndex = (rising.index + 9) % 12;
    const mcSign = ZODIAC_SIGNS[mcIndex];

    return {
      sunSign,
      rising,
      mcSign,
      chinese,
      ascLongitude,
      toWheelDeg,
      planets,
      aspects: aspects.slice(0, 12),
      elements,
      mmdd: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    };
  }, [birthDate, birthHour, city.tzOffset]);

  const activePlanet =
    chart.planets.find((p) => p.id === selectedPlanetId) || chart.planets[0];

  const handleUnlockFullReport = async () => {
    void triggerHaptic("medium");
    const ok = await requestCoinOrAdUnlock("تقرير الخريطة الفلكية الكاملة", "birthchart");
    if (ok) {
      setDeepUnlocked(true);
      trackGaEvent("unlock_birth_chart_report", {
        sun_sign: chart.sunSign.slug,
        rising_sign: chart.rising.slug,
      });
    }
  };

  const handleShareChart = () => {
    void shareContent({
      title: `خريطتي الفلكية الكاملة — برج ${chart.sunSign.nameAr} وطالع ${chart.rising.nameAr}`,
      text: `برجي الشمسي: ${chart.sunSign.nameAr} · طالعي الفلكي: ${chart.rising.nameAr} · القمر في ${chart.planets.find((p) => p.id === "moon")?.signNameAr || ""} — عبر تطبيق أبراج نت`,
      url: "https://abrag.net/birth-chart/",
    });
  };

  const CX = 210;
  const CY = 210;

  return (
    <div className="natal-chart-root">
      {/* 1. BIRTH DATA INPUT CARD */}
      <section className="more-section-card" aria-label="بيانات رسم الخريطة الفلكية">
        <div className="more-card-head">
          <div className="more-card-title-row">
            <span className="celestial-tile-badge is-blue">
              <Compass size={20} />
            </span>
            <div>
              <h2 className="more-card-heading">أدخل بيانات ميلادك لرسم الخريطة الكاملة</h2>
              <p className="more-card-sub">
                تُحسب مواقع الكواكب والبيوت الـ 12 والزوايا الفلكية لحظياً على جهازك (0% تنبؤات مستقبلية)
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ios-reader-icon-btn"
            onClick={handleShareChart}
            aria-label="مشاركة خريطتي الفلكية"
          >
            <Share2 size={15} />
          </button>
        </div>

        <div className="natal-inputs-grid">
          <label className="more-input-field">
            <span>
              <Calendar size={12} style={{ display: "inline", marginInlineEnd: 4 }} />
              تاريخ الميلاد
            </span>
            <input
              type="date"
              className="arch-input"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </label>

          <label className="more-input-field">
            <span>
              <Clock size={12} style={{ display: "inline", marginInlineEnd: 4 }} />
              ساعة الميلاد
            </span>
            <select
              className="arch-select"
              value={birthHour}
              onChange={(e) => setBirthHour(Number(e.target.value))}
            >
              {HOUR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="more-input-field natal-city-col">
            <span>
              <MapPin size={12} style={{ display: "inline", marginInlineEnd: 4 }} />
              المدينة (المنطقة الزمنية)
            </span>
            <select
              className="arch-select"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
            >
              {ARAB_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameAr}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Big Three Summary Badges (Sun · Moon · Rising) */}
        <div className="natal-big3-grid">
          <Link href={`/horoscope/${chart.sunSign.slug}`} className="natal-big3-card">
            <ZodiacIcon slug={chart.sunSign.slug} size={19} variant="badge" />
            <div>
              <span>البرج الشمسي</span>
              <strong>{chart.sunSign.nameAr}</strong>
            </div>
          </Link>

          <Link
            href={`/horoscope/${chart.planets.find((p) => p.id === "moon")?.signSlug || "cancer"}`}
            className="natal-big3-card"
          >
            <ZodiacIcon
              slug={chart.planets.find((p) => p.id === "moon")?.signSlug || "cancer"}
              size={19}
              variant="badge"
            />
            <div>
              <span>البرج القمري</span>
              <strong>{chart.planets.find((p) => p.id === "moon")?.signNameAr}</strong>
            </div>
          </Link>

          <Link href={`/horoscope/${chart.rising.slug}`} className="natal-big3-card is-accent">
            <ZodiacIcon slug={chart.rising.slug} size={19} variant="badge" />
            <div>
              <span>الطالع (AC)</span>
              <strong>{chart.rising.nameAr}</strong>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. FULL INTERACTIVE 360° NATAL BIRTH CHART WHEEL SVG */}
      <section className="natal-wheel-stage" aria-label="دائرة الخريطة الفلكية الكاملة 360 درجة">
        <div className="natal-wheel-header">
          <strong className="natal-wheel-title">الخريطة الفلكية الكاملة (360° · 12 بيتاً)</strong>
          <span className="natal-wheel-sub">
            الطالع AC: {chart.rising.nameAr} · وسط السماء MC: {chart.mcSign.nameAr}
          </span>
        </div>

        <div className="natal-svg-wrap">
          <svg
            viewBox="-22 -22 464 464"
            className="natal-wheel-svg"
            role="img"
            aria-label={`خريطة فلكية كاملة لبرج ${chart.sunSign.nameAr} وطالع ${chart.rising.nameAr}`}
          >
            <defs>
              <radialGradient id="natalCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#164299" stopOpacity="0.54" />
                <stop offset="68%" stopColor="#081a3d" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#040f27" stopOpacity="1" />
              </radialGradient>
            </defs>

            {/* Outer Cosmic Base Disk */}
            <circle cx={CX} cy={CY} r="202" fill="url(#natalCoreGlow)" stroke="#d4af6a" strokeOpacity="0.68" strokeWidth="1.8" />
            {/* 72 Crisp Astronomical Degree Ticks (Every 5°) */}
            {Array.from({ length: 72 }, (_, idx) => {
              const deg = idx * 5;
              const isMajor = idx % 6 === 0;
              const t1 = polarToXY(CX, CY, isMajor ? 194 : 197, deg);
              const t2 = polarToXY(CX, CY, 202, deg);
              return (
                <line
                  key={`tick-${idx}`}
                  x1={t1.x}
                  y1={t1.y}
                  x2={t2.x}
                  y2={t2.y}
                  stroke="#f0d394"
                  strokeOpacity={isMajor ? "0.7" : "0.28"}
                  strokeWidth={isMajor ? "1.3" : "0.75"}
                />
              );
            })}
            {/* Zodiac Outer Ring & Inner Boundary */}
            <circle cx={CX} cy={CY} r="164" fill="none" stroke="#93c5fd" strokeOpacity="0.32" strokeWidth="1.1" />
            {/* Houses Inner Ring */}
            <circle cx={CX} cy={CY} r="134" fill="none" stroke="#d4af6a" strokeOpacity="0.4" strokeWidth="1.1" />
            {/* Aspect Core Circle */}
            <circle cx={CX} cy={CY} r="76" fill="rgba(5, 16, 40, 0.78)" stroke="#93c5fd" strokeOpacity="0.28" strokeWidth="1" />

            {/* 12 Zodiac Sign Segments (30 deg each, rotated accurately to Ascendant!) */}
            {ZODIAC_SIGNS.map((sign, idx) => {
              const startLon = idx * 30;
              const midLon = startLon + 15;
              const startDeg = chart.toWheelDeg(startLon);
              const midDeg = chart.toWheelDeg(midLon);
              const p1 = polarToXY(CX, CY, 164, startDeg);
              const p2 = polarToXY(CX, CY, 202, startDeg);
              const lbl = polarToXY(CX, CY, 183, midDeg);
              const elColor = ELEMENT_COLOR_MAP[sign.element] || "#60a5fa";

              return (
                <g key={sign.slug}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#d4af6a"
                    strokeOpacity="0.42"
                    strokeWidth="1"
                  />
                  <circle cx={lbl.x} cy={lbl.y} r="13" fill={elColor} fillOpacity="0.24" stroke={elColor} strokeOpacity="0.55" strokeWidth="0.9" />
                  <text
                    x={lbl.x}
                    y={lbl.y + 1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#f8fbff"
                    fontSize="8.8"
                    fontWeight="700"
                  >
                    {sign.nameAr}
                  </text>
                </g>
              );
            })}

            {/* 12 House Cusps (I - XII) Anchored to AC (180 deg) */}
            {ROMAN_HOUSES.map((roman, hIdx) => {
              const deg = (180 - hIdx * 30 + 360) % 360;
              const midDeg = (180 - (hIdx * 30 + 15) + 360) % 360;
              const inner = polarToXY(CX, CY, 78, deg);
              const outer = polarToXY(CX, CY, 164, deg);
              const numPos = polarToXY(CX, CY, 149, midDeg);
              const isAxis = hIdx % 3 === 0;
              return (
                <g key={roman}>
                  <line
                    x1={inner.x}
                    y1={inner.y}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isAxis ? "#f0d394" : "#93c5fd"}
                    strokeOpacity={isAxis ? "0.75" : "0.22"}
                    strokeWidth={isAxis ? "1.6" : "0.9"}
                    strokeDasharray={isAxis ? undefined : "2 3"}
                  />
                  <text
                    x={numPos.x}
                    y={numPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#cbdcf7"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {roman}
                  </text>
                </g>
              );
            })}

            {/* Axis Pill Badges Positioned Cleanly Outside the Wheel */}
            <g>
              <rect x="-18" y={CY - 10} width="24" height="20" rx="6" fill="#0d2964" stroke="#f0d394" strokeWidth="1" />
              <text x="-6" y={CY + 0.5} textAnchor="middle" dominantBaseline="central" fill="#f0d394" fontSize="9.5" fontWeight="800">AC</text>

              <rect x="414" y={CY - 10} width="24" height="20" rx="6" fill="#0d2964" stroke="#93c5fd" strokeWidth="1" />
              <text x="426" y={CY + 0.5} textAnchor="middle" dominantBaseline="central" fill="#cbdcf7" fontSize="9.5" fontWeight="800">DC</text>

              <rect x={CX - 13} y="-18" width="26" height="20" rx="6" fill="#0d2964" stroke="#f0d394" strokeWidth="1" />
              <text x={CX} y="-7.5" textAnchor="middle" dominantBaseline="central" fill="#f0d394" fontSize="9.5" fontWeight="800">MC</text>

              <rect x={CX - 12} y="418" width="24" height="20" rx="6" fill="#0d2964" stroke="#93c5fd" strokeWidth="1" />
              <text x={CX} y="428.5" textAnchor="middle" dominantBaseline="central" fill="#cbdcf7" fontSize="9.5" fontWeight="800">IC</text>
            </g>

            {/* Inner Geometric Aspect Lines */}
            {chart.aspects.map((asp, i) => {
              const p1 = polarToXY(CX, CY, 74, asp.fromAngle);
              const p2 = polarToXY(CX, CY, 74, asp.toAngle);
              return (
                <line
                  key={`${asp.from}-${asp.to}-${i}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={asp.color}
                  strokeOpacity="0.82"
                  strokeWidth="1.45"
                />
              );
            })}

            {/* Plotted Planetary Positions (Crisp Astronomical Glyph + Non-Truncated Arabic Name) */}
            {chart.planets.map((planet) => {
              const pos = polarToXY(CX, CY, planet.wheelRadius, planet.wheelDeg);
              const isSelected = planet.id === activePlanet.id;
              return (
                <g
                  key={planet.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    void triggerHaptic("light");
                    setSelectedPlanetId(planet.id);
                  }}
                >
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSelected ? 15.5 : 13}
                    fill={isSelected ? "#f0d394" : "#0b2457"}
                    stroke={isSelected ? "#ffffff" : "#f0d394"}
                    strokeWidth={isSelected ? "2" : "1.25"}
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isSelected ? "#040f27" : "#f7e6bb"}
                    fontSize={isSelected ? "11.5" : "10.5"}
                    fontWeight="800"
                  >
                    {planet.glyph}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 7.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isSelected ? "#040f27" : "#e2eeff"}
                    fontSize="6.2"
                    fontWeight="800"
                  >
                    {planet.shortAr}
                  </text>
                </g>
              );
            })}

            {/* Center Emblem */}
            <circle cx={CX} cy={CY} r="20" fill="#07193f" stroke="#d4af6a" strokeOpacity="0.65" strokeWidth="1.2" />
            <text x={CX} y={CY + 1} textAnchor="middle" dominantBaseline="central" fill="#f0d394" fontSize="9" fontWeight="800">
              أبراج
            </text>
          </svg>
        </div>

        {/* Aspect Color Legend */}
        <div className="natal-aspect-legend">
          <span><i style={{ background: "#d4af6a" }} /> اقتران 0°</span>
          <span><i style={{ background: "#10b981" }} /> تثليث 120°</span>
          <span><i style={{ background: "#3b82f6" }} /> تسديس 60°</span>
          <span><i style={{ background: "#f43f5e" }} /> تربيع 90°</span>
          <span><i style={{ background: "#f59e0b" }} /> مقابلة 180°</span>
        </div>
      </section>

      {/* Native Ad #2 (Middle of Birth Chart Page) */}
      <NativeAdSlot slotKey="page-mid" size="small" />

      {/* 3. INTERACTIVE PLANET INSPECTOR + ELEMENT BALANCE */}
      <section className="more-section-card" aria-label="تفاصيل الكواكب والبيوت في خريطتك">
        <h2 className="more-card-heading">اضغط على أي كوكب لاستعراض موقعه ودلالته</h2>

        <div className="more-signs-rail">
          {chart.planets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`more-sign-chip${p.id === activePlanet.id ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setSelectedPlanetId(p.id);
              }}
            >
              <span>{p.nameAr}</span>
              <span style={{ opacity: 0.78 }}>({p.signNameAr})</span>
            </button>
          ))}
        </div>

        <div className="natal-planet-detail-card">
          <div className="natal-planet-detail-top">
            <ZodiacIcon slug={activePlanet.signSlug} size={22} variant="badge" />
            <div>
              <strong>
                {activePlanet.nameAr} في برج {activePlanet.signNameAr} ({activePlanet.degreeInSign}°)
                {activePlanet.retrograde ? " · حركة تراجعية" : ""}
              </strong>
              <span>{activePlanet.houseLabelAr}</span>
            </div>
          </div>
          <p className="natal-planet-detail-copy">
            {PLANET_INSIGHTS_AR[activePlanet.id] ||
              "يوضح هذا التموضع الفلكي جانباً ثقافياً مميزاً في أسلوب تفاعلك اليومي مع المحيطين."}
          </p>
        </div>

        {/* Element Balance Breakdown */}
        <div className="more-element-bars" style={{ marginTop: "0.2rem" }}>
          <strong style={{ fontSize: "0.86rem", color: "var(--ink-primary)" }}>
            توازن العناصر الأربعة في خريطتك
          </strong>
          {chart.elements.map((row) => (
            <div key={row.el} className="more-el-bar-row">
              <div className="more-el-bar-head">
                <span>العنصر ال{row.el}</span>
                <strong>{row.pct}%</strong>
              </div>
              <div className="ios-compat-bar-track">
                <div
                  className="ios-compat-bar-fill"
                  style={{ width: `${row.pct}%`, background: row.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FULL DEEP REPORT & ASPECTS LIST (COIN / REWARDED INTERSTITIAL / VIP GATE) */}
      <section className="more-section-card" aria-label="التقرير الشامل للبيوت والزوايا الفلكية">
        <div className="more-card-head">
          <div>
            <h2 className="more-card-heading">تقرير الزوايا الفلكية والبيوت الـ 12 الكامل</h2>
            <p className="more-card-sub">
              جدول جميع الكواكب والبيوت والزوايا الهندسية + البرج الصيني ({chart.chinese.animalAr})
            </p>
          </div>
        </div>

        {!deepUnlocked ? (
          <div className="natal-unlock-box">
            <p>
              افتح التحليل التفصيلي الكامل لجميع الكواكب الـ 7 والزوايا الهندسية ({chart.aspects.length} زوايا مكتشفة في خريطتك) عبر العملات أو مشاهدة إعلان بمكافأة أو اشتراك VIP.
            </p>
            <button
              type="button"
              id="natal-unlock-report-btn"
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => void handleUnlockFullReport()}
            >
              <Lock size={15} />
              <span>افتح التقرير الكامل للخريطة الفلكية</span>
            </button>
          </div>
        ) : (
          <div className="natal-full-table">
            {chart.planets.map((p) => (
              <div key={p.id} className="natal-table-row">
                <strong>{p.nameAr}</strong>
                <span>
                  برج {p.signNameAr} ({p.degreeInSign}°)
                </span>
                <span className="natal-house-pill">{p.houseLabelAr.split(" (")[0]}</span>
              </div>
            ))}

            {chart.aspects.length > 0 && (
              <div className="natal-aspects-list">
                <strong style={{ fontSize: "0.84rem", color: "var(--ink-primary)" }}>
                  أبرز الزوايا الهندسية بين كواكبك:
                </strong>
                {chart.aspects.slice(0, 8).map((asp, idx) => (
                  <div key={idx} className="natal-aspect-chip">
                    <span className="natal-aspect-dot" style={{ background: asp.color }} />
                    <span>
                      {asp.from} × {asp.to} — <strong>{asp.typeAr}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="more-chinese-strip">
              <div>
                <strong>
                  البرج الصيني: {chart.chinese.animalAr} ({chart.chinese.elementAr})
                </strong>
                <span>{chart.chinese.traitSummaryAr}</span>
              </div>
              <Link href={`/birthdays/${chart.mmdd}`} className="more-birthday-btn">
                مواليد يومك ←
              </Link>
            </div>
          </div>
        )}

        <p style={{ fontSize: "0.74rem", color: "var(--ink-muted)", display: "flex", alignItems: "center", gap: "0.35rem", margin: 0 }}>
          <ShieldCheck size={14} style={{ flexShrink: 0 }} />
          <span>الخريطة الفلكية أداة ثقافية وفلكية رمزية لتحليل السمات الشخصية فقط (0% تنبؤات مستقبلية).</span>
        </p>
      </section>
    </div>
  );
}
