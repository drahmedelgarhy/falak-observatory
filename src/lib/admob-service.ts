"use client";

import { Capacitor } from "@capacitor/core";
import { App as CapacitorApp } from "@capacitor/app";
import {
  AdMob,
  AppOpenAdPluginEvents,
  InterstitialAdPluginEvents,
  MaxAdContentRating,
  NativeAdFeed,
  NativeAdTemplate,
  RewardAdPluginEvents,
  RewardInterstitialAdPluginEvents,
  type NativeAdStyle,
} from "@capacitor-community/admob";
import { ADMOB_CONFIG } from "./abrag-config";
import { loadUserProfile } from "./user-store";

let admobInitialized = false;
let initPromise: Promise<void> | null = null;
let listenersAttached = false;

let lastAppOpenShownMs = 0;
let appOpenShownOnLaunch = false;
let appOpenLoading = false;

let lastInterstitialMs = 0;
let interstitialReady = false;
let interstitialPreparing = false;
let rewardedInterstitialReady = false;
let rewardedInterstitialPreparing = false;
let rewardedVideoReady = false;
let rewardedVideoPreparing = false;
let routeTransitionCount = 0;

let activeNativeFeed: NativeAdFeed | null = null;
let activeFeedRoute = "";
let nativeFeedCreatePromise: Promise<NativeAdFeed | null> | null = null;

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
  } catch {
    return false;
  }
}

function getNativeAdThemeStyle(): NativeAdStyle {
  const theme =
    typeof document !== "undefined"
      ? document.documentElement.getAttribute("data-theme") || "dark"
      : "dark";

  if (theme === "light") {
    return {
      backgroundColor: "#FFFFFF",
      borderColor: "#DCE6F7",
      borderWidth: 1,
      cornerRadius: 20,
      headlineColor: "#0A1D42",
      headlineFontSize: 15,
      bodyColor: "#485E82",
      bodyFontSize: 13,
      callToActionBackgroundColor: "#1456D2",
      callToActionTextColor: "#FFFFFF",
      callToActionFontSize: 13,
    };
  }

  if (theme === "obsidian") {
    return {
      backgroundColor: "#12151C",
      borderColor: "#D4AF6A4A",
      borderWidth: 1,
      cornerRadius: 18,
      headlineColor: "#F6F1E6",
      headlineFontSize: 15,
      bodyColor: "#BEB6A6",
      bodyFontSize: 13,
      callToActionBackgroundColor: "#D4AF6A",
      callToActionTextColor: "#090A0D",
      callToActionFontSize: 13,
    };
  }

  return {
    backgroundColor: "#0E2244",
    borderColor: "#D4AF6A4D",
    borderWidth: 1,
    cornerRadius: 18,
    headlineColor: "#F3F6FB",
    headlineFontSize: 15,
    bodyColor: "#B7C9E2",
    bodyFontSize: 13,
    callToActionBackgroundColor: "#D4AF6A",
    callToActionTextColor: "#061224",
    callToActionFontSize: 13,
  };
}

/** Preloads an App Open ad and optionally shows it as soon as loaded. */
async function loadAndMaybeShowAppOpen(showImmediately: boolean): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip || appOpenLoading) return;
  appOpenLoading = true;
  try {
    const loadedCheck = await AdMob.isAppOpenLoaded({ adId: ADMOB_CONFIG.appOpenId }).catch(() => ({
      value: false,
    }));

    if (!loadedCheck.value) {
      await AdMob.loadAppOpen({ adId: ADMOB_CONFIG.appOpenId });
    }

    if (showImmediately && !loadUserProfile().isVip) {
      const now = Date.now();
      if (!appOpenShownOnLaunch || now - lastAppOpenShownMs >= ADMOB_CONFIG.appOpenCooldownMs) {
        await AdMob.showAppOpen({ adId: ADMOB_CONFIG.appOpenId });
        appOpenShownOnLaunch = true;
        lastAppOpenShownMs = Date.now();
      }
    }
  } catch {
    // Non-fatal if network unavailable or no fill
  } finally {
    appOpenLoading = false;
  }
}

