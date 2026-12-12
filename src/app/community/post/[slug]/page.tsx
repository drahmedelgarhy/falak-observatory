import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SEED_POSTS, getSeedPostBySlug } from "@/data/community-seed";
import { CommunityPostDetailClient } from "@/components/CommunityPostDetailClient";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export function generateStaticParams() {
  return SEED_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getSeedPostBySlug(slug);
  if (!post) return { title: "منشور غير موجود" };

  const image = post.imageUrl?.startsWith("http")
    ? post.imageUrl
    : post.imageUrl
    ? `${SITE_URL}${post.imageUrl}`
    : `${SITE_URL}/images/abrag-daily-cover.jpg`;

  return {
    title: `${post.titleAr} — مجتمع ${BRAND_NAME_AR}`,
    description: post.caption.slice(0, 158),
    alternates: {
      canonical: `${SITE_URL}/community/post/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.titleAr,
      description: post.caption.slice(0, 158),
      images: [{ url: image, alt: post.titleAr }],
      publishedTime: post.createdAt,
    },
  };
}

export default async function CommunityPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getSeedPostBySlug(slug);
  if (!post) notFound();

  const postUrl = `${SITE_URL}/community/post/${post.slug}`;
  const isReel = post.mediaType === "reel_youtube" || post.mediaType === "reel_video";

  const postingSchema = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: post.titleAr,
    text: post.caption,
    url: postUrl,
    datePublished: post.createdAt,
    inLanguage: "ar",
    author: {
      "@type": "Person",
      name: post.authorName,
      url: `${SITE_URL}/community/member/${post.authorUsername}`,
    },
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/LikeAction",
        userInteractionCount: post.likesCount,
      },
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/CommentAction",
        userInteractionCount: post.comments.length,
      },
    ],
    ...(post.imageUrl
      ? {
          image: post.imageUrl.startsWith("http") ? post.imageUrl : `${SITE_URL}${post.imageUrl}`,
        }
      : {}),
  };

  const videoSchema =
    isReel && post.youtubeId
      ? {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: post.titleAr,
          description: post.caption,
          thumbnailUrl: `https://img.youtube.com/vi/${post.youtubeId}/hqdefault.jpg`,
          uploadDate: post.createdAt,
          embedUrl: `https://www.youtube-nocookie.com/embed/${post.youtubeId}`,
          contentUrl: `https://www.youtube.com/watch?v=${post.youtubeId}`,
        }
      : null;

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={postingSchema} />
      {videoSchema && <JsonLd data={videoSchema} />}

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/community">مجتمع أبراج</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{post.titleAr}</strong>
      </nav>

      <CommunityPostDetailClient initialPost={post} />
    </div>
  );
}
