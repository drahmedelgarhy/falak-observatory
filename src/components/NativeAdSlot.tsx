"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NativeAdPluginEvents } from "@capacitor-community/admob";
import {
  getOrCreateRouteNativeAdFeed,
  isNativeAndroid,
} from "@/lib/admob-service";
import { loadUserProfile } from "@/lib/user-store";

interface NativeAdSlotProps {
  /** Stable slot identifier within the current page (e.g. "top-native", "bottom-native") */
  slotKey: string;
  /** Compact small card (120px) or medium media card (300px) */
  size?: "small" | "medium";
  className?: string;
}

/**
 * Policy-Compliant Real Android AdMob Native Ad Slot (`ca-app-pub-6585513721433011/5847408688`).
 * Uses @capacitor-community/admob's NativeAdFeed + Google Mobile Ads NativeAdView.
 * Renders cleanly ONLY inside native Android for non-VIP users (collapses gracefully if ad fails to fill).
 */
export function NativeAdSlot({
  slotKey,
  size = "small",
  className = "",
}: NativeAdSlotProps) {
  const pathname = usePathname() || "/";
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    if (loadUserProfile().isVip) return;
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/vip")
    ) {
      return;
    }

    setVisible(true);
    let cancelled = false;
    let attachedEl: HTMLElement | null = null;
    let loadedHandle: { remove: () => Promise<void> } | null = null;
    let failedHandle: { remove: () => Promise<void> } | null = null;
    let feedRef: Awaited<ReturnType<typeof getOrCreateRouteNativeAdFeed>> = null;

    const fullSlotKey = `${pathname}:${slotKey}`;

    const mount = async () => {
      const feed = await getOrCreateRouteNativeAdFeed(pathname);
      if (cancelled || !feed || !hostRef.current) return;
      feedRef = feed;

      loadedHandle = await feed.addListener(NativeAdPluginEvents.Loaded, (ev) => {
        if (!cancelled && ev.slotKey === fullSlotKey) {
          setLoaded(true);
        }
      });

      failedHandle = await feed.addListener(NativeAdPluginEvents.FailedToLoad, (ev) => {
        if (!cancelled && ev.slotKey === fullSlotKey) {
          setVisible(false);
        }
      });

      attachedEl = hostRef.current;
      feed.attach(fullSlotKey, attachedEl);
    };

    const timer = window.setTimeout(() => {
      void mount();
    }, 180);

    const onProfile = () => {
      if (loadUserProfile().isVip) {
        setVisible(false);
        if (feedRef && attachedEl) {
          feedRef.detach(attachedEl);
        }
      }
    };
    window.addEventListener("abrag:profile-updated", onProfile);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("abrag:profile-updated", onProfile);
      if (loadedHandle) void loadedHandle.remove().catch(() => undefined);
      if (failedHandle) void failedHandle.remove().catch(() => undefined);
      if (feedRef && attachedEl) {
        try {
          feedRef.detach(attachedEl);
        } catch {
          // ignore
        }
      }
    };
  }, [pathname, slotKey]);

  if (!visible) return null;

  return (
    <div
      className={`native-ad-slot-frame ${size === "medium" ? "is-medium" : "is-small"}${
        loaded ? " is-loaded" : ""
      } ${className}`.trim()}
      aria-label="إعلان"
    >
      <div
        ref={hostRef}
        className="native-ad-slot-target"
        data-admob-slot={slotKey}
        style={{
          width: "100%",
          minHeight: size === "medium" ? "300px" : "124px",
          height: size === "medium" ? "300px" : "124px",
        }}
      />
    </div>
  );
}
