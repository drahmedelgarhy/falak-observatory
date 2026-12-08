"use client";

import React, { useState } from "react";
import { PlanetPosition } from "@/lib/astronomy";
import { ZODIAC_SIGNS } from "@/data/zodiac";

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

function describeArcSector(cx: number, cy: number, rInner: number, rOuter: number, startAngle: number, endAngle: number) {
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

export function AstronomicalWheel({ planets, activeSignSlug, onSelectSign }: AstronomicalWheelProps) {
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetPosition | null>(null);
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
        const p1 = polarToCartesian(cx, cy, 118, planets[i].longitude);
        const p2 = polarToCartesian(cx, cy, 118, planets[j].longitude);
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
    <div style={{ width: "100%", maxWidth: "460px", marginInline: "auto", position: "relative" }}>
      <svg
        viewBox="0 0 480 480"
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label="خريطة السماء الفلكية اللحظية ومواقع الكواكب في الأبراج الاثني عشر"
      >
        <defs>
          <radialGradient id="falakCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.24" />
            <stop offset="55%" stopColor="var(--gold)" stopOpacity="0.05" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle luminous studio center aura */}
        <circle cx={cx} cy={cy} r="228" fill="url(#falakCoreGlow)" />

        {/* Outer degree graduation ticks (72 precision brass marks — every 5 degrees) */}
        <circle cx={cx} cy={cy} r="226" fill="none" stroke="var(--hairline-strong)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="218" fill="none" stroke="var(--hairline)" strokeWidth="0.7" />
        {Array.from({ length: 72 }).map((_, i) => {
          const angle = i * 5;
          const isMajor = angle % 30 === 0;
          const pOuter = polarToCartesian(cx, cy, 226, angle);
          const pInner = polarToCartesian(cx, cy, isMajor ? 214 : 220, angle);
          return (
            <line
              key={angle}
              x1={pOuter.x}
              y1={pOuter.y}
              x2={pInner.x}
              y2={pInner.y}
              stroke="var(--gold)"
              strokeOpacity={isMajor ? 0.85 : 0.35}
              strokeWidth={isMajor ? 1.2 : 0.7}
            />
          );
        })}

        {/* 12 Interactive Zodiac Sectors */}
        {ZODIAC_SIGNS.map((sign) => {
          const start = sign.index * 30;
          const end = start + 30;
          const mid = start + 15;
          const isActive = sign.slug === activeSignSlug;
          const labelPos = polarToCartesian(cx, cy, 193, mid);
          const glyphPos = polarToCartesian(cx, cy, 166, mid);

          return (
            <g
              key={sign.slug}
              onClick={() => onSelectSign(sign.slug)}
              style={{ cursor: "pointer" }}
            >
              <path
                d={describeArcSector(cx, cy, 148, 214, start, end)}
                fill={isActive ? "var(--gold)" : "transparent"}
                fillOpacity={isActive ? 0.16 : 0}
                stroke="var(--hairline-strong)"
                strokeWidth={isActive ? 1.2 : 0.6}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isActive ? "var(--gold)" : "var(--ink-secondary)"}
                fontSize="11.5"
                fontWeight={isActive ? 700 : 500}
              >
                {sign.nameAr}
              </text>
              <text
                x={glyphPos.x}
                y={glyphPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--gold)"
                fillOpacity={isActive ? 1 : 0.65}
                fontSize="12"
              >
                {sign.symbol}
              </text>
            </g>
          );
        })}

        {/* Concentric Observatory Rings */}
        <circle cx={cx} cy={cy} r="148" fill="none" stroke="var(--gold)" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="118" fill="none" stroke="var(--hairline)" strokeWidth="0.8" strokeDasharray="3 3" />
        <circle cx={cx} cy={cy} r="76" fill="none" stroke="var(--hairline)" strokeWidth="0.7" />
        <circle cx={cx} cy={cy} r="36" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.9" />

        {/* Harmonic Aspect Chords connecting live planetary degrees */}
        {aspectLines.map((line, i) => (
          <line
            key={i}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke={line.type === "harmonic" ? "var(--gold)" : "var(--terracotta)"}
            strokeOpacity={line.type === "harmonic" ? 0.36 : 0.32}
            strokeWidth="0.9"
            strokeDasharray={line.type === "tension" ? "3 3" : undefined}
          />
        ))}

        {/* Live Planetary Nodes plotted at real ecliptic longitudes */}
        {planets.map((planet) => {
          const r = 64 + ((planet.longitude * 1.7) % 62);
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
                r={isHovered ? 14 : 11}
                fill="var(--bg-canvas)"
                stroke="var(--gold)"
                strokeWidth={isHovered ? 1.8 : 1.1}
              />
              <text
                x={pos.x}
                y={pos.y + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--gold)"
                fontSize="11.5"
                fontWeight="700"
              >
                {planet.symbol}
              </text>
            </g>
          );
        })}

        {/* Central Observatory Astrolabe Core */}
        <circle cx={cx} cy={cy} r="28" fill="var(--bg-surface)" stroke="var(--gold)" strokeWidth="1.2" />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--gold)"
          fontSize="14"
          fontWeight="700"
          className="font-serif"
        >
          أبراج
        </text>
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink-muted)"
          fontSize="8"
        >
          رصد لحظي
        </text>
      </svg>

      {/* Live Hover / Transit Readout Bar below the wheel */}
      <div
        style={{
          marginTop: "0.65rem",
          borderTop: "1px solid var(--hairline)",
          paddingTop: "0.75rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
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
          <span>اضغط على أي برج أو كوكب في الدائرة لقراءة تأثيره المباشر على يومك</span>
        )}
        <span style={{ color: "var(--gold)", fontFamily: "ui-monospace, monospace", fontSize: "0.72rem" }}>
          360° LIVE EPHEMERIS
        </span>
      </div>
    </div>
  );
}
