import type { Metadata } from "next";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { DynamicCommunityPostClient } from "@/components/DynamicCommunityPostClient";

export const metadata: Metadata = {
  title: { absolute: `منشور في المجتمع — ${BRAND_NAME_AR}` },
  description: `عرض تفاصيل المنشور والتعليقات والتفاعل في مجتمع ${BRAND_NAME_AR}.`,
  alternates: {
    canonical: `${SITE_URL}/community/post/`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DynamicCommunityPostPage() {
  return (
    <>
      <h1 className="sr-only">منشور في مجتمع {BRAND_NAME_AR}</h1>
      <DynamicCommunityPostClient />
    </>
  );
}
