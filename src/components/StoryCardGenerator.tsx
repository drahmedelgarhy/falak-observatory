"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Share2, Sparkles, User } from "lucide-react";
import { ZODIAC_SIGNS, buildDailyHoroscope, getSignBySlug, type ZodiacElement } from "@/data/zodiac";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, formatArabicFullDate } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";

type StoryThemeId = "royal-night" | "obsidian-gold" | "royal-cobalt" | "royal-pearl";
type StoryModeId = "daily" | "quote" | "identity";

interface ThemePalette {
  id: StoryThemeId;
  labelAr: string;
  swatch: string;
  bgStops: [string, string, string];
  gold: string;
  goldLight: string;
  goldDark: string;
  ink: string;
  inkMuted: string;
  glassFill: string;
  glassBorder: string;
  pillFill: string;
  ringTrack: string;
  isLight: boolean;
  isObsidian?: boolean;
}

const STORY_THEMES: Record<StoryThemeId, ThemePalette> = {
  "royal-night": {
    id: "royal-night",
    labelAr: "الأزرق الملكي × ذهب 24K",
    swatch: "linear-gradient(135deg, #040D22 0%, #0D2D72 60%, #D4AF6A 100%)",
    bgStops: ["#030918", "#07183B", "#0E2F72"],
    gold: "#E4BE6D",
    goldLight: "#FFF0C2",
    goldDark: "#B2842E",
    ink: "#F6F9FF",
    inkMuted: "#A8C1EB",
    glassFill: "rgba(9, 25, 62, 0.64)",
    glassBorder: "rgba(228, 190, 109, 0.42)",
    pillFill: "rgba(11, 34, 86, 0.72)",
    ringTrack: "rgba(182, 208, 250, 0.16)",
    isLight: false,
  },
  "obsidian-gold": {
    id: "obsidian-gold",
    labelAr: "الأوبسيديان × الذهب المنحوت 3D",
    swatch: "linear-gradient(135deg, #07080B 0%, #171A21 56%, #D4AF6A 100%)",
    bgStops: ["#07080B", "#0D0F14", "#151820"],
    gold: "#D4AF6A",
    goldLight: "#F3D999",
    goldDark: "#9A7734",
    ink: "#F6F1E6",
    inkMuted: "#BEB5A3",
    glassFill: "rgba(17, 19, 24, 0.78)",
    glassBorder: "rgba(212, 175, 106, 0.44)",
    pillFill: "rgba(23, 26, 33, 0.85)",
    ringTrack: "rgba(212, 175, 106, 0.16)",
    isLight: false,
    isObsidian: true,
  },
  "royal-cobalt": {
    id: "royal-cobalt",
    labelAr: "الكوبالت المضيء × الماس",
    swatch: "linear-gradient(135deg, #0B276B 0%, #1953D4 65%, #8EE8FF 100%)",
    bgStops: ["#071A4B", "#0E338C", "#184EC7"],
    gold: "#F2CF7E",
    goldLight: "#FFFFFF",
    goldDark: "#C4953A",
    ink: "#FFFFFF",
    inkMuted: "#CFE2FF",
    glassFill: "rgba(6, 22, 68, 0.52)",
    glassBorder: "rgba(255, 232, 168, 0.48)",
    pillFill: "rgba(6, 24, 72, 0.64)",
    ringTrack: "rgba(255, 255, 255, 0.20)",
    isLight: false,
  },
  "royal-pearl": {
    id: "royal-pearl",
    labelAr: "اللؤلؤي النهاري × الملكي",
    swatch: "linear-gradient(135deg, #FFFFFF 0%, #E7F0FD 58%, #0B276B 100%)",
    bgStops: ["#FFFFFF", "#F2F6FD", "#E2ECFB"],
    gold: "#B8882C",
    goldLight: "#DFB55B",
    goldDark: "#8A6016",
    ink: "#091F54",
    inkMuted: "#3E598F",
    glassFill: "rgba(255, 255, 255, 0.84)",
    glassBorder: "rgba(184, 136, 44, 0.42)",
    pillFill: "rgba(11, 39, 107, 0.08)",
    ringTrack: "rgba(11, 39, 107, 0.12)",
    isLight: true,
  },
};

const STORY_MODES: { id: StoryModeId; labelAr: string; subAr: string }[] = [
  { id: "daily", labelAr: "حظك اليوم الكامل", subAr: "النصيحة + 4 مؤشرات طاقة" },
  { id: "quote", labelAr: "حكمة ومزاج اليوم", subAr: "تصميم ستوري فاخر مقتضب" },
  { id: "identity", labelAr: "هوية برجي وصفاتي", subAr: "أقوى 3 مميزات + الكوكب" },
];

