"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getCompatibilityReport } from "@/data/compatibility";
import { requestCoinOrAdUnlock } from "./CoinGateModal";
import { NativeAdSlot } from "./NativeAdSlot";
import { triggerHaptic } from "@/lib/native-bridge";

export function SynastryLabWidget({
  initialA = "leo",
  initialB = "libra",
}: {
  initialA?: string;
  initialB?: string;
}) {
  const router = useRouter();
  const [signA, setSignA] = useState(initialA);
  const [signB, setSignB] = useState(initialB);
  const [openingReport, setOpeningReport] = useState(false);

  const handleOpenFullCompatibility = async () => {
    if (openingReport) return;
    setOpeningReport(true);
    void triggerHaptic("medium");
    try {
      const unlocked = await requestCoinOrAdUnlock(
        `تقرير توافق ${report.signA.nameAr} و${report.signB.nameAr}`,
        "compatibility"
      );
      if (unlocked) {
        router.push(`/compatibility/${report.pairSlug}`);
      }
    } finally {
      setOpeningReport(false);
    }
  };

  const report = useMemo(() => getCompatibilityReport(signA, signB)!, [signA, signB]);

  const metrics = [
    { label: "التناغم العاطفي والشغف", val: report.loveScore },
    { label: "الزواج والاستقرار الأسري", val: report.marriageScore },
    { label: "التواصل الفكري والحوار", val: report.communicationScore },
    { label: "الشراكة المهنية والمالية", val: report.workScore },
    { label: "الصداقة والدعم المعنوي", val: report.friendshipScore },
  ];

  return (
    <div className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
      {/* Right: Selectors & Dual-Orbit Synastry SVG Instrument */}
      <div className="editorial-pane">
        <span className="eyebrow">
          <HeartHandshake size={14} />
          مختبر التوافق الفلكي · 144 ثنائياً
        </span>
        <h2 className="font-serif" style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.35rem)", lineHeight: 1.25 }}>
          حاسبة التوافق العاطفي والمهني بين الأبراج
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              البرج الأول
            </label>
            <select
              id="synastry-sign-a"
              className="arch-select"
              value={signA}
              onChange={(e) => setSignA(e.target.value)}
            >
              {ZODIAC_SIGNS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.fullNameAr} · {s.element}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              البرج الثاني
            </label>
            <select
              id="synastry-sign-b"
              className="arch-select"
              value={signB}
              onChange={(e) => setSignB(e.target.value)}
            >
              {ZODIAC_SIGNS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.fullNameAr} · {s.element}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Architectural Dual-Orbit Interlocking Synastry Diagram */}
        <div
          style={{
            border: "1px solid var(--hairline)",
            background: "var(--bg-canvas)",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <svg viewBox="0 0 360 190" style={{ width: "100%", maxWidth: "360px", height: "auto" }}>
            <circle cx="132" cy="95" r="76" fill="none" stroke="var(--gold)" strokeWidth="1.1" strokeOpacity="0.85" />
            <circle cx="132" cy="95" r="56" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx="228" cy="95" r="76" fill="none" stroke="var(--gold)" strokeWidth="1.1" strokeOpacity="0.85" />
            <circle cx="228" cy="95" r="56" fill="none" stroke="var(--hairline-strong)" strokeWidth="0.8" strokeDasharray="3 3" />

            {/* Golden Vesica Intersection */}
            <circle cx="180" cy="95" r="32" fill="var(--bg-surface)" stroke="var(--gold)" strokeWidth="1.5" />
            <text x="180" y="92" textAnchor="middle" dominantBaseline="central" fill="var(--gold)" fontSize="19" fontWeight="700" className="font-serif">
              {report.overallScore}%
            </text>
            <text x="180" y="110" textAnchor="middle" dominantBaseline="central" fill="var(--ink-muted)" fontSize="8.5">
              التوافق العام
            </text>

            {/* Sign A */}
            <text x="104" y="90" textAnchor="middle" fill="var(--ink-primary)" fontSize="14" fontWeight="800">
              {report.signA.nameAr}
            </text>
            <text x="104" y="109" textAnchor="middle" fill="var(--gold)" fontSize="9.5" fontWeight="700">
              {report.signA.element}
            </text>

            {/* Sign B */}
            <text x="256" y="90" textAnchor="middle" fill="var(--ink-primary)" fontSize="14" fontWeight="800">
              {report.signB.nameAr}
            </text>
            <text x="256" y="109" textAnchor="middle" fill="var(--gold)" fontSize="9.5" fontWeight="700">
              {report.signB.element}
            </text>
          </svg>
          <div style={{ fontSize: "0.84rem", color: "var(--gold)", fontWeight: 600, marginTop: "0.35rem" }}>
            {report.harmonyTitleAr}
          </div>
        </div>
      </div>

      {/* Middle Native Ad between Synastry wheel & full report breakdown */}
      <div style={{ gridColumn: "1 / -1", paddingInline: "0.75rem" }}>
        <NativeAdSlot slotKey="page-mid" size="small" />
      </div>

      {/* Left: Multi-Axis Metrics & Deep Editorial Dossier Link */}
      <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h3 className="font-serif" style={{ fontSize: "1.45rem" }}>
            {report.signA.fullNameAr} × {report.signB.fullNameAr}
          </h3>
          <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
            {report.summaryAr}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginTop: "0.25rem" }}>
            {metrics.map((m) => (
              <div key={m.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: "0.3rem" }}>
                  <span style={{ color: "var(--ink-secondary)" }}>{m.label}</span>
                  <strong style={{ color: "var(--gold)" }}>{m.val}%</strong>
                </div>
                <div className="metric-bar-track">
                  <div className="metric-bar-fill" style={{ width: `${m.val}%` }} />
                </div>
              </div>
            ))}
          </div>

          <blockquote className="advice-quote" style={{ marginTop: "0.4rem" }}>
            {report.goldenAdviceAr}
          </blockquote>
        </div>

        <div style={{ paddingTop: "0.85rem", borderTop: "1px solid var(--hairline)", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void handleOpenFullCompatibility()}
            disabled={openingReport}
            className="btn-primary"
          >
            <span>
              {openingReport
                ? "جارٍ تجهيز التقرير الكامل..."
                : `التقرير الكامل لـ ${report.signA.nameAr} و${report.signB.nameAr}`}
            </span>
            <ArrowLeft size={16} />
          </button>
          <Link href="/compatibility" className="btn-outline">
            استعراض جدول الـ 144 توافقاً
          </Link>
        </div>
      </div>
    </div>
  );
}
