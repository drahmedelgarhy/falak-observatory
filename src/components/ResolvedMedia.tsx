"use client";

import React, { useEffect, useState } from "react";
import { assetPath } from "@/lib/asset-path";
import { getMediaBlobUrl } from "@/lib/media-db";

export function useResolvedMediaUrl(src?: string | null): string | null {
  const [resolved, setResolved] = useState<string | null>(() => {
    if (!src) return null;
    if (src.startsWith("idb://")) return null;
    if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:") || src.startsWith("blob:")) {
      return src;
    }
    return assetPath(src);
  });

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!src) {
      setResolved(null);
      return;
    }
    if (!src.startsWith("idb://")) {
      setResolved(
        src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:") || src.startsWith("blob:")
          ? src
          : assetPath(src)
      );
      return;
    }

    getMediaBlobUrl(src).then((url) => {
      if (!active) {
        if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setResolved(url);
    });

    return () => {
      active = false;
      if (objectUrl && objectUrl.startsWith("blob:")) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  return resolved;
}

export function ResolvedImage({
  src,
  alt,
  className,
  style,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const url = useResolvedMediaUrl(src);
  if (!url) return null;
  return <img src={url} alt={alt} className={className} style={style} loading="lazy" />;
}

export function ResolvedVideo({
  src,
  className,
  style,
  poster,
  autoPlay,
  muted,
  loop,
  controls = true,
}: {
  src?: string | null;
  className?: string;
  style?: React.CSSProperties;
  poster?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
}) {
  const url = useResolvedMediaUrl(src);
  if (!url) {
    return (
      <div
        className={className}
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#07080b",
          color: "var(--ink-muted)",
          fontSize: "0.82rem",
        }}
      >
        جارٍ تجهيز الفيديو...
      </div>
    );
  }
  return (
    <video
      src={url}
      poster={poster}
      className={className}
      style={style}
      controls={controls}
      playsInline
      autoPlay={autoPlay}
      muted={muted}
      loop={loop}
    />
  );
}
