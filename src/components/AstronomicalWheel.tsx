"use client";

import React, { useState } from "react";
import { Pause, Play } from "lucide-react";
import { PlanetPosition } from "@/lib/astronomy";
import { ZODIAC_SIGNS, getZodiacGlassImage } from "@/data/zodiac";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";

interface AstronomicalWheelProps {
  planets: PlanetPosition[];
  activeSignSlug: string;
  onSelectSign: (slug: string) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcSector(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngle: number,
  endAngle: number
) {
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

export function AstronomicalWheel({ planets, activeSignSlug, onSelectSign }: AstronomicalWheelProps) {
  const { theme } = useFalakTheme();
  const isObsidian = theme === "obsidian";
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetPosition | null>(null);
  const [hoveredSignSlug, setHoveredSignSlug] = useState<string | null>(null);
  const [isSpinPaused, setIsSpinPaused] = useState(false);
  const cx = 240;
  const cy = 240;

  // Compute major harmonic aspects (trine ~120°, sextile ~60°, opposition ~180°) between live planets
  const aspectLines: Array<{ x1: number; y1: number; x2: number; y2: number; type: "harmonic" | "tension" }> = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const diff = Math.abs(planets[i].longitude - planets[j].longitude);
      const angle = Math.min(diff, 360 - diff);
      const isTrine = Math.abs(angle - 120) < 9;
      const isSextile = Math.abs(angle - 60) < 7;
      const isOpp = Math.abs(angle - 180) < 8;
      if (isTrine || isSextile || isOpp) {
        const p1 = polarToCartesian(cx, cy, 108, planets[i].longitude);
        const p2 = polarToCartesian(cx, cy, 108, planets[j].longitude);
        aspectLines.push({
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          type: isOpp ? "tension" : "harmonic",
        });
      }
    }
  }

