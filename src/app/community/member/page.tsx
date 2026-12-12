"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { InstagramProfileView } from "@/components/InstagramProfileView";

export default function DynamicMemberProfilePage() {
  const [username, setUsername] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search).get("u") || undefined;
    setUsername(u);
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="container" style={{ paddingBlock: "4rem", textAlign: "center", color: "var(--ink-muted)" }}>
        جارٍ تحميل البروفايل...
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
        <strong style={{ color: "var(--gold)" }}>{username ? `@${username}` : "الملف الشخصي"}</strong>
      </nav>
      <InstagramProfileView targetUsername={username} />
    </div>
  );
}
