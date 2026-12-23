import type { Metadata } from "next";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { DynamicMemberProfileClient } from "@/components/DynamicMemberProfileClient";

export const metadata: Metadata = {
  title: { absolute: `ملف عضو في المجتمع — ${BRAND_NAME_AR}` },
  description: `استعراض الملف الشخصي ومنشورات الأعضاء في مجتمع ${BRAND_NAME_AR} التفاعلي.`,
  alternates: {
    canonical: `${SITE_URL}/community/member/`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DynamicMemberProfilePage() {
  return (
    <>
      <h1 className="sr-only">ملف عضو في مجتمع {BRAND_NAME_AR}</h1>
      <DynamicMemberProfileClient />
    </>
  );
}
