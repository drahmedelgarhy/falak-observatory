import type { Metadata } from "next";
import Link from "next/link";
import { Check, Shield, Users, Video } from "lucide-react";
import { AuthCard } from "@/components/AuthCard";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";

export const metadata: Metadata = {
  title: { absolute: `تسجيل الدخول وإنشاء حساب — ${BRAND_NAME_AR}` },
  description:
    "سجّل دخولك بحساب Google أو البريد الإلكتروني في منصة أبراج نت لإدارة ملفك الشخصي والأصدقاء والمشاركة في المجتمع.",
  alternates: {
    canonical: `${SITE_URL}/login/`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <section className="login-page-stage">
      <div className="container">
        <div className="login-split-frame">
          {/* Right Visual Showcase Column (RTL Start) */}
          <div className="login-showcase-panel">
            <div className="login-showcase-glow" aria-hidden="true" />
            <div className="login-showcase-inner">
              <div className="login-showcase-badge">
                <span>{BRAND_DOMAIN}</span>
                <span>·</span>
                <span>منصة الأبراج والمجتمع العربي</span>
              </div>

              <h2 className="login-showcase-title">
                مساحتك اليومية للأبراج، الأصدقاء، والمجتمع التفاعلي
              </h2>
              <p className="login-showcase-copy">
                انضم بحساب Google أو البريد الإلكتروني لتخصيص ملفك الشخصي على نمط إنستغرام، إضافة أصدقاء من الأبراج المتوافقة، ومشاركة يومياتك بخصوصية وأمان كامل.
              </p>

              {/* Sculpted 3D Medallions Trio Visual */}
              <div className="login-medallions-showcase" aria-hidden="true">
                <img src={assetPath("/images/zodiac/leo.webp")} alt="" className="login-medallion-orb is-side" />
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)} alt="" className="login-medallion-orb is-center" />
                <img src={assetPath("/images/zodiac/libra.webp")} alt="" className="login-medallion-orb is-side" />
              </div>

              <ul className="login-benefits-list">
                <li>
                  <span className="login-benefit-icon"><Users size={15} /></span>
                  <span>بروفايل شخصي أنيق مع شبكة صور ومنشورات وإضافة أصدقاء</span>
                </li>
                <li>
                  <span className="login-benefit-icon"><Video size={15} /></span>
                  <span>متابعة أحدث الريلز الحصرية والتفاعل المباشر بالإعجابات والتعليقات</span>
                </li>
                <li>
                  <span className="login-benefit-icon"><Shield size={15} /></span>
                  <span>تسجيل دخول آمن وموثّق عبر Google والبريد الإلكتروني</span>
                </li>
                <li>
                  <span className="login-benefit-icon"><Check size={15} /></span>
                  <span>مزامنة فورية لبرجك المفضّل والمحفوظات ودفتر الأحلام</span>
                </li>
              </ul>

              <Link href="/" className="login-back-home-link">
                العودة لتصفح الصفحة الرئيسية
              </Link>
            </div>
          </div>

          {/* Left Interactive Auth Card Column (RTL End) */}
          <div className="login-form-panel">
            <AuthCard standalone />
          </div>
        </div>
      </div>
    </section>
  );
}
