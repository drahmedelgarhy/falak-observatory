import Link from "next/link";
import { Smartphone } from "lucide-react";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import {
  APPLE_APP_STORE_MADAR_URL,
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  GOOGLE_PLAY_APP_URL,
} from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";

export function SiteFooter({ totalPages }: { totalPages: number }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
                alt="أيقونة أبراج الزجاجية 3D"
                className="brand-emblem-3d-footer"
              />
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass)}
                alt="شعار أبراج 3D الزجاجي"
                className="brand-wordmark-3d-footer"
              />
              <span className="tag-pill tag-pill-gold" style={{ fontSize: "0.72rem" }}>
                {BRAND_DOMAIN}
              </span>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.85, maxWidth: "44ch" }}>
              منصة وتطبيق {BRAND_NAME_AR} ({BRAND_DOMAIN}) للأبراج اليومية، صفات وعيوب ومميزات وأسرار الأبراج، أشهر علماء الأبراج، التوافق العاطفي، واستوديوهات الفنجان وملامح الوجه وكف اليد الترفيهية.
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "1rem", lineHeight: 1.75 }}>
              <strong>سياسة صفر تنبؤ مستقبلي:</strong> لا يقدّم موقع وتطبيق {BRAND_DOMAIN} أي تنبؤات مستقبلية أو ادعاءات غيبية؛ جميع المقالات والأدوات مصممة للترفيه الثقافي وتحليل الشخصيات وتقديم نصائح عملية قوية يومياً.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.1rem" }}>
              <a
                href={APPLE_APP_STORE_MADAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  padding: "0.65rem 1.05rem",
                  borderRadius: "14px",
                  background: "rgba(8, 47, 59, 0.55)",
                  border: "1px solid rgba(158, 229, 238, 0.55)",
                  color: "#ffffff",
                  textDecoration: "none",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
                }}
                aria-label="تحميل تطبيق مدار للآيفون من Apple App Store"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#9EE5EE" style={{ flexShrink: 0 }} aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
                </svg>
                <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
                  <span style={{ fontSize: "0.66rem", color: "#cfeef2" }}>نسخة الآيفون وiPad (مدار)</span>
                  <strong style={{ fontSize: "0.88rem", color: "#9EE5EE" }}>Apple App Store</strong>
                </span>
              </a>

              <a
                href={GOOGLE_PLAY_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  padding: "0.65rem 1.05rem",
                  borderRadius: "14px",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid var(--gold)",
                  color: "var(--ink-primary)",
                  textDecoration: "none",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
                }}
                aria-label="تحميل تطبيق أبراج من Google Play"
              >
                <Smartphone size={20} style={{ color: "var(--gold)", flexShrink: 0 }} />
                <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
                  <span style={{ fontSize: "0.66rem", color: "var(--ink-muted)" }}>نسخة الأندرويد (أبراج)</span>
                  <strong style={{ fontSize: "0.88rem", color: "var(--gold)" }}>Google Play</strong>
                </span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">بوابات الأبراج الاثني عشر</h3>
            <ul className="footer-links" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem 1rem" }}>
              {ZODIAC_SIGNS.map((s) => (
                <li key={s.slug}>
                  <Link href={`/horoscope/${s.slug}`}>{s.fullNameAr}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">الاستوديوهات والموسوعات</h3>
            <ul className="footer-links">
              <li><Link href="/daily-horoscopes">حظك اليوم والأبراج اليومية</Link></li>
              <li><Link href="/sleep">أصوات النوم العميق والاسترخاء (58 صوتاً)</Link></li>
              <li><Link href="/wellness">التنفس والتركيز والمفكرة واختبار MBTI</Link></li>
              <li><Link href="/astrologers">أشهر علماء وخبراء الأبراج</Link></li>
              <li><Link href="/face-reading">استوديو تحليل ملامح الوجه الترفيهي</Link></li>
              <li><Link href="/palm-reading">استوديو قراءة كف اليد الترفيهي</Link></li>
              <li><Link href="/coffee-reading">استوديو قراءة الفنجان الترفيهي</Link></li>
              <li><Link href="/compatibility">توافق الأبراج (144 ثنائياً)</Link></li>
              <li><Link href="/dreams">موسوعة الرموز والأحلام</Link></li>
              <li><Link href="/articles">مكتبة المقالات الحصرية</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">المجتمع والحساب والامتثال</h3>
            <ul className="footer-links">
              <li><Link href="/community">مجتمع أبراج التفاعلي والريلز</Link></li>
              <li><Link href="/profile">ملفي الشخصي (نمط إنستغرام) والأصدقاء</Link></li>
              <li><Link href="/tools#story-card">استوديو بطاقات الستوري 3D</Link></li>
              <li><Link href="/vip">باقة أبراج VIP بلس</Link></li>
              <li><Link href="/madar">تطبيق مدار للآيفون (Madar iOS)</Link></li>
              <li><Link href="/about">عن {BRAND_DOMAIN} وفريق التحرير</Link></li>
              <li><Link href="/contact">اتصل بنا</Link></li>
              <li><Link href="/privacy">سياسة الخصوصية</Link></li>
              <li><Link href="/terms">شروط الاستخدام وإخلاء المسؤولية</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: "1.5rem",
            fontSize: "0.78rem",
            color: "var(--ink-muted)",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <span>© {new Date().getFullYear()} {BRAND_NAME_AR} ({BRAND_DOMAIN}) — جميع الحقوق محفوظة.</span>
          <div style={{ display: "flex", gap: "1.1rem", flexWrap: "wrap", alignItems: "center" }}>
            <a
              href={APPLE_APP_STORE_MADAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)", textDecoration: "underline", fontWeight: 600 }}
            >
              تطبيق مدار للآيفون (App Store)
            </a>
            <a
              href={GOOGLE_PLAY_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)", textDecoration: "underline", fontWeight: 600 }}
            >
              تطبيق أبراج للأندرويد (Google Play)
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