  return (
    <div style={{ width: "100%", maxWidth: "470px", marginInline: "auto", position: "relative" }}>
      {/* 3D Frosted Optical Crystal Glass Wheel Housing */}
      <div className={`wheel-glass-stage${isSpinPaused ? " is-paused" : ""}`}>
        <div className="wheel-glass-bezel" aria-hidden="true" />
        <svg
          viewBox="0 0 480 480"
          className="wheel-glass-svg"
          role="img"
          aria-label="الدائرة الفلكية الزجاجية ثلاثية الأبعاد للأبراج الاثني عشر"
        >
          <defs>
            {/* Optical Glass Surface Radial Gradient (Smoked Obsidian-Gold or Royal Sapphire) */}
            <radialGradient id="glassDialBody" cx="35%" cy="28%" r="72%">
              {isObsidian ? (
                <>
                  <stop offset="0%" stopColor="#fff6de" stopOpacity="0.12" />
                  <stop offset="30%" stopColor="#d4af6a" stopOpacity="0.06" />
                  <stop offset="70%" stopColor="#14161c" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#08090c" stopOpacity="0.96" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                  <stop offset="32%" stopColor="#60a5fa" stopOpacity="0.11" />
                  <stop offset="72%" stopColor="#0e2a63" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#041028" stopOpacity="0.34" />
                </>
              )}
            </radialGradient>

            {/* Crystal Inner Chamber Depth */}
            <radialGradient id="glassInnerChamber" cx="42%" cy="35%" r="65%">
              {isObsidian ? (
                <>
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.16" />
                  <stop offset="55%" stopColor="#171920" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#07080b" stopOpacity="0.92" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#061635" stopOpacity="0.22" />
                </>
              )}
            </radialGradient>

            {/* Curved Domed Watch Crystal Specular Glare */}
            <linearGradient id="glassDomeSheen" x1="15%" y1="5%" x2="72%" y2="70%">
              {isObsidian ? (
                <>
                  <stop offset="0%" stopColor="#fff5dc" stopOpacity="0.18" />
                  <stop offset="28%" stopColor="#d4af6a" stopOpacity="0.06" />
                  <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#d4af6a" stopOpacity="0.04" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
                  <stop offset="28%" stopColor="#dbeafe" stopOpacity="0.10" />
                  <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
                </>
              )}
            </linearGradient>

            {/* Beveled Outer Crystal Rim Gradient */}
            <linearGradient id="glassRimBevel" x1="0%" y1="0%" x2="100%" y2="100%">
              {isObsidian ? (
                <>
                  <stop offset="0%" stopColor="#f5dfb0" stopOpacity="0.78" />
                  <stop offset="26%" stopColor="#d4af6a" stopOpacity="0.72" />
                  <stop offset="55%" stopColor="#5e4921" stopOpacity="0.45" />
                  <stop offset="82%" stopColor="#ebd096" stopOpacity="0.76" />
                  <stop offset="100%" stopColor="#d4af6a" stopOpacity="0.58" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
                  <stop offset="26%" stopColor="var(--gold)" stopOpacity="0.58" />
                  <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.32" />
                  <stop offset="82%" stopColor="var(--gold)" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
                </>
              )}
            </linearGradient>

            {/* Active Crystal Wedge Gradient */}
            <radialGradient id="activeCrystalWedge" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity={isObsidian ? "0.38" : "0.34"} />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity={isObsidian ? "0.14" : "0.12"} />
            </radialGradient>

            {/* 3D Crystal Cabochon Center Jewel */}
            <radialGradient id="centerCrystalCore" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor={isObsidian ? "#f5e3be" : "#ffffff"} stopOpacity={isObsidian ? "0.22" : "0.35"} />
              <stop offset="26%" stopColor="var(--bg-elevated)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--bg-canvas)" stopOpacity="0.99" />
            </radialGradient>

            {/* 3D Glass Planet Orb Gradient */}
            <radialGradient id="glassPlanetOrb" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor={isObsidian ? "#f5e3be" : "#ffffff"} stopOpacity={isObsidian ? "0.36" : "0.55"} />
              <stop offset="35%" stopColor="var(--bg-elevated)" stopOpacity="0.94" />
              <stop offset="100%" stopColor="var(--bg-canvas)" stopOpacity="0.99" />
            </radialGradient>

            {/* Soft 3D Glass Drop Shadow for Medallions */}
            <filter id="crystalMedallionShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor={isObsidian ? "#000000" : "#02081a"} floodOpacity={isObsidian ? "0.75" : "0.55"} />
            </filter>

            <filter id="activeCrystalGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#d4af6a" floodOpacity="0.78" />
            </filter>

            {/* Circular Clip Path centered at (0,0) for counter-rotating 3D glass medallions */}
            <clipPath id="glassIconClip">
              <circle cx="0" cy="0" r="19.5" />
            </clipPath>
          </defs>

          {/* Base Frosted Optical Glass Disc */}
          <circle cx={cx} cy={cy} r="234" fill="url(#glassDialBody)" stroke="url(#glassRimBevel)" strokeWidth="2.4" />
          <circle cx={cx} cy={cy} r="228" fill="none" stroke={isObsidian ? "rgba(212, 175, 106, 0.24)" : "rgba(255, 255, 255, 0.24)"} strokeWidth="0.9" />

          {/* SLOWLY ROTATING 3D CRYSTAL ZODIAC RING */}
          <g className="wheel-orbit-spin">
            {/* Transparent bounding reference circle keeps transform-box centered cleanly at (240, 240) across all browsers */}
            <circle cx={cx} cy={cy} r="230" fill="transparent" pointerEvents="none" />

            {/* Outer Precision Crystal Degree Ticks (72 marks — every 5 degrees) */}
            <circle cx={cx} cy={cy} r="224" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.85" />
            {Array.from({ length: 72 }).map((_, i) => {
              const angle = i * 5;
              const isMajor = angle % 30 === 0;
              const pOuter = polarToCartesian(cx, cy, 224, angle);
              const pInner = polarToCartesian(cx, cy, isMajor ? 215 : 219.5, angle);
              return (
                <line
                  key={angle}
                  x1={pOuter.x}
                  y1={pOuter.y}
                  x2={pInner.x}
                  y2={pInner.y}
                  stroke="var(--gold)"
                  strokeOpacity={isMajor ? 0.92 : 0.42}
                  strokeWidth={isMajor ? 1.35 : 0.75}
                />
              );
            })}

            {/* 12 Interactive Glass Zodiac Sectors + Upright Counter-Rotating 3D Glass Icons */}
            {ZODIAC_SIGNS.map((sign) => {
              const start = sign.index * 30;
              const end = start + 30;
              const mid = start + 15;
              const isActive = sign.slug === activeSignSlug;
              const isHovered = sign.slug === hoveredSignSlug;
              const iconPos = polarToCartesian(cx, cy, 162, mid);
              const labelPos = polarToCartesian(cx, cy, 200, mid);

              return (
                <g
                  key={sign.slug}
                  onClick={() => onSelectSign(sign.slug)}
                  onMouseEnter={() => setHoveredSignSlug(sign.slug)}
                  onMouseLeave={() => setHoveredSignSlug(null)}
                  style={{ cursor: "pointer" }}
                  role="button"
                  aria-label={`اختر ${sign.fullNameAr}`}
                >
                  {/* Translucent Frosted Glass Sector */}
                  <path
                    d={describeArcSector(cx, cy, 130, 215, start, end)}
                    fill={
                      isActive
                        ? "url(#activeCrystalWedge)"
                        : isHovered
                        ? isObsidian
                          ? "rgba(212, 175, 106, 0.11)"
                          : "rgba(255, 255, 255, 0.08)"
                        : isObsidian
                        ? "rgba(212, 175, 106, 0.025)"
                        : "rgba(255, 255, 255, 0.025)"
                    }
                    stroke={isActive ? "var(--gold)" : isObsidian ? "rgba(212, 175, 106, 0.28)" : "rgba(255, 255, 255, 0.22)"}
                    strokeOpacity={isActive ? 0.95 : 0.62}
                    strokeWidth={isActive ? 1.45 : 0.7}
                  />

                  {/* Upright Counter-Rotating Arabic Sign Label */}
                  <g transform={`translate(${labelPos.x}, ${labelPos.y})`}>
                    <g className="wheel-counter-spin">
                      {/* Symmetric transparent anchor keeps counter-rotation pivot exact at (0,0) */}
                      <circle cx="0" cy="0" r="16" fill="transparent" pointerEvents="none" />
                      <text
                        x="0"
                        y="0.5"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isActive ? "var(--gold-bright)" : "var(--ink-primary)"}
                        fontSize={isActive ? "12" : "11"}
                        fontWeight={isActive ? 700 : 600}
                        style={{
                          paintOrder: "stroke",
                          stroke: "var(--bg-canvas)",
                          strokeWidth: "2.4px",
                          strokeOpacity: 0.45,
                        }}
                      >
                        {sign.nameAr}
                      </text>
                    </g>
                  </g>

                  {/* Upright Counter-Rotating 3D Optical Crystal Glass Medallion Icon */}
                  <g transform={`translate(${iconPos.x}, ${iconPos.y})`}>
                    <g
                      className="wheel-counter-spin"
                      filter={isActive ? "url(#activeCrystalGlow)" : "url(#crystalMedallionShadow)"}
                    >
                      {/* Outer Crystal Rim Ring */}
                      <circle
                        cx="0"
                        cy="0"
                        r={isActive || isHovered ? 21.5 : 20}
                        fill={isObsidian ? "rgba(212, 175, 106, 0.14)" : "rgba(255, 255, 255, 0.14)"}
                        stroke={isActive ? "var(--gold-bright)" : isObsidian ? "rgba(212, 175, 106, 0.62)" : "rgba(255, 255, 255, 0.55)"}
                        strokeWidth={isActive ? 1.6 : 0.95}
                      />
                      {/* Genuine 3D Optical Glass / Obsidian-Gold Medallion Asset */}
                      <image
                        href={assetPath(getZodiacGlassImage(sign.slug, theme))}
                        x={isActive || isHovered ? -20 : -19}
                        y={isActive || isHovered ? -20 : -19}
                        width={isActive || isHovered ? 40 : 38}
                        height={isActive || isHovered ? 40 : 38}
                        clipPath="url(#glassIconClip)"
                        preserveAspectRatio="xMidYMid slice"
                      />
                      {/* Subtle Top Specular Glass Arc on each 3D Medallion */}
                      <ellipse
                        cx="-4.5"
                        cy="-7.5"
                        rx="9"
                        ry="4.2"
                        transform="rotate(-24)"
                        fill={isObsidian ? "#fff3d1" : "#ffffff"}
                        fillOpacity={isObsidian ? "0.16" : "0.22"}
                        pointerEvents="none"
                      />
                    </g>
                  </g>
                </g>
              );
            })}
          </g>

