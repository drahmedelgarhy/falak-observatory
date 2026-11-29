"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, Share2, Sparkles } from "lucide-react";
import { ZODIAC_SIGNS, buildDailyHoroscope, getSignBySlug } from "@/data/zodiac";

export function StoryCardGenerator({ initialSign = "leo", dateIso }: { initialSign?: string; dateIso: string }) {
  const [signSlug, setSignSlug] = useState(initialSign);
  const [cardTheme, setCardTheme] = useState<"obsidian" | "alabaster">("obsidian");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  const sign = getSignBySlug(signSlug) || ZODIAC_SIGNS[4];
  const daily = useMemo(() => buildDailyHoroscope(sign.slug, dateIso), [sign.slug, dateIso]);

  const drawCanvas = (): HTMLCanvasElement | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const isDark = cardTheme === "obsidian";
    const bg = isDark ? "#090A0C" : "#F6F1E9";
    const surface = isDark ? "#12141A" : "#FDFBF7";
    const gold = isDark ? "#D4AF6A" : "#9A6E2C";
    const ink = isDark ? "#F4EFE6" : "#141210";
    const muted = isDark ? "#A9A091" : "#5D544A";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // Outer architectural double gold frame
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, 972, 1812);
    ctx.globalAlpha = 0.35;
    ctx.strokeRect(72, 72, 936, 1776);
    ctx.globalAlpha = 1;

    // Celestial wheel motif at top
    ctx.beginPath();
    ctx.arc(540, 420, 180, 0, Math.PI * 2);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(540, 420, 130, 0, Math.PI * 2);
    ctx.globalAlpha = 0.4;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.direction = "rtl";

    // Brand Masthead
    ctx.fillStyle = gold;
    ctx.font = "700 58px Georgia, serif";
    ctx.fillText("فَلَك", 540, 165);
    ctx.fillStyle = muted;
    ctx.font = "400 28px sans-serif";
    ctx.fillText(`المرصد اليومي · ${dateIso}`, 540, 215);

    // Zodiac Symbol inside wheel
    ctx.fillStyle = gold;
    ctx.font = "700 130px serif";
    ctx.fillText(sign.symbol, 540, 465);

    // Sign Title
    ctx.fillStyle = ink;
    ctx.font = "700 84px Georgia, serif";
    ctx.fillText(sign.fullNameAr, 540, 705);

    // Headline
    ctx.fillStyle = gold;
    ctx.font = "600 40px Georgia, serif";
    ctx.fillText(`«${daily.headline}»`, 540, 790);

    // Editorial Quote Box
    ctx.fillStyle = surface;
    ctx.fillRect(110, 860, 860, 410);
    ctx.strokeStyle = gold;
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(110, 860, 860, 410);
    ctx.globalAlpha = 1;

    // Wrap Arabic text cleanly
    ctx.fillStyle = ink;
    ctx.font = "400 34px sans-serif";
    const words = daily.advice.split(" ");
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > 740) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    ctx.fillStyle = gold;
    ctx.font = "600 30px sans-serif";
    ctx.fillText("حكمة اليوم", 540, 940);

    ctx.fillStyle = ink;
    ctx.font = "500 38px Georgia, serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, 540, 1025 + idx * 62);
    });

    // 4 Scores Strip
    const scores = [
      { label: "المهنة", v: daily.scoreCareer },
      { label: "العاطفة", v: daily.scoreLove },
      { label: "المال", v: daily.scoreMoney },
      { label: "الصحة", v: daily.scoreHealth },
    ];
    scores.forEach((sc, i) => {
      const cx = 215 + i * 216;
      const cy = 1440;
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.font = "700 36px sans-serif";
      ctx.fillText(`${sc.v}%`, cx, cy + 12);

      ctx.fillStyle = muted;
      ctx.font = "500 28px sans-serif";
      ctx.fillText(sc.label, cx, cy + 115);
    });

    // Footer watermark
    ctx.fillStyle = gold;
    ctx.font = "600 30px sans-serif";
    ctx.fillText(`رقم الحظ: ${daily.luckyNumber}  ·  لون اليوم: ${daily.luckyColor}`, 540, 1690);
    ctx.fillStyle = muted;
    ctx.font = "400 28px monospace";
    ctx.fillText("FALAK.DAY — منصة فَلَك العربية", 540, 1790);

    return canvas;
  };

  const handleDownload = () => {
    const canvas = drawCanvas();
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `falak-${sign.slug}-${dateIso}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setDownloadMsg("تم حفظ بطاقة «حظك اليوم» عالية الدقة (1080×1920) بنجاح!");
    setTimeout(() => setDownloadMsg(null), 3500);
  };

  const handleNativeShare = async () => {
    const text = `${sign.fullNameAr} — حظك اليوم (${dateIso}):\n«${daily.headline}»\n${daily.advice}\nعبر منصة فَلَك`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${sign.fullNameAr} | فَلَك`, text });
        return;
      } catch {
        // user canceled
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setDownloadMsg("تم نسخ نص «حظك اليوم» للمشاركة الفورية على واتساب وإنستغرام!");
      setTimeout(() => setDownloadMsg(null), 3500);
    } catch {
      handleDownload();
    }
  };

  return (
    <div id="story-card" className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
      <div className="editorial-pane">
        <span className="eyebrow">
          <Sparkles size={14} />
          مولّد بطاقات المشاركة · STORIES ENGINE
        </span>
        <h2 className="font-serif" style={{ fontSize: "1.95rem" }}>
          صمّم بطاقة «حظك اليوم» الفاخرة لواتساب وإنستغرام
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
          تُنشئ المنصة بطاقة ستوري عمودية بدقة 1080×1920 بكسل مصممة بعلامة موقعك «فَلَك» — أقوى وسيلة نمو فيروسي مجاني عبر مشاركات القراء اليومية.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              اختر البرج
            </label>
            <select className="arch-select" value={signSlug} onChange={(e) => setSignSlug(e.target.value)}>
              {ZODIAC_SIGNS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.symbol} {s.fullNameAr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              تصميم البطاقة
            </label>
            <select
              className="arch-select"
              value={cardTheme}
              onChange={(e) => setCardTheme(e.target.value as "obsidian" | "alabaster")}
            >
              <option value="obsidian">المرصد الليلي الفخم (أسود × ذهبي)</option>
              <option value="alabaster">المجلة العاجية الفاخرة (كريمي × برونزي)</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
          <button type="button" id="download-story-card-btn" className="btn-primary" onClick={handleDownload}>
            <Download size={15} />
            <span>تحميل البطاقة (PNG 1080×1920)</span>
          </button>
          <button type="button" className="btn-outline" onClick={handleNativeShare}>
            <Share2 size={15} />
            <span>مشاركة فورية</span>
          </button>
        </div>

        {downloadMsg && <p style={{ fontSize: "0.84rem", color: "var(--gold)" }}>{downloadMsg}</p>}
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </div>

      {/* Live Visual Story Preview */}
      <div className="editorial-pane" style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: "100%",
            maxWidth: "310px",
            aspectRatio: "9 / 16",
            background: cardTheme === "obsidian" ? "#090A0C" : "#F6F1E9",
            color: cardTheme === "obsidian" ? "#F4EFE6" : "#141210",
            border: `1px solid ${cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C"}`,
            padding: "1.4rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            textAlign: "center",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          <div>
            <div className="font-serif" style={{ fontSize: "1.3rem", color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C" }}>
              فَلَك
            </div>
            <div style={{ fontSize: "0.68rem", opacity: 0.65 }}>{dateIso}</div>
          </div>

          <div>
            <div style={{ fontSize: "2.6rem", color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C", lineHeight: 1 }}>
              {sign.symbol}
            </div>
            <div className="font-serif" style={{ fontSize: "1.7rem", fontWeight: 700, marginTop: "0.35rem" }}>
              {sign.fullNameAr}
            </div>
            <div style={{ fontSize: "0.78rem", color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C", marginTop: "0.25rem" }}>
              «{daily.headline}»
            </div>
          </div>

          <div
            style={{
              border: `1px solid ${cardTheme === "obsidian" ? "rgba(212,175,106,0.3)" : "rgba(154,110,44,0.3)"}`,
              padding: "0.85rem",
              fontSize: "0.82rem",
              lineHeight: 1.7,
            }}
          >
            {daily.advice}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.35rem", fontSize: "0.7rem" }}>
            <div>
              <strong style={{ color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C" }}>{daily.scoreCareer}%</strong>
              <div>المهنة</div>
            </div>
            <div>
              <strong style={{ color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C" }}>{daily.scoreLove}%</strong>
              <div>الحب</div>
            </div>
            <div>
              <strong style={{ color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C" }}>{daily.scoreMoney}%</strong>
              <div>المال</div>
            </div>
            <div>
              <strong style={{ color: cardTheme === "obsidian" ? "#D4AF6A" : "#9A6E2C" }}>{daily.scoreHealth}%</strong>
              <div>الصحة</div>
            </div>
          </div>

          <div style={{ fontSize: "0.68rem", opacity: 0.72, fontFamily: "ui-monospace, monospace" }}>
            FALAK.DAY · رقم الحظ {daily.luckyNumber}
          </div>
        </div>
      </div>
    </div>
  );
}
