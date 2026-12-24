import Link from "next/link";
import { Smartphone } from "lucide-react";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, GOOGLE_PLAY_APP_URL } from "@/lib/abrag-config";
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
            <a
              href={GOOGLE_PLAY_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.65rem",
                marginTop: "1.1rem",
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
                <span style={{ fontSize: "0.66rem", color: "var(--ink-muted)" }}>احصل عليه الآن مجاناً من</span>
                <strong style={{ fontSize: "0.88rem", color: "var(--gold)" }}>Google Play (أندرويد)</strong>
              </span>
            </a>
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
              <li><Link href="/sleep">أصوات النوم العميق والاسترخاء (20 صوتاً)</Link></li>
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
          <a
            href={GOOGLE_PLAY_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--gold)", textDecoration: "underline", fontWeight: 600 }}
          >
            حمّل تطبيق أبراج الرسمي على Google Play
          </a>
        </div>
      </div>
    </footer>
  );
}