          {/* INNER TRANSLUCENT GLASS PLANETARY CHAMBER (Counter-drift / Static Precision Core) */}
          <circle
            cx={cx}
            cy={cy}
            r="130"
            fill="url(#glassInnerChamber)"
            stroke="url(#glassRimBevel)"
            strokeWidth="1.5"
          />
          <circle cx={cx} cy={cy} r="106" fill="none" stroke={isObsidian ? "rgba(212, 175, 106, 0.24)" : "rgba(255, 255, 255, 0.18)"} strokeWidth="0.85" strokeDasharray="3 4" />
          <circle cx={cx} cy={cy} r="72" fill="none" stroke={isObsidian ? "rgba(212, 175, 106, 0.18)" : "rgba(255, 255, 255, 0.14)"} strokeWidth="0.75" />
          <circle cx={cx} cy={cy} r="42" fill="none" stroke="var(--gold)" strokeOpacity="0.48" strokeWidth="0.95" />

          {/* Harmonic Crystal Aspect Chords */}
          {aspectLines.map((line, i) => (
            <line
              key={i}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.type === "harmonic" ? "var(--gold)" : "var(--terracotta)"}
              strokeOpacity={line.type === "harmonic" ? 0.45 : 0.34}
              strokeWidth="0.95"
              strokeDasharray={line.type === "tension" ? "3 3" : undefined}
            />
          ))}

          {/* Live 3D Glass Planetary Orbs */}
          {planets.map((planet) => {
            const r = 56 + ((planet.longitude * 1.45) % 52);
            const pos = polarToCartesian(cx, cy, r, planet.longitude);
            const isHovered = hoveredPlanet?.id === planet.id;
            return (
              <g
                key={planet.id}
                onMouseEnter={() => setHoveredPlanet(planet)}
                onMouseLeave={() => setHoveredPlanet(null)}
                onClick={() => onSelectSign(planet.signSlug)}
                style={{ cursor: "pointer" }}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHovered ? 13.5 : 10.5}
                  fill="url(#glassPlanetOrb)"
                  stroke={isHovered ? "var(--gold-bright)" : "var(--gold)"}
                  strokeWidth={isHovered ? 1.8 : 1.15}
                  filter="url(#crystalMedallionShadow)"
                />
                <text
                  x={pos.x}
                  y={pos.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--gold-bright)"
                  fontSize="11"
                  fontWeight="700"
                >
                  {planet.symbol}
                </text>
              </g>
            );
          })}

          {/* Central Floating 3D Crystal Cabochon Core ("أبراج") */}
          <g filter="url(#crystalMedallionShadow)">
            <circle
              cx={cx}
              cy={cy}
              r="34"
              fill="url(#centerCrystalCore)"
              stroke="url(#glassRimBevel)"
              strokeWidth="1.8"
            />
            <ellipse
              cx={cx - 8}
              cy={cy - 13}
              rx="15"
              ry="7"
              transform={`rotate(-22 ${cx - 8} ${cy - 13})`}
              fill="#ffffff"
              fillOpacity="0.22"
              pointerEvents="none"
            />
            <text
              x={cx}
              y={cy - 4}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--gold-bright)"
              fontSize="15.5"
              fontWeight="700"
              className="font-serif"
            >
              أبراج
            </text>
            <text
              x={cx}
              y={cy + 13}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--ink-secondary)"
              fontSize="7.8"
            >
              رصد لحظي
            </text>
          </g>

          {/* Static Domed Watch Sapphire Crystal Top Specular Glare */}
          <path
            d="M 65 160 A 195 195 0 0 1 360 74 Q 235 168 65 160 Z"
            fill="url(#glassDomeSheen)"
            pointerEvents="none"
          />
        </svg>
      </div>

      {/* Live Hover / Transit Readout Bar + Rotation Control */}
      <div
        style={{
          marginTop: "0.75rem",
          borderTop: "1px solid var(--hairline)",
          paddingTop: "0.75rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.65rem",
          fontSize: "0.78rem",
          color: "var(--ink-secondary)",
          flexWrap: "wrap",
        }}
      >
        {hoveredPlanet ? (
          <span>
            <strong style={{ color: "var(--gold)" }}>
              {hoveredPlanet.symbol} {hoveredPlanet.nameAr}
            </strong>{" "}
            يعبر حالياً <strong style={{ color: "var(--ink-primary)" }}>برج {hoveredPlanet.signNameAr}</strong> عند الدرجة{" "}
            {hoveredPlanet.degreeInSign}° {hoveredPlanet.retrograde ? "(في حالة تراجع)" : "(حركة مباشرة)"}
          </span>
        ) : (
          <span>اضغط على أي ميدالية زجاجية في الدائرة لقراءة تفاصيل برجك</span>
        )}

        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
          <button
            type="button"
            id="wheel-spin-toggle"
            className="wheel-spin-btn"
            onClick={() => setIsSpinPaused((v) => !v)}
            aria-label={isSpinPaused ? "تشغيل دوران الدائرة" : "إيقاف دوران الدائرة"}
            title={isSpinPaused ? "تشغيل الدوران البطيء" : "تثبيت الدائرة"}
          >
            {isSpinPaused ? <Play size={11} /> : <Pause size={11} />}
            <span>{isSpinPaused ? "تشغيل الدوران" : "دوران زجاجي"}</span>
          </button>
          <span style={{ color: "var(--gold)", fontFamily: "ui-monospace, monospace", fontSize: "0.7rem" }}>
            360° CRYSTAL
          </span>
        </div>
      </div>
    </div>
  );
}
