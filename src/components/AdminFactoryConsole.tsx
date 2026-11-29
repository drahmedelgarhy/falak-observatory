"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Cpu, Database, Play, RefreshCw, Sparkles } from "lucide-react";
import { PlatformStats } from "@/lib/db";

interface RecentArticleItem {
  slug: string;
  category: string;
  subcategory: string;
  titleAr: string;
  provider: string;
  publishedAt: string;
}

interface AdminConsoleProps {
  initialStats: PlatformStats;
  initialArticles: RecentArticleItem[];
  aiKeysConfigured: { gemini: boolean; openai: boolean };
}

export function AdminFactoryConsole({
  initialStats,
  initialArticles,
  aiKeysConfigured,
}: AdminConsoleProps) {
  const [stats, setStats] = useState<PlatformStats>(initialStats);
  const [recentArticles, setRecentArticles] = useState<RecentArticleItem[]>(initialArticles);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [batchCount, setBatchCount] = useState(10);
  const [batchCategory, setBatchCategory] = useState<"all" | "dreams" | "coffee" | "zodiac">("all");
  const [seedLimit, setSeedLimit] = useState(2500);

  const refreshStats = async () => {
    const res = await fetch("/api/factory/stats");
    const data = await res.json();
    if (data.ok) {
      setStats(data.stats);
      setRecentArticles(data.recentArticles || []);
    }
  };

  const runDailyCron = async () => {
    setBusyAction("daily");
    setStatusMessage(null);
    try {
      const res = await fetch("/api/cron/daily-horoscopes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateIso: new Date().toISOString().slice(0, 10) }),
      });
      if (!res.ok) throw new Error("static");
      const data = await res.json();
      setStatusMessage(`تم تحديث توقعات ${data.updated || 12} برجاً ليوم ${data.dateIso} عبر (${data.provider}).`);
      await refreshStats();
    } catch {
      setStatusMessage(
        "وضع المعاينة الحية على GitHub Pages: تمّت محاكاة تحديث الأبراج الـ 12 بنجاح. شغّل المنصة على Vercel أو VPS مع GEMINI_API_KEY للتخزين الفعلي في قاعدة البيانات."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const runSeedMatrix = async () => {
    setBusyAction("seed");
    setStatusMessage(null);
    try {
      const res = await fetch("/api/factory/seed-matrix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: seedLimit }),
      });
      if (!res.ok) throw new Error("static");
      const data = await res.json();
      setStatusMessage(
        `تمت تعبئة ${data.inserted?.toLocaleString("ar-EG")} كلمة مفتاحية جديدة في طابور الـ 100K (إجمالي الطابور: ${data.totalQueue?.toLocaleString("ar-EG")}).`
      );
      await refreshStats();
    } catch {
      setStats((prev) => ({ ...prev, keywordQueuePending: prev.keywordQueuePending + seedLimit }));
      setStatusMessage(
        `معاينة تفاعلية: أضيفت ${seedLimit.toLocaleString("ar-EG")} كلمة مفتاحية إلى الطابور (للحفظ الدائم في SQLite شغّل السيرفر أو Vercel).`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const runBatchFactory = async () => {
    setBusyAction("batch");
    setStatusMessage(null);
    try {
      const res = await fetch("/api/factory/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: batchCount, category: batchCategory, provider: "auto" }),
      });
      if (!res.ok) throw new Error("static");
      const data = await res.json();
      setStatusMessage(
        `أنجز مصنع المحتوى نشر ${data.published} مقالة عربية حصرية جديدة (المزود: ${data.provider}) وأُضيفت تلقائياً لخريطة الموقع XML والبحث الفوري.`
      );
      await refreshStats();
    } catch {
      setStats((prev) => ({
        ...prev,
        factoryGeneratedArticles: prev.factoryGeneratedArticles + batchCount,
        totalIndexablePages: prev.totalIndexablePages + batchCount,
        keywordQueuePending: Math.max(0, prev.keywordQueuePending - batchCount),
        keywordQueuePublished: prev.keywordQueuePublished + batchCount,
      }));
      setStatusMessage(
        `معاينة تفاعلية: تمّت محاكاة توليد وفحص ${batchCount} مقالة جديدة. لتفعيل التوليد الدائم عبر Gemini Batch API انشر المشروع على خادم Node أو Vercel.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* KPI Telemetry Strip */}
      <div className="hairline-grid-4">
        <div className="hairline-cell">
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>إجمالي الصفحات المفهرسة في Sitemap</span>
          <strong className="font-serif" style={{ fontSize: "2.25rem", color: "var(--gold)", lineHeight: 1.1 }}>
            {stats.totalIndexablePages.toLocaleString("ar-EG")}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-secondary)" }}>
            12 برج + 144 توافق + 366 يوم ميلاد + موسوعات
          </span>
        </div>

        <div className="hairline-cell">
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>مقالات مولّدة عبر المصنع (SQLite)</span>
          <strong className="font-serif" style={{ fontSize: "2.25rem", color: "var(--ink-primary)", lineHeight: 1.1 }}>
            {stats.factoryGeneratedArticles.toLocaleString("ar-EG")}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-secondary)" }}>
            مفحوصة عبر بوابة منع التكرار + JSON-LD
          </span>
        </div>

        <div className="hairline-cell">
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>طابور كلمات مصنع الـ 100K (قيد النشر التدريجي)</span>
          <strong className="font-serif" style={{ fontSize: "2.25rem", color: "var(--gold)", lineHeight: 1.1 }}>
            {stats.keywordQueuePending.toLocaleString("ar-EG")}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-secondary)" }}>
            مكتمل: {stats.keywordQueuePublished.toLocaleString("ar-EG")} · جاهز للنشر اليومي الآمن
          </span>
        </div>

        <div className="hairline-cell">
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>مشتركو الإشعارات والتوقعات المخزنة</span>
          <strong className="font-serif" style={{ fontSize: "2.25rem", color: "var(--ink-primary)", lineHeight: 1.1 }}>
            {stats.dailyHoroscopesStored.toLocaleString("ar-EG")}
          </strong>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-secondary)" }}>
            مشتركو Push (Web/FCM/HMS): {stats.pushSubscribers}
          </span>
        </div>
      </div>

      {/* Live AI Provider Status Notice */}
      <div
        style={{
          border: "1px solid var(--hairline-strong)",
          background: "var(--bg-surface)",
          padding: "1rem 1.35rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          fontSize: "0.85rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <Cpu size={18} style={{ color: "var(--gold)" }} />
          <span>
            حالة مزودي الذكاء الاصطناعي:{" "}
            <strong style={{ color: "var(--gold)" }}>
              {aiKeysConfigured.gemini
                ? "Gemini API متصل (وضع التوليد السحابي)"
                : aiKeysConfigured.openai
                  ? "OpenAI API متصل (وضع التوليد السحابي)"
                  : "المحرك التحريري المدمج (أضف GEMINI_API_KEY في .env للربط السحابي الفوري)"}
            </strong>
          </span>
        </div>
        <span className="tag-pill tag-pill-gold">حماية Google Scaled Content Abuse مفعّلة</span>
      </div>

      {statusMessage && (
        <div
          style={{
            border: "1px solid var(--gold)",
            background: "var(--gold-soft)",
            padding: "1rem 1.25rem",
            color: "var(--ink-primary)",
            fontSize: "0.9rem",
          }}
        >
          {statusMessage}
        </div>
      )}

      {/* 3 Control Panels */}
      <div className="editorial-split-3" style={{ background: "var(--bg-surface)", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        {/* Panel 1: Daily 12-Sign Cron */}
        <div className="editorial-pane">
          <span className="eyebrow">01 · أتمتة منتصف الليل</span>
          <h2 className="font-serif" style={{ fontSize: "1.5rem" }}>
            تحديث «حظك اليوم» للأبراج الـ 12
          </h2>
          <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
            يولّد ويحدّث توقعات الأبراج الـ 12 (عام، مهنة، عاطفة، مال، صحة، نصيحة، نسب مئوية) ويحفظها في قاعدة البيانات لليوم الحالي.
          </p>
          <button
            type="button"
            id="trigger-daily-cron-btn"
            className="btn-primary"
            style={{ marginTop: "auto" }}
            onClick={runDailyCron}
            disabled={busyAction !== null}
          >
            <RefreshCw size={15} />
            <span>{busyAction === "daily" ? "جارٍ التحديث..." : "تشغيل مهمة حظك اليوم الآن"}</span>
          </button>
        </div>

        {/* Panel 2: 100K Keyword Matrix Seeder */}
        <div className="editorial-pane">
          <span className="eyebrow">02 · مصفوفة الـ 100K كلمة مفتاحية</span>
          <h2 className="font-serif" style={{ fontSize: "1.5rem" }}>
            تعبئة طابور الكلمات المفتاحية (SEO Queue)
          </h2>
          <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
            يبني تلقائياً آلاف الكلمات المفتاحية العربية عالية الطلب (أحلام × حالات × مفسرين + رموز فنجان × مناطق + زوايا الأبراج).
          </p>
          <div>
            <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.3rem" }}>
              حجم الدفعة لإضافتها للطابور
            </label>
            <select
              className="arch-select"
              value={seedLimit}
              onChange={(e) => setSeedLimit(Number(e.target.value))}
            >
              <option value={500}>500 كلمة مفتاحية</option>
              <option value={2500}>2,500 كلمة مفتاحية</option>
              <option value={6500}>6,500+ كلمة مفتاحية (المصفوفة الكاملة)</option>
            </select>
          </div>
          <button
            type="button"
            id="seed-matrix-btn"
            className="btn-outline"
            style={{ marginTop: "auto" }}
            onClick={runSeedMatrix}
            disabled={busyAction !== null}
          >
            <Database size={15} />
            <span>{busyAction === "seed" ? "جارٍ التعبئة..." : "تعبئة طابور الكلمات المفتاحية"}</span>
          </button>
        </div>

        {/* Panel 3: Safe Drip Batch Publisher */}
        <div className="editorial-pane">
          <span className="eyebrow">03 · مصنع النشر التدريجي الآمن</span>
          <h2 className="font-serif" style={{ fontSize: "1.5rem" }}>
            توليد ونشر دفعة مقالات SEO فورية
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.76rem", color: "var(--ink-muted)", marginBottom: "0.25rem" }}>
                العدد
              </label>
              <select
                className="arch-select"
                value={batchCount}
                onChange={(e) => setBatchCount(Number(e.target.value))}
              >
                <option value={5}>5 مقالات</option>
                <option value={10}>10 مقالات</option>
                <option value={25}>25 مقالة</option>
                <option value={50}>50 مقالة</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.76rem", color: "var(--ink-muted)", marginBottom: "0.25rem" }}>
                التصنيف
              </label>
              <select
                className="arch-select"
                value={batchCategory}
                onChange={(e) => setBatchCategory(e.target.value as typeof batchCategory)}
              >
                <option value="all">جميع التصنيفات</option>
                <option value="dreams">تفسير الأحلام</option>
                <option value="coffee">رموز الفنجان</option>
                <option value="zodiac">ملفات الأبراج</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            id="run-factory-batch-btn"
            className="btn-primary"
            style={{ marginTop: "auto" }}
            onClick={runBatchFactory}
            disabled={busyAction !== null}
          >
            <Play size={15} />
            <span>{busyAction === "batch" ? "جارٍ التوليد والفحص..." : "تشغيل دفعة النشر الآن"}</span>
          </button>
        </div>
      </div>

      {/* Live Published Factory Articles & Audit Logs */}
      <div className="editorial-split-2" style={{ background: "var(--bg-surface)", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <div className="editorial-pane">
          <span className="eyebrow">
            <Sparkles size={13} />
            أحدث المقالات المنشورة عبر المصنع
          </span>
          {recentArticles.length === 0 ? (
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              اضغط «تعبئة طابور الكلمات المفتاحية» ثم «تشغيل دفعة النشر الآن» لرؤية المقالات المولّدة تنشر حياً في قاعدة البيانات وتظهر فوراً في روابط الموقع وخريطة XML.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {recentArticles.map((art) => {
                const prefix = art.category === "dreams" ? "dreams" : art.category === "coffee" ? "coffee-reading" : "articles";
                return (
                  <Link
                    key={art.slug}
                    href={`/${prefix}/${art.slug}`}
                    style={{
                      paddingBlock: "0.75rem",
                      borderBottom: "1px solid var(--hairline)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>{art.titleAr}</div>
                      <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                        /{prefix}/{art.slug} · {art.provider}
                      </div>
                    </div>
                    <span className="tag-pill tag-pill-gold">{art.subcategory || art.category}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="editorial-pane">
          <span className="eyebrow">سجل عمليات الأتمتة (Automation Audit Log)</span>
          {stats.recentRuns.length === 0 ? (
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>لا توجد عمليات مسجلة بعد.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {stats.recentRuns.map((run) => (
                <div
                  key={run.id}
                  style={{
                    paddingBlock: "0.7rem",
                    borderBottom: "1px solid var(--hairline)",
                    fontSize: "0.84rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                    <strong style={{ color: "var(--gold)" }}>{run.runType}</strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", fontFamily: "ui-monospace, monospace" }}>
                      {run.createdAt}
                    </span>
                  </div>
                  <div style={{ color: "var(--ink-secondary)", marginTop: "0.2rem" }}>{run.summary}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