function getElementAura(el: ZodiacElement, isLight: boolean): string {
  if (el === "ناري") return isLight ? "rgba(232, 168, 56, 0.26)" : "rgba(255, 196, 72, 0.28)";
  if (el === "مائي") return isLight ? "rgba(38, 148, 255, 0.24)" : "rgba(42, 196, 255, 0.30)";
  if (el === "هوائي") return isLight ? "rgba(104, 172, 255, 0.24)" : "rgba(142, 224, 255, 0.28)";
  return isLight ? "rgba(64, 176, 132, 0.22)" : "rgba(110, 224, 176, 0.24)";
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawDiamondStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function wrapArabicLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 6): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

export function StoryCardGenerator({ initialSign = "leo", dateIso }: { initialSign?: string; dateIso: string }) {
  const { theme: siteTheme } = useFalakTheme();
  const [signSlug, setSignSlug] = useState(initialSign);
  const [cardTheme, setCardTheme] = useState<StoryThemeId>("royal-night");
  const [cardMode, setCardMode] = useState<StoryModeId>("daily");
  const [userName, setUserName] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isRendering, setIsRendering] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement | null>>(new Map());

  // Sync story card palette smoothly when user switches global site theme
  useEffect(() => {
    if (siteTheme === "obsidian") setCardTheme("obsidian-gold");
    else if (siteTheme === "light") setCardTheme("royal-pearl");
    else setCardTheme("royal-night");
  }, [siteTheme]);

  // Sync ?sign=... from homepage or sign page CTA automatically
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qSign = params.get("sign");
    if (qSign && getSignBySlug(qSign)) {
      setSignSlug(qSign);
    }
  }, []);

  const sign = getSignBySlug(signSlug) || ZODIAC_SIGNS[4];
  const daily = useMemo(() => buildDailyHoroscope(sign.slug, dateIso), [sign.slug, dateIso]);
  const bestMatchSign = getSignBySlug(daily.bestMatchSlug) || ZODIAC_SIGNS[0];
  const arabicDate = useMemo(() => formatArabicFullDate(dateIso), [dateIso]);

  const getCachedImage = useCallback(async (path: string) => {
    const full = assetPath(path);
    if (imgCacheRef.current.has(full)) {
      return imgCacheRef.current.get(full) || null;
    }
    const img = await loadImage(full);
    imgCacheRef.current.set(full, img);
    return img;
  }, []);

  const renderStoryCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    setIsRendering(true);

    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        await document.fonts.ready;
      }

      const medallionPath =
        cardTheme === "obsidian-gold"
          ? `/images/zodiac-obsidian/${sign.slug}.webp`
          : `/images/zodiac-glass/${sign.slug}.webp`;

      const [emblemImg, wordmarkImg, zodiacGlassImg] = await Promise.all([
        getCachedImage(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass),
        getCachedImage(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass),
        getCachedImage(medallionPath),
      ]);

      const W = 1080;
      const H = 1920;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      // Resolve real loaded Next.js Tajawal font matching elmuslim.app typography
      const rootStyle = typeof window !== "undefined" ? getComputedStyle(document.body) : null;
      const bodyFamily = rootStyle?.fontFamily?.trim() || "'Tajawal', sans-serif";
      const serifFont = bodyFamily;
      const sansFont = bodyFamily;
      const theme = STORY_THEMES[cardTheme];

      // 1. MULTI-STOP LUXURY ROYAL / OBSIDIAN BACKGROUND
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, theme.bgStops[0]);
      bgGrad.addColorStop(0.52, theme.bgStops[1]);
      bgGrad.addColorStop(1, theme.bgStops[2]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle top cosmic spotlight + element-colored 3D medallion aura
      const auraCenterY = cardMode === "daily" ? 512 : 538;
      const auraGrad = ctx.createRadialGradient(540, auraCenterY, 40, 540, auraCenterY, 460);
      auraGrad.addColorStop(
        0,
        theme.isObsidian ? "rgba(212, 175, 106, 0.24)" : getElementAura(sign.element, theme.isLight)
      );
      auraGrad.addColorStop(
        0.55,
        theme.isObsidian
          ? "rgba(212, 175, 106, 0.08)"
          : theme.isLight
          ? "rgba(11, 39, 107, 0.06)"
          : "rgba(38, 118, 255, 0.14)"
      );
      auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle deterministic luxury starfield & constellation micro-dots
      for (let i = 0; i < 68; i++) {
        const seed = (i * 9301 + 49297 + sign.index * 7919) % 233280;
        const sx = 64 + ((seed * 37) % (W - 128));
        const sy = 64 + ((seed * 73) % (H - 128));
        const r = i % 7 === 0 ? 2.6 : i % 3 === 0 ? 1.6 : 1.0;
        ctx.fillStyle = theme.isLight
          ? `rgba(184, 136, 44, ${i % 5 === 0 ? 0.35 : 0.18})`
          : `rgba(255, 240, 198, ${i % 5 === 0 ? 0.55 : 0.22})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. LUXURY ARCHITECTURAL DOUBLE GOLD FRAME + CORNER DIAMOND STARS
      const frameGrad = ctx.createLinearGradient(44, 44, W - 44, H - 44);
      frameGrad.addColorStop(0, theme.goldLight);
      frameGrad.addColorStop(0.35, theme.gold);
      frameGrad.addColorStop(0.7, theme.goldDark);
      frameGrad.addColorStop(1, theme.goldLight);

      ctx.strokeStyle = frameGrad;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 46);
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha = theme.isLight ? 0.32 : 0.38;
      ctx.lineWidth = 1.25;
      drawRoundedRect(ctx, 60, 60, W - 120, H - 120, 36);
      ctx.stroke();
      ctx.restore();

      // Corner sparkling 4-point diamond stars
      drawDiamondStar(ctx, 98, 98, 16, 4.5, theme.goldLight);
      drawDiamondStar(ctx, W - 98, 98, 16, 4.5, theme.goldLight);
      drawDiamondStar(ctx, 98, H - 98, 16, 4.5, theme.goldLight);
      drawDiamondStar(ctx, W - 98, H - 98, 16, 4.5, theme.goldLight);

      // 3. TOP ROYAL BRAND CREST (NEW 3D ASTROLABE "A" + BESPOKE 24K GOLD & DIAMOND "أبراج")
      const emblemSize = 110;
      const wordH = 100;
      const wordW = wordmarkImg ? Math.round((wordmarkImg.naturalWidth / wordmarkImg.naturalHeight) * wordH) : 126;
      const lockGap = 24;
      const lockTotalW = emblemSize + lockGap + wordW;
      const lockStartX = (W - lockTotalW) / 2;
      const lockTopY = 86;

      ctx.save();
      ctx.shadowColor = theme.isLight ? "rgba(11, 39, 107, 0.24)" : "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      // In Arabic RTL: Emblem on the right, Wordmark on the left
      if (wordmarkImg) {
        ctx.drawImage(wordmarkImg, lockStartX, lockTopY + 5, wordW, wordH);
      }
      if (emblemImg) {
        ctx.drawImage(emblemImg, lockStartX + wordW + lockGap, lockTopY, emblemSize, emblemSize);
      }
      ctx.restore();

      // Arabic Date Pill directly under brand crest with generous clearance above astrolabe ring
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      const datePillW = 540;
      const datePillH = 48;
      const datePillX = (W - datePillW) / 2;
      const datePillY = 214;
      ctx.fillStyle = theme.pillFill;
      ctx.strokeStyle = theme.glassBorder;
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, datePillX, datePillY, datePillW, datePillH, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.isLight ? theme.goldDark : theme.goldLight;
      ctx.font = `600 24px ${sansFont}`;
      ctx.fillText(`المرصد اليومي  ✦  ${arabicDate}`, W / 2, datePillY + 32);

      // 4. CENTERPIECE 3D OPTICAL GLASS ZODIAC MEDALLION + GLOWING ASTROLABE RINGS
      const medR = cardMode === "daily" ? 156 : 174;
      const outerOrbitR = medR + 52;
      const midOrbitR = medR + 26;

      // Subtle diagonal golden planetary orbit ellipse behind the medallion
      ctx.save();
      ctx.translate(W / 2, auraCenterY);
      ctx.rotate(-0.34);
      ctx.beginPath();
      ctx.ellipse(0, 0, outerOrbitR + 68, outerOrbitR * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = theme.isLight ? "rgba(184, 136, 44, 0.34)" : "rgba(242, 207, 126, 0.38)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // Outer Astrolabe Degree Ring (72 astronomical graduation ticks!)
      ctx.save();
      ctx.translate(W / 2, auraCenterY);
      ctx.beginPath();
      ctx.arc(0, 0, outerOrbitR, 0, Math.PI * 2);
      ctx.strokeStyle = theme.isLight ? "rgba(11, 39, 107, 0.22)" : "rgba(228, 190, 109, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();

      for (let t = 0; t < 72; t++) {
        const ang = (t / 72) * Math.PI * 2;
        const isMajor = t % 6 === 0;
        const r1 = outerOrbitR - (isMajor ? 15 : 8);
        const r2 = outerOrbitR;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
        ctx.strokeStyle = isMajor
          ? theme.gold
          : theme.isLight
          ? "rgba(11, 39, 107, 0.16)"
          : "rgba(228, 190, 109, 0.25)";
        ctx.lineWidth = isMajor ? 2.4 : 1.2;
        ctx.stroke();
      }

      // 4 cardinal glowing star nodes on outer astrolabe ring
      for (let c = 0; c < 4; c++) {
        const ang = (c * Math.PI) / 2;
        drawDiamondStar(ctx, Math.cos(ang) * outerOrbitR, Math.sin(ang) * outerOrbitR, 11, 3.4, theme.goldLight);
      }

      // Middle Frosted Glass Halo Ring
      ctx.beginPath();
      ctx.arc(0, 0, midOrbitR, 0, Math.PI * 2);
      ctx.fillStyle = theme.isLight ? "rgba(11, 39, 107, 0.05)" : "rgba(255, 255, 255, 0.05)";
      ctx.fill();
      ctx.strokeStyle = theme.glassBorder;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      // Draw actual 3D Diamond-Faceted Crystal Zodiac Medallion!
      if (zodiacGlassImg) {
        ctx.save();
        ctx.shadowColor = theme.isLight ? "rgba(11, 39, 107, 0.26)" : "rgba(0, 0, 0, 0.62)";
        ctx.shadowBlur = 42;
        ctx.shadowOffsetY = 16;
        const dSize = medR * 2;
        ctx.drawImage(zodiacGlassImg, W / 2 - medR, auraCenterY - medR, dSize, dSize);
        ctx.restore();
      } else {
        ctx.fillStyle = theme.gold;
        ctx.font = `700 140px ${serifFont}`;
        ctx.fillText(sign.symbol, W / 2, auraCenterY + 50);
      }

      // 5. PERSONALIZED NAME BADGE (OPTIONAL) + SIGN TITLE + ELEMENT METADATA
      const trimmedName = userName.trim();
      let cursorY = auraCenterY + outerOrbitR + 58;

      if (trimmedName) {
        const nameText = `✦  رسالة خاصة لـ ${trimmedName}  ✦`;
        ctx.font = `600 27px ${sansFont}`;
        const nw = Math.min(820, Math.max(360, ctx.measureText(nameText).width + 76));
        ctx.fillStyle = theme.isLight ? "rgba(184, 136, 44, 0.14)" : "rgba(228, 190, 109, 0.16)";
        ctx.strokeStyle = theme.gold;
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, (W - nw) / 2, cursorY - 34, nw, 50, 25);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = theme.isLight ? theme.goldDark : theme.goldLight;
        ctx.fillText(nameText, W / 2, cursorY);
        cursorY += 84;
      }

      // Sign Full Name (Majestic Amiri Serif) — generous descender clearance for Arabic «ج»!
      ctx.save();
      ctx.shadowColor = theme.isLight ? "rgba(11, 39, 107, 0.12)" : "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = theme.ink;
      ctx.font = `700 82px ${serifFont}`;
      ctx.fillText(sign.fullNameAr, W / 2, cursorY + 24);
      ctx.restore();
      cursorY += 94;

      // Sign Astronomical Metadata Strip
      ctx.fillStyle = theme.inkMuted;
      ctx.font = `500 26px ${sansFont}`;
      ctx.fillText(`عنصر ${sign.element}  ·  الحاكم: ${sign.rulingPlanetAr}  ·  ${sign.dateRangeAr}`, W / 2, cursorY + 6);
      cursorY += 50;

      // 6. MODE-SPECIFIC CENTERPIECE GLASS CARD & METRICS
      if (cardMode === "daily") {
        // Golden Daily Headline
        ctx.fillStyle = theme.gold;
        ctx.font = `700 34px ${serifFont}`;
        const headLines = wrapArabicLines(ctx, `«${daily.headline}»`, 880, 2);
        headLines.forEach((hl, i) => {
          ctx.fillText(hl, W / 2, cursorY + 18 + i * 44);
        });
        cursorY += headLines.length * 44 + 26;

        // Pre-calculate advice wrapping for perfectly balanced vertical centering inside glass panel
        ctx.font = `700 37px ${serifFont}`;
        const boxX = 96;
        const boxW = W - 192;
        const adviceLines = wrapArabicLines(ctx, daily.advice, boxW - 104, 4);
        const lineStep = 58;
        const boxH = Math.min(340, Math.max(264, 128 + adviceLines.length * lineStep + 40));
        const boxY = cursorY;

        ctx.save();
        ctx.fillStyle = theme.glassFill;
        ctx.strokeStyle = theme.glassBorder;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 32);
        ctx.fill();
        ctx.stroke();

        // Specular diagonal glass sheen on top edge
        const sheen = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + 110);
        sheen.addColorStop(0, theme.isLight ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.10)");
        sheen.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = sheen;
        drawRoundedRect(ctx, boxX + 2, boxY + 2, boxW - 4, 100, 30);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = theme.gold;
        ctx.font = `700 27px ${sansFont}`;
        ctx.fillText("✦  حكمة ونصيحة اليوم  ✦", W / 2, boxY + 58);

        ctx.fillStyle = theme.ink;
        ctx.font = `700 37px ${serifFont}`;
        const contentTop = boxY + 86;
        const contentH = boxH - 104;
        const textBlockH = (adviceLines.length - 1) * lineStep;
        const startAdviceY = contentTop + (contentH - textBlockH) / 2 + 12;
        adviceLines.forEach((line, idx) => {
          ctx.fillText(line, W / 2, startAdviceY + idx * lineStep);
        });

        // 4 Luminous Circular Energy Progress Rings
        const scoresY = Math.min(1488, boxY + boxH + 106);
        const scores = [
          { label: "المهنة", v: daily.scoreCareer, c1: "#FFE082", c2: "#D4A138" },
          { label: "العاطفة", v: daily.scoreLove, c1: "#7BE8FF", c2: "#268BFF" },
          { label: "المال", v: daily.scoreMoney, c1: "#FFE394", c2: "#E0A526" },
          { label: "الصحة", v: daily.scoreHealth, c1: "#90F5D0", c2: "#18B88C" },
        ];
        const ringSpacing = 222;
        const firstRingX = W / 2 - ringSpacing * 1.5;

        scores.forEach((sc, i) => {
          const cx = firstRingX + i * ringSpacing;
          const cy = scoresY;
          const rad = 64;

          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fillStyle = theme.pillFill;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = theme.ringTrack;
          ctx.lineWidth = 8;
          ctx.stroke();

          const arcGrad = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
          arcGrad.addColorStop(0, theme.isLight ? theme.gold : sc.c1);
          arcGrad.addColorStop(1, theme.isLight ? "#0B276B" : sc.c2);
          ctx.beginPath();
          ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * sc.v) / 100);
          ctx.strokeStyle = arcGrad;
          ctx.lineWidth = 8.5;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.lineCap = "butt";

          ctx.fillStyle = theme.ink;
          ctx.font = `700 32px ${sansFont}`;
          ctx.fillText(`${sc.v}%`, cx, cy + 11);

          ctx.fillStyle = theme.inkMuted;
          ctx.font = `600 25px ${sansFont}`;
          ctx.fillText(sc.label, cx, cy + 102);
        });

        // 3 Frosted Lucky Pills Row
        const pillsY = Math.min(1624, scoresY + 132);
        const pills = [
          `رقم الحظ: ${daily.luckyNumber}`,
          `لون اليوم: ${daily.luckyColor}`,
          `التوافق: ${bestMatchSign.nameAr}`,
        ];
        const pillW = 282;
        const pillGap = 24;
        const pStartX = (W - (pillW * 3 + pillGap * 2)) / 2;
        pills.forEach((txt, idx) => {
          const px = pStartX + idx * (pillW + pillGap);
          ctx.fillStyle = theme.pillFill;
          ctx.strokeStyle = theme.glassBorder;
          ctx.lineWidth = 1.4;
          drawRoundedRect(ctx, px, pillsY, pillW, 56, 28);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = theme.isLight ? theme.ink : theme.goldLight;
          ctx.font = `600 23px ${sansFont}`;
          ctx.fillText(txt, px + pillW / 2, pillsY + 37);
        });
      } else if (cardMode === "quote") {
        // HIGH-AESTHETIC VIRAL QUOTE POSTER MODE
        const boxX = 96;
        const boxW = W - 192;
        const boxY = cursorY + 16;
        const boxH = trimmedName ? 450 : 500;

        ctx.save();
        ctx.fillStyle = theme.glassFill;
        ctx.strokeStyle = theme.glassBorder;
        ctx.lineWidth = 2.2;
        drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 38);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Sculpted Cartier golden star ornament with hairline taper wings
        const ornY = boxY + 64;
        ctx.strokeStyle = theme.glassBorder;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 170, ornY);
        ctx.lineTo(W / 2 - 36, ornY);
        ctx.moveTo(W / 2 + 36, ornY);
        ctx.lineTo(W / 2 + 170, ornY);
        ctx.stroke();
        drawDiamondStar(ctx, W / 2, ornY, 22, 6.5, theme.goldLight);

        ctx.fillStyle = theme.ink;
        ctx.font = `700 44px ${serifFont}`;
        const qLines = wrapArabicLines(ctx, daily.advice, boxW - 104, 4);
        const qStep = 68;
        const qStartY = boxY + 144 + Math.max(0, (3 - qLines.length) * 26);
        qLines.forEach((l, i) => {
          ctx.fillText(l, W / 2, qStartY + i * qStep);
        });

        // Subtle gold divider & sign motto
        ctx.strokeStyle = theme.glassBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 140, boxY + boxH - 102);
        ctx.lineTo(W / 2 + 140, boxY + boxH - 102);
        ctx.stroke();

        ctx.fillStyle = theme.gold;
        ctx.font = `600 28px ${sansFont}`;
        const mLines = wrapArabicLines(ctx, sign.mottoAr, boxW - 120, 2);
        mLines.forEach((ml, idx) => {
          ctx.fillText(ml, W / 2, boxY + boxH - 56 + idx * 34);
        });

        // Compact lucky strip below quote card
        const stripY = boxY + boxH + 40;
        ctx.fillStyle = theme.inkMuted;
        ctx.font = `600 26px ${sansFont}`;
        ctx.fillText(
          `رقم الحظ ${daily.luckyNumber}  ✦  لون اليوم: ${daily.luckyColor}  ✦  الأقرب لقلبك: ${bestMatchSign.nameAr}`,
          W / 2,
          stripY + 26
        );
      } else {
        // EVERGREEN ZODIAC IDENTITY & PRIDE CARD MODE
        const boxX = 96;
        const boxW = W - 192;
        const boxY = cursorY + 12;
        const boxH = trimmedName ? 468 : 518;

        ctx.save();
        ctx.fillStyle = theme.glassFill;
        ctx.strokeStyle = theme.glassBorder;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 36);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = theme.gold;
        ctx.font = `700 30px ${sansFont}`;
        ctx.fillText("✦  أبرز 3 سمات تصنع سحر شخصيتي  ✦", W / 2, boxY + 62);

        const topTraits = sign.strengths.slice(0, 3);
        topTraits.forEach((trait, idx) => {
          const ty = boxY + 100 + idx * 98;
          ctx.fillStyle = theme.pillFill;
          ctx.strokeStyle = theme.glassBorder;
          ctx.lineWidth = 1.4;
          drawRoundedRect(ctx, boxX + 44, ty, boxW - 88, 76, 24);
          ctx.fill();
          ctx.stroke();

          drawDiamondStar(ctx, boxX + boxW - 84, ty + 38, 12, 3.5, theme.goldLight);
          ctx.fillStyle = theme.ink;
          ctx.font = `700 33px ${serifFont}`;
          ctx.fillText(trait, W / 2 - 12, ty + 49);
        });

        ctx.fillStyle = theme.inkMuted;
        ctx.font = `600 25px ${sansFont}`;
        ctx.fillText(`الحجر الكريم: ${sign.gemstoneAr}  ·  أفضل توافق: ${bestMatchSign.nameAr}`, W / 2, boxY + boxH - 34);
      }

      // 7. VIRAL OFFICIAL WEBSITE BRANDED FOOTER (abrag.net)
      const footY = 1712;
      const pillDomainW = 620;
      const pillDomainH = 74;
      const pillDomainX = (W - pillDomainW) / 2;

      const domGrad = ctx.createLinearGradient(pillDomainX, footY, pillDomainX + pillDomainW, footY);
      if (theme.isLight) {
        domGrad.addColorStop(0, "#071A4B");
        domGrad.addColorStop(0.5, "#0B276B");
        domGrad.addColorStop(1, "#071A4B");
      } else {
        domGrad.addColorStop(0, "rgba(184, 136, 44, 0.22)");
        domGrad.addColorStop(0.5, "rgba(242, 207, 126, 0.34)");
        domGrad.addColorStop(1, "rgba(184, 136, 44, 0.22)");
      }

      ctx.save();
      ctx.fillStyle = domGrad;
      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = 2.2;
      drawRoundedRect(ctx, pillDomainX, footY, pillDomainW, pillDomainH, 37);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawDiamondStar(ctx, pillDomainX + 44, footY + 37, 11, 3.2, theme.goldLight);
      drawDiamondStar(ctx, pillDomainX + pillDomainW - 44, footY + 37, 11, 3.2, theme.goldLight);

      ctx.save();
      ctx.direction = "ltr";
      ctx.fillStyle = theme.isLight ? "#FFE49E" : "#FFFFFF";
      ctx.font = `700 36px ${sansFont}`;
      ctx.fillText(`https://${BRAND_DOMAIN}`, W / 2, footY + 50);
      ctx.restore();

      ctx.fillStyle = theme.inkMuted;
      ctx.font = `600 24px ${sansFont}`;
      ctx.fillText(`اكتشف حظك اليوم وملف برجك الكامل مجاناً على منصة ${BRAND_NAME_AR}`, W / 2, footY + 120);

      return canvas;
    } finally {
      setIsRendering(false);
    }
  }, [arabicDate, bestMatchSign.nameAr, cardMode, cardTheme, daily, getCachedImage, sign, userName]);

  // Live re-render whenever sign, theme, mode, or name changes
  useEffect(() => {
    const timer = setTimeout(() => {
      void renderStoryCanvas();
    }, 60);
    return () => clearTimeout(timer);
  }, [renderStoryCanvas]);

  const handleDownload = async () => {
    const canvas = (await renderStoryCanvas()) || canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `abrag-story-${sign.slug}-${dateIso}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setStatusMsg("تم حفظ بطاقة ستوري «أبراج» بدقة 1080×1920 جاهزة للنشر على إنستغرام وسناب وواتساب!");
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleNativeShare = async () => {
    const canvas = (await renderStoryCanvas()) || canvasRef.current;
    const shareText = `${sign.fullNameAr} — حظك اليوم (${arabicDate}):\n«${daily.headline}»\n${daily.advice}\n\nاكتشف برجك اليوم على منصة أبراج:\nhttps://${BRAND_DOMAIN}/horoscope/${sign.slug}`;

    if (canvas && typeof navigator !== "undefined" && navigator.share) {
      try {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
        if (blob) {
          const file = new File([blob], `abrag-story-${sign.slug}-${dateIso}.png`, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `${sign.fullNameAr} | ${BRAND_NAME_AR}`,
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: `${sign.fullNameAr} | ${BRAND_NAME_AR}`,
          text: shareText,
          url: `https://${BRAND_DOMAIN}/horoscope/${sign.slug}`,
        });
        return;
      } catch {
        // user canceled share dialog
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setStatusMsg("تم نسخ نص البطاقة ورابط abrag.net للمشاركة الفورية — ويمكنك تحميل الصورة بجواره!");
      setTimeout(() => setStatusMsg(null), 4000);
    } catch {
      await handleDownload();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${BRAND_DOMAIN}/horoscope/${sign.slug}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div id="story-card" className="editorial-split-2" style={{ background: "var(--bg-surface)", borderRadius: "20px" }}>
      <div className="editorial-pane" style={{ gap: "1.15rem" }}>
        <span className="eyebrow">
          <Sparkles size={14} />
          استوديو بطاقات الستوري 3D · ABRAG STORIES
        </span>
        <h2 className="font-serif" style={{ fontSize: "1.95rem", lineHeight: 1.35 }}>
          صمّم بطاقة ستوري فاخرة لبرجك مع رابط {BRAND_DOMAIN}
        </h2>
        <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>
          بطاقة عمودية عالية الدقة (<strong>1080×1920</strong>) بهوية منصة <strong>«أبراج»</strong> الجديدة وأيقونات
          الأبراج الزجاجية ثلاثية الأبعاد — جاهزة للنشر بضغطة واحدة على ستوري إنستغرام، سناب شات، وحالات واتساب.
        </p>

        {/* Sign + Personal Name */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              اختر برجك
            </label>
            <select
              id="story-sign-select"
              className="arch-select"
              value={signSlug}
              onChange={(e) => setSignSlug(e.target.value)}
            >
              {ZODIAC_SIGNS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.symbol} {s.fullNameAr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                <User size={13} />
                اسمك على البطاقة (اختياري)
              </span>
            </label>
            <input
              id="story-user-name"
              type="text"
              maxLength={24}
              placeholder="مثال: سارة أو أحمد"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="arch-select"
              style={{ width: "100%" }}
            />
          </div>
        </div>

        {/* 4 Official Brand Theme Swatches (Including Obsidian & 3D Gold) */}
        <div>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.45rem" }}>
            ألوان وهوية البطاقة (متطابقة مع نسخ الموقع الثلاث)
          </span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.6rem" }}>
            {(Object.values(STORY_THEMES) as ThemePalette[]).map((t) => {
              const active = cardTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCardTheme(t.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.45rem",
                    padding: "0.65rem 0.5rem",
                    borderRadius: "14px",
                    background: active ? "var(--bg-elevated)" : "transparent",
                    border: active ? "1.5px solid var(--gold)" : "1px solid var(--hairline)",
                    color: "var(--ink-primary)",
                    cursor: "pointer",
                    textAlign: "center",
                    fontSize: "0.74rem",
                    fontWeight: active ? 700 : 500,
                    transition: "all 0.2s ease",
                  }}
                >
                  <span
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      background: t.swatch,
                      border: "1.5px solid rgba(212, 175, 106, 0.65)",
                      boxShadow: active ? "0 0 0 3px rgba(212,175,106,0.22)" : "none",
                    }}
                  />
                  <span>{t.labelAr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Viral Content Modes */}
        <div>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.45rem" }}>
            نمط البطاقة للمشاركة
          </span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.6rem" }}>
            {STORY_MODES.map((m) => {
              const active = cardMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCardMode(m.id)}
                  style={{
                    padding: "0.65rem 0.6rem",
                    borderRadius: "12px",
                    background: active ? "var(--gold)" : "transparent",
                    color: active ? "#061224" : "var(--ink-primary)",
                    border: active ? "1.5px solid var(--gold)" : "1px solid var(--hairline)",
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ fontSize: "0.8rem", fontWeight: 700 }}>{m.labelAr}</div>
                  <div style={{ fontSize: "0.68rem", opacity: active ? 0.85 : 0.7, marginTop: "0.15rem" }}>
                    {m.subAr}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
          <button type="button" id="download-story-card-btn" className="btn-primary" onClick={handleDownload}>
            <Download size={16} />
            <span>تحميل البطاقة HD (1080×1920)</span>
          </button>
          <button type="button" id="share-story-card-btn" className="btn-outline" onClick={handleNativeShare}>
            <Share2 size={16} />
            <span>مشاركة الصورة مباشرةً</span>
          </button>
          <button type="button" className="btn-outline" onClick={handleCopyLink}>
            {copiedLink ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedLink ? "تم نسخ الرابط" : `نسخ رابط ${BRAND_DOMAIN}`}</span>
          </button>
        </div>

        {statusMsg && (
          <p
            style={{
              fontSize: "0.84rem",
              color: "var(--gold)",
              background: "rgba(212, 175, 106, 0.10)",
              border: "1px solid rgba(212, 175, 106, 0.32)",
              padding: "0.6rem 0.9rem",
              borderRadius: "12px",
            }}
          >
            {statusMsg}
          </p>
        )}
      </div>

      {/* Live 1:1 Pixel-Exact 1080x1920 3D Story Preview */}
      <div
        className="editorial-pane"
        style={{
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 45%, rgba(212, 175, 106, 0.10), transparent 72%)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "340px",
            aspectRatio: "9 / 16",
            borderRadius: "28px",
            overflow: "hidden",
            boxShadow: "0 24px 64px rgba(3, 10, 28, 0.55), 0 0 0 1px rgba(212, 175, 106, 0.35)",
          }}
        >
          <canvas
            ref={canvasRef}
            aria-label={`معاينة بطاقة ستوري ${sign.fullNameAr} من منصة أبراج`}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              opacity: isRendering ? 0.9 : 1,
              transition: "opacity 0.18s ease",
            }}
          />
        </div>
        <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)", marginTop: "0.4rem" }}>
          معاينة حية مطابقة 100% للصورة النهائية بدقة 1080×1920 بكسل · جاهزة لـ Instagram &amp; WhatsApp &amp; Snapchat
        </span>
      </div>
    </div>
  );
}
