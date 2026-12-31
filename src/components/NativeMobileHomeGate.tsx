"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { isNativeApp } from "@/lib/native-bridge";

const DynamicNativeMobileHomeLoader = dynamic(
  () => import("./NativeMobileHomeLoader").then((m) => m.NativeMobileHomeLoader),
  { ssr: false }
);

/**
 * NativeMobileHomeGate:
 * - Public web browsers & Googlebot Smartphone: renders null (zero hidden MobileAppHome DOM,
 *   zero RSC Flight payload bloat, zero extra JS downloaded).
 * - Capacitor Android native WebView (or local ?native_preview=1 QA): mounts MobileAppHome
 *   immediately from the bundled offline chunk while layout.tsx's synchronous <head> script
 *   keeps .desktop-home-only hidden before first paint.
 */
export function NativeMobileHomeGate() {
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const htmlFlag = document.documentElement.getAttribute("data-native-app") === "true";
    const nativeDetected = htmlFlag || isNativeApp();
    if (nativeDetected) {
      document.documentElement.setAttribute("data-native-app", "true");
      setIsNative(true);
    }
  }, []);

  if (!isNative) return null;
  return <DynamicNativeMobileHomeLoader />;
}
