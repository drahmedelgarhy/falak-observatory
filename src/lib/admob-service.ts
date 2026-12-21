"use client";

import { Capacitor } from "@capacitor/core";
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
  RewardAdPluginEvents,
} from "@capacitor-community/admob";
import { ADMOB_CONFIG } from "./abrag-config";
import { loadUserProfile } from "./user-store";

let admobInitialized = false;
let bannerVisible = false;
let lastInterstitialMs = 0;
let vipListenerAttached = false;

function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

async function showBottomBanner(): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip || bannerVisible) return;
  try {
    await AdMob.showBanner({
      adId: ADMOB_CONFIG.bannerId,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 68, // Sits cleanly above the floating bottom tab bar
      isTesting: false,
    });
    bannerVisible = true;
  } catch {
    bannerVisible = false;
  }
}

async function hideBottomBanner(): Promise<void> {
  if (!isNativeAndroid() || !bannerVisible) return;
  try {
    await AdMob.removeBanner();
  } catch {
    // Banner may already be removed
  } finally {
    bannerVisible = false;
  }
}

/**
 * Initializes Google AdMob for Android (com.abrag.app).
 * Strictly hides all ads for Abrag VIP subscribers and reacts immediately to profile updates.
 */
export async function initAbragAdMob(): Promise<void> {
  if (!isNativeAndroid()) return;

  if (!vipListenerAttached && typeof window !== "undefined") {
    vipListenerAttached = true;
    window.addEventListener("abrag:profile-updated", () => {
      if (loadUserProfile().isVip) {
        void hideBottomBanner();
      } else if (admobInitialized && !bannerVisible) {
        void showBottomBanner();
      }
    });
  }

  if (loadUserProfile().isVip) {
    await hideBottomBanner();
    return;
  }

  try {
    if (!admobInitialized) {
      await AdMob.initialize({
        testingDevices: [],
        initializeForTesting: false,
        maxAdContentRating: MaxAdContentRating.General,
      });
      admobInitialized = true;
    }
    await showBottomBanner();
  } catch {
    // Fail silently if Play Services / network unavailable
  }
}

/**
 * Displays a real AdMob Rewarded Ad on Android.
 * Returns true if the user earned the reward, false if dismissed early or failed to load.
 */
export async function showNativeRewardedAd(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  if (loadUserProfile().isVip) return true;

  try {
    if (!admobInitialized) {
      await initAbragAdMob();
    }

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
        // Store cleanup on timeout
        setTimeout(() => {
          void h.remove().catch(() => undefined);
        }, 60_000);
      });
      void AdMob.addListener(RewardAdPluginEvents.FailedToShow, done).then((h) => {
        setTimeout(() => {
          void h.remove().catch(() => undefined);
        }, 60_000);
      });
      setTimeout(done, 45_000);
    });

    await AdMob.prepareRewardVideoAd({
      adId: ADMOB_CONFIG.rewardedId,
      isTesting: false,
    });
    await AdMob.showRewardVideoAd();
    await dismissedPromise;
    await rewardHandle.remove().catch(() => undefined);
    return rewarded;
  } catch {
    return false;
  }
}

/**
 * Shows an Interstitial Ad on natural navigation transitions with a strict 3-minute cooldown.
 */
export async function maybeShowInterstitialAd(): Promise<void> {
  if (!isNativeAndroid() || loadUserProfile().isVip) return;
  const now = Date.now();
  if (now - lastInterstitialMs < ADMOB_CONFIG.interstitialCooldownMs) return;

  try {
    if (!admobInitialized) {
      await initAbragAdMob();
    }
    await AdMob.prepareInterstitial({
      adId: ADMOB_CONFIG.interstitialId,
      isTesting: false,
    });
    await AdMob.showInterstitial();
    lastInterstitialMs = Date.now();
  } catch {
    // Do not interrupt user navigation if ad fails to fill
  }
}