/** Preloads the next Interstitial ad silently so transitions stay instantaneous. */
async function preloadInterstitial(): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip || interstitialReady || interstitialPreparing) {
    return;
  }
  interstitialPreparing = true;
  try {
    await AdMob.prepareInterstitial({
      adId: ADMOB_CONFIG.interstitialId,
      isTesting: false,
    });
    interstitialReady = true;
  } catch {
    interstitialReady = false;
  } finally {
    interstitialPreparing = false;
  }
}

/** Preloads Rewarded Interstitial so Compatibility, Coffee, Face, Palm, Tests & Birth Chart unlock fast. */
async function preloadRewardedInterstitial(): Promise<void> {
  if (
    !isNativeAndroid() ||
    loadUserProfile().isVip ||
    rewardedInterstitialReady ||
    rewardedInterstitialPreparing
  ) {
    return;
  }
  rewardedInterstitialPreparing = true;
  try {
    await AdMob.prepareRewardInterstitialAd({
      adId: ADMOB_CONFIG.rewardedInterstitialId,
      isTesting: false,
    });
    rewardedInterstitialReady = true;
  } catch {
    rewardedInterstitialReady = false;
  } finally {
    rewardedInterstitialPreparing = false;
  }
}

/** Preloads Rewarded Video in background so users can earn +15 coins instantaneously. */
async function preloadRewardedVideo(): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip || rewardedVideoReady || rewardedVideoPreparing) {
    return;
  }
  rewardedVideoPreparing = true;
  try {
    await AdMob.prepareRewardVideoAd({
      adId: ADMOB_CONFIG.rewardedId,
      isTesting: false,
    });
    rewardedVideoReady = true;
  } catch {
    rewardedVideoReady = false;
  } finally {
    rewardedVideoPreparing = false;
  }
}

/**
 * Initializes Google AdMob for Android (com.abrag.app):
 * - Loads & shows App Open Ad on cold launch and foreground resume
 * - Preloads Interstitial Ad for natural route transitions
 * - Manages NativeAdFeed lifecycle cleanly
 * - Strictly hides all ads for Abrag VIP subscribers
 */
export async function initAbragAdMob(): Promise<void> {
  if (!isNativeAndroid()) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!listenersAttached && typeof window !== "undefined") {
      listenersAttached = true;

      window.addEventListener("abrag:profile-updated", () => {
        if (loadUserProfile().isVip) {
          void destroyActiveNativeAdFeed();
        }
      });

      // Reload App Open automatically after closing
      void AdMob.addListener(AppOpenAdPluginEvents.Closed, () => {
        lastAppOpenShownMs = Date.now();
        setTimeout(() => {
          void loadAndMaybeShowAppOpen(false);
        }, 1500);
      }).catch(() => undefined);

      // Reload Interstitial automatically after dismissal
      void AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        interstitialReady = false;
        lastInterstitialMs = Date.now();
        setTimeout(() => {
          void preloadInterstitial();
        }, 1500);
      }).catch(() => undefined);

      // Reload Rewarded Interstitial automatically after dismissal
      void AdMob.addListener(RewardInterstitialAdPluginEvents.Dismissed, () => {
        rewardedInterstitialReady = false;
        setTimeout(() => {
          void preloadRewardedInterstitial();
        }, 1500);
      }).catch(() => undefined);

      // Reload Rewarded Video automatically after dismissal
      void AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
        rewardedVideoReady = false;
        setTimeout(() => {
          void preloadRewardedVideo();
        }, 1500);
      }).catch(() => undefined);

      // Show App Open when user returns to app from background
      void CapacitorApp.addListener("appStateChange", ({ isActive }) => {
        if (!isActive || loadUserProfile().isVip || !admobInitialized) return;
        const now = Date.now();
        if (now - lastAppOpenShownMs >= ADMOB_CONFIG.appOpenCooldownMs) {
          void loadAndMaybeShowAppOpen(true);
        }
      }).catch(() => undefined);
    }

    if (loadUserProfile().isVip) return;

    try {
      if (!admobInitialized) {
        await AdMob.initialize({
          testingDevices: [],
          initializeForTesting: false,
          maxAdContentRating: MaxAdContentRating.General,
        });
        admobInitialized = true;
      }

      // 1. Show App Open ad on first app launch
      void loadAndMaybeShowAppOpen(true);

      // 2. Preload Interstitial, Rewarded Interstitial & Rewarded Video in background
      void preloadInterstitial();
      void preloadRewardedInterstitial();
      void preloadRewardedVideo();
    } catch {
      // Fail silently if Play Services / network unavailable
    }
  })();

  return initPromise;
}

