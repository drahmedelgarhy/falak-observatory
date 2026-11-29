import Link from "next/link";
import { ZODIAC_SIGNS } from "@/data/zodiac";

export function SiteFooter({ totalPages }: { totalPages: number }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <span className="brand-wordmark" style={{ fontSize: "2.1rem" }}>
                فَلَك
              </span>
              <span className="tag-pill tag-pill-gold">الإصدار المرجعي 2026</span>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.85, maxWidth: "42ch" }}>
              منصة عربية مستقلة تجمع بين رصد منازل القمر وحركة الكواكب اللحظية، وموسوعة تفسير الأحلام الكبرى، واستوديو قراءة الفنجان التراثي، ومختبر التوافق الفلكي بتجربة تحريرية رفيعة للويب وتطبيقات iOS و Android و Huawei AppGallery.
            </p>
            <p style={{ fontSize: "0.76rem", color: "var(--ink-muted)", marginTop: "1rem", lineHeight: 1.7 }}>
              تنويه ثقافي: جميع توقعات الأبراج وقراءات الفنجان وتفسير الأحلام تُقدّم لأغراض الثقافة العامة، التأمل النفسي، والترفيه الأدبي فقط.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">بوابات الأبراج الـ 12</h3>
            <ul className="footer-links" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem 1rem" }}>
              {ZODIAC_SIGNS.map((s) => (
                <li key={s.slug}>
                  <Link href={`/horoscope/${s.slug}`}>{s.fullNameAr}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">الموسوعات والأدوات</h3>
            <ul className="footer-links">
              <li><Link href="/dreams">موسوعة تفسير الأحلام الكبرى</Link></li>
              <li><Link href="/coffee-reading">استوديو قراءة الفنجان الذكي</Link></li>
              <li><Link href="/compatibility">موسوعة توافق الأبراج (144 ثنائياً)</Link></li>
              <li><Link href="/tools">حاسبة البرج الطالع والخريطة الفلكية</Link></li>
              <li><Link href="/birthdays/11-29">موسوعة مواليد الأيام (366 يوماً)</Link></li>
              <li><Link href="/articles">مجلة فَلَك التحريرية</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">المنصة والتطبيقات</h3>
            <ul className="footer-links">
              <li><Link href="/admin">لوحة مصنع المحتوى والأتمتة (100K)</Link></li>
              <li><Link href="/sitemap.xml">خريطة الموقع XML (SEO)</Link></li>
              <li><Link href="/manifest.webmanifest">تطبيق الويب التقدمي (PWA)</Link></li>
              <li style={{ color: "var(--gold)", marginTop: "0.4rem" }}>
                إجمالي الصفحات المفهرسة حالياً: {totalPages.toLocaleString("ar-EG")}
              </li>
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
          <span>© {new Date().getFullYear()} منصة فَلَك (FALAK Observatory) — جميع الحقوق محفوظة.</span>
          <span>متوافق مع Google Play · Apple App Store · Huawei AppGallery (HMS Core)</span>
        </div>
      </div>
    </footer>
  );
}
