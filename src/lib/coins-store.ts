"use client";

/**
 * Abrag Coins Wallet — Persistent local coin economy for unlocking interactive tools
 * via AdMob Rewarded Video (+15 coins) and Rewarded Interstitial (+10 coins),
 * completely bypassed with unlimited free access for $1.99/mo Abrag VIP subscribers.
 */

import { loadUserProfile } from "./user-store";
import { hasActiveStoreSubscription } from "./vision-quota";

const COINS_STORAGE_KEY = "abrag_coins_wallet_v1";

export const INITIAL_WELCOME_COINS = 5;
export const FEATURE_UNLOCK_COST = 10;
export const REWARDED_VIDEO_BONUS = 15;
export const REWARDED_INTERSTITIAL_BONUS = 10;

export function isUnlimitedVipUser(): boolean {
  try {
    return hasActiveStoreSubscription() || loadUserProfile().isVip;
  } catch {
    return false;
  }
}

export function getCoinBalance(): number {
  if (typeof window === "undefined") return INITIAL_WELCOME_COINS;
  try {
    const raw = localStorage.getItem(COINS_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(COINS_STORAGE_KEY, String(INITIAL_WELCOME_COINS));
      return INITIAL_WELCOME_COINS;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : INITIAL_WELCOME_COINS;
  } catch {
    return INITIAL_WELCOME_COINS;
  }
}

function persistCoins(next: number): number {
  const safe = Math.max(0, Math.floor(next));
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(COINS_STORAGE_KEY, String(safe));
      window.dispatchEvent(new CustomEvent("abrag:coins-updated", { detail: safe }));
    } catch {
      // ignore storage errors
    }
  }
  return safe;
}

export function addCoins(amount: number): number {
  const current = getCoinBalance();
  return persistCoins(current + Math.max(0, Math.floor(amount)));
}

export function spendCoins(amount: number): { ok: boolean; balance: number } {
  if (isUnlimitedVipUser()) {
    return { ok: true, balance: getCoinBalance() };
  }
  const current = getCoinBalance();
  if (current < amount) {
    return { ok: false, balance: current };
  }
  const next = persistCoins(current - amount);
  return { ok: true, balance: next };
}