/**
 * Triggers a preloaded Interstitial Ad on natural route transitions
 * (every 2nd navigation, honoring cooldown so UX stays smooth).
 */
export async function onRouteTransitionForAds(pathname: string): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip) return;
  if (pathname.startsWith("/admin") || pathname.startsWith("/login") || pathname.startsWith("/vip")) {
    return;
  }

  routeTransitionCount += 1;
  if (!admobInitialized) {
    await initAbragAdMob();
  }

  // Show on 2nd transition and every 2 transitions after cooldown
  if (routeTransitionCount < 2) {
    void preloadInterstitial();
    return;
  }

  const now = Date.now();
  if (now - lastInterstitialMs < ADMOB_CONFIG.interstitialCooldownMs) {
    void preloadInterstitial();
    return;
  }

  try {
    if (!interstitialReady) {
      await preloadInterstitial();
    }
    if (interstitialReady) {
      interstitialReady = false;
      lastInterstitialMs = Date.now();
      routeTransitionCount = 0;
      await AdMob.showInterstitial();
    }
  } catch {
    interstitialReady = false;
  }
}

/** Returns (or creates) the active per-route NativeAdFeed for real Android Native Ads. */
export async function getOrCreateRouteNativeAdFeed(
  routeKey: string
): Promise<NativeAdFeed | null> {
  if (!isNativeAndroid() || loadUserProfile().isVip) return null;

  await initAbragAdMob();
  if (!admobInitialized) return null;

  if (activeNativeFeed && activeFeedRoute === routeKey) {
    return activeNativeFeed;
  }

  if (nativeFeedCreatePromise && activeFeedRoute === routeKey) {
    return nativeFeedCreatePromise;
  }

  await destroyActiveNativeAdFeed();
  activeFeedRoute = routeKey;

  nativeFeedCreatePromise = (async () => {
    try {
      const feed = await NativeAdFeed.create({
        feedId: `abrag-feed-${Date.now().toString(36)}`,
        adId: ADMOB_CONFIG.nativeId,
        template: NativeAdTemplate.Small,
        isTesting: false,
        style: getNativeAdThemeStyle(),
        visibleArea: () => {
          const style = typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;
          const safeTop = Number.parseInt(style?.getPropertyValue("--safe-area-inset-top") || "0", 10) || 0;
          const safeBot = Number.parseInt(style?.getPropertyValue("--safe-area-inset-bottom") || "0", 10) || 0;
          const topMargin = 58 + safeTop;
          const bottomMargin = 68 + safeBot;
          return {
            x: 0,
            y: topMargin,
            width: window.innerWidth,
            height: Math.max(220, window.innerHeight - topMargin - bottomMargin),
          };
        },
      });
      activeNativeFeed = feed;
      return feed;
    } catch {
      activeNativeFeed = null;
      return null;
    } finally {
      nativeFeedCreatePromise = null;
    }
  })();

  return nativeFeedCreatePromise;
}

