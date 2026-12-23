import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_MEMBERS, getSeedMemberByUsername } from "@/data/community-seed";
import { InstagramProfileView } from "@/components/InstagramProfileView";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export function generateStaticParams() {
  return SEED_MEMBERS.map((m) => ({ username: m.username }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const member = getSeedMemberByUsername(username);
  if (!member) return { title: "بروفايل غير موجود" };

  const memberDesc =
    member.bio?.trim() ||
    `الملف الشخصي للعضو ${member.displayName} (@${member.username}) في مجتمع ${BRAND_NAME_AR} — المنشورات والصور والريلز والتفاعل الثقافي.`;

  return {
    title: { absolute: `${member.displayName} (@${member.username}) — مجتمع ${BRAND_NAME_AR}` },
    description: memberDesc,
    alternates: {
      canonical: `${SITE_URL}/community/member/${member.username}/`,
    },
  };
}

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const member = getSeedMemberByUsername(username);
  if (!member) notFound();

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: member.displayName,
      alternateName: `@${member.username}`,
      description: member.bio,
      url: `${SITE_URL}/community/member/${member.username}/`,
    },
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={profileSchema} />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/community">مجتمع أبراج</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>@{member.username}</strong>
      </nav>

      <InstagramProfileView targetUsername={member.username} />
    </div>
  );
}
