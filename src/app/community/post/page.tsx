"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CommunityPost } from "@/data/community-seed";
import { loadPosts, syncFromFirestore } from "@/lib/community-store";
import { CommunityPostDetailClient } from "@/components/CommunityPostDetailClient";

export default function DynamicCommunityPostPage() {
  const [post, setPost] = useState<CommunityPost | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const slug = new URLSearchParams(window.location.search).get("slug") || "";
    const resolve = () => {
      const all = loadPosts();
      return all.find((p) => p.slug === slug) || null;
    };
    const localFound = resolve();
    if (localFound) {
      setPost(localFound);
      setReady(true);
    } else {
      void syncFromFirestore().then(() => {
        if (!active) return;
        setPost(resolve());
        setReady(true);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="container" style={{ paddingBlock: "4rem", textAlign: "center", color: "var(--ink-muted)" }}>
        جارٍ تحميل المنشور...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container" style={{ paddingBlock: "4rem", textAlign: "center" }}>
        <p style={{ color: "var(--ink-secondary)" }}>لم يتم العثور على هذا المنشور.</p>
        <Link href="/community" className="btn-primary btn-sm" style={{ marginTop: "1rem" }}>
          العودة إلى المجتمع
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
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