export async function destroyActiveNativeAdFeed(): Promise<void> {
  const prev = activeNativeFeed;
  activeNativeFeed = null;
  activeFeedRoute = "";
  if (prev) {
    try {
      await prev.destroy();
    } catch {
      // ignore cleanup errors
    }
  }
}

/** Displays a real AdMob Rewarded Video Ad on Android (`+15` coins when completed). */
export async function showNativeRewardedAd(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  if (loadUserProfile().isVip) return true;

  try {
    if (!admobInitialized) {
      await initAbragAdMob();
    }
    if (!rewardedVideoReady) {
      await preloadRewardedVideo();
    }
    if (!rewardedVideoReady) {
      return false;
    }

    rewardedVideoReady = false;
    let rewarded = false;
    const rewardHandle = await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
      rewarded = true;
    });

    const dismissedPromise = new Promise<void>((resolve) => {
      let resolved = false;
      const done = () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      };

      void AdMob.addListener(RewardAdPluginEvents.Dismissed, done).then((h) => {
        setTimeout(() => void h.remove().catch(() => undefined), 60_000);
      });
      void AdMob.addListener(RewardAdPluginEvents.FailedToShow, done).then((h) => {
        setTimeout(() => void h.remove().catch(() => undefined), 60_000);
      });
      setTimeout(done, 45_000);
    });

    const result = await AdMob.showRewardVideoAd();
    if (result && typeof result.amount === "number" && result.amount > 0) {
      rewarded = true;
    }
    await dismissedPromise;
    await rewardHandle.remove().catch(() => undefined);
    setTimeout(() => void preloadRewardedVideo(), 1500);
    return rewarded;
  } catch {
    rewardedVideoReady = false;
    setTimeout(() => void preloadRewardedVideo(), 2500);
    return false;
  }
}

/**
 * Displays a real AdMob Rewarded Interstitial Ad (`ca-app-pub-6585513721433011/3297266963`).
 * Strictly verifies `RewardInterstitialAdPluginEvents.Rewarded` before granting coins or feature unlock.
 */
export async function showNativeRewardedInterstitialAd(
  _featureKey?: "compatibility" | "coffee" | "face" | "palm"
): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  if (loadUserProfile().isVip) return true;

  try {
    if (!admobInitialized) {
      await initAbragAdMob();
    }
    if (!rewardedInterstitialReady) {
      await preloadRewardedInterstitial();
    }
    if (!rewardedInterstitialReady) {
      return false;
    }

    rewardedInterstitialReady = false;
    let rewarded = false;
    const rewardHandle = await AdMob.addListener(
      RewardInterstitialAdPluginEvents.Rewarded,
      () => {
        rewarded = true;
      }
    );

    const closedPromise = new Promise<void>((resolve) => {
      let doneCalled = false;
      const finish = () => {
        if (!doneCalled) {
          doneCalled = true;
          resolve();
        }
      };
      void AdMob.addListener(RewardInterstitialAdPluginEvents.Dismissed, finish).then((h) => {
        setTimeout(() => void h.remove().catch(() => undefined), 50_000);
      });
      void AdMob.addListener(RewardInterstitialAdPluginEvents.FailedToShow, finish).then((h) => {
        setTimeout(() => void h.remove().catch(() => undefined), 50_000);
      });
      setTimeout(finish, 40_000);
    });

    const item = await AdMob.showRewardInterstitialAd({ adId: ADMOB_CONFIG.rewardedInterstitialId });
    if (item && typeof item.amount === "number" && item.amount > 0) {
      rewarded = true;
    }
    await closedPromise;
    await rewardHandle.remove().catch(() => undefined);
    setTimeout(() => void preloadRewardedInterstitial(), 1500);
    return rewarded;
  } catch {
    rewardedInterstitialReady = false;
    setTimeout(() => void preloadRewardedInterstitial(), 2500);
    return false;
  }
}

/** Legacy export kept for backwards compatibility */
export async function maybeShowInterstitialAd(): Promise<void> {
  await onRouteTransitionForAds("/transition");
}
