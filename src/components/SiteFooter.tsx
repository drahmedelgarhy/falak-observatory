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
                أبراج
              </span>
              <span className="tag-pill tag-pill-gold">Abrag · com.abrag.app</span>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.85, maxWidth: "42ch" }}>
              منصة وتطبيق عربي مستقل يجمع بين رصد منازل القمر وحركة الكواكب اللحظية، وموسوعة تفسير الأحلام الكبرى، واستوديو قراءة الفنجان التراثي، ومختبر التوافق الفلكي للويب وأندرويد (Google Play و Huawei AppGallery).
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
              <li><Link href="/profile">ملفي الشخصي ودفتر الأحلام</Link></li>
              <li><Link href="/articles">مجلة أبراج التحريرية</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">التطبيق والامتثال</h3>
            <ul className="footer-links">
              <li><Link href="/vip">باقة أبراج VIP بلس</Link></li>
              <li><Link href="/about">عن المنصة وفريق التحرير</Link></li>
              <li><Link href="/privacy">سياسة الخصوصية</Link></li>
              <li><Link href="/terms">شروط الاستخدام وإخلاء المسؤولية</Link></li>
              <li><Link href="/admin">مركز الأتمتة ومصنع الـ 100K</Link></li>
              <li style={{ color: "var(--gold)", marginTop: "0.35rem" }}>
                إجمالي الصفحات المفهرسة: {totalPages.toLocaleString("ar-EG")}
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
          <span>© {new Date().getFullYear()} تطبيق ومنصة أبراج (Abrag — com.abrag.app) — جميع الحقوق محفوظة.</span>
          <span>متوافق مع Google Play · Huawei AppGallery (HMS) · Apple App Store</span>
        </div>
      </div>
    </footer>
  );
}
