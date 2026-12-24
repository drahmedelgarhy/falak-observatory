"use client";

import React from "react";

export type ZodiacIconVariant = "badge" | "cosmic" | "bare";

interface ZodiacIconProps {
  slug: string;
  size?: number;
  variant?: ZodiacIconVariant;
  className?: string;
}

type ElementTone = "fire" | "earth" | "air" | "water";

const SIGN_ELEMENT_TONE: Record<string, ElementTone> = {
  aries: "fire",
  leo: "fire",
  sagittarius: "fire",
  taurus: "earth",
  virgo: "earth",
  capricorn: "earth",
  gemini: "air",
  libra: "air",
  aquarius: "air",
  cancer: "water",
  scorpio: "water",
  pisces: "water",
};

function renderGlyphPaths(slug: string) {
  switch (slug) {
    case "aries":
      return (
        <>
          <path d="M12 20V10.5C12 7 9.5 4.5 6.8 4.5C4.8 4.5 3.5 6 3.8 7.9" />
          <path d="M12 10.5C12 7 14.5 4.5 17.2 4.5C19.2 4.5 20.5 6 20.2 7.9" />
        </>
      );
    case "taurus":
      return (
        <>
          <circle cx="12" cy="14.5" r="5" />
          <path d="M5.5 5C6.2 8.2 8.8 9.5 12 9.5C15.2 9.5 17.8 8.2 18.5 5" />
        </>
      );
    case "gemini":
      return (
        <>
          <path d="M5.5 5.2C9.5 7 14.5 7 18.5 5.2" />
          <path d="M5.5 18.8C9.5 17 14.5 17 18.5 18.8" />
          <path d="M9 6.6V17.4" />
          <path d="M15 6.6V17.4" />
        </>
      );
    case "cancer":
      return (
        <>
          <circle cx="7.5" cy="9" r="2.7" />
          <path d="M7.5 6.3C12 4.8 16.8 6.4 19 9.8" />
          <circle cx="16.5" cy="15" r="2.7" />
          <path d="M16.5 17.7C12 19.2 7.2 17.6 5 14.2" />
        </>
      );
    case "leo":
      return (
        <>
          <circle cx="7.5" cy="14.5" r="2.8" />
          <path d="M9.6 12.6C10.5 9.2 12.2 6.2 15.2 6.2C17.8 6.2 19 8.2 18.3 10.8C17.6 13.4 15.6 15.3 15.6 17.2C15.6 18.4 16.6 19.2 18 19.2C19 19.2 19.7 18.6 20 17.8" />
        </>
      );
    case "virgo":
      return (
        <>
          <path d="M4.5 6.5V16.5" />
          <path d="M4.5 9.5C4.5 7.6 6 6.5 7.5 6.5C9 6.5 10 7.7 10 9.6V16.5" />
          <path d="M10 9.5C10 7.6 11.4 6.5 12.9 6.5C14.4 6.5 15.4 7.7 15.4 9.6V15.5C15.4 17.8 17 19.2 19.2 19.5" />
          <path d="M15.4 10C16.8 8.4 19 8.5 19.2 10.6C19.4 13.1 16.5 16.4 13 18.8" />
        </>
      );
    case "libra":
      return (
        <>
          <path d="M4.5 18H19.5" />
          <path d="M4.5 14H8.2C7.8 13.2 7.5 12.3 7.5 11.3C7.5 8.8 9.5 6.8 12 6.8C14.5 6.8 16.5 8.8 16.5 11.3C16.5 12.3 16.2 13.2 15.8 14H19.5" />
        </>
      );
    case "scorpio":
      return (
        <>
          <path d="M4.5 6.5V15.5" />
          <path d="M4.5 9.4C4.5 7.5 5.9 6.5 7.3 6.5C8.8 6.5 9.8 7.7 9.8 9.5V15.5" />
          <path d="M9.8 9.4C9.8 7.5 11.2 6.5 12.6 6.5C14.1 6.5 15.1 7.7 15.1 9.5V15.6C15.1 17.5 16.5 18.5 18 17.5L19.8 15.7" />
          <path d="M17.2 15.5H20V18.3" />
        </>
      );
    case "sagittarius":
      return (
        <>
          <path d="M5.5 18.5L18.5 5.5" />
          <path d="M11.5 5.5H18.5V12.5" />
          <path d="M7.5 11.5L12.5 16.5" />
        </>
      );
    case "capricorn":
      return (
        <>
          <path d="M4.5 7L8.2 16.5L12 7.5C13.6 7.5 14.8 9 14.8 11.2V14.8C14.8 17.5 16.7 19.2 18.6 18.2C20.2 17.3 20.1 14.7 18.2 14.2C16.3 13.7 14.7 15.3 13.5 17.6" />
        </>
      );
    case "aquarius":
      return (
        <>
          <path d="M4 10L7.2 7.2L10.4 10L13.6 7.2L16.8 10L20 7.2" />
          <path d="M4 16.2L7.2 13.4L10.4 16.2L13.6 13.4L16.8 16.2L20 13.4" />
        </>
      );
    case "pisces":
      return (
        <>
          <path d="M6.5 5C9.6 8.3 9.6 15.7 6.5 19" />
          <path d="M17.5 5C14.4 8.3 14.4 15.7 17.5 19" />
          <path d="M4.8 12H19.2" />
        </>
      );
    default:
      return <circle cx="12" cy="12" r="6" />;
  }
}

export function ZodiacIcon({
  slug,
  size = 22,
  variant = "badge",
  className = "",
}: ZodiacIconProps) {
  const tone: ElementTone = SIGN_ELEMENT_TONE[slug] || "air";

  const svg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderGlyphPaths(slug)}
    </svg>
  );

  if (variant === "bare") {
    return (
      <span className={`zodiac-vec-bare is-${tone} ${className}`.trim()}>
        {svg}
      </span>
    );
  }

  return (
    <span
      className={`zodiac-vec-badge is-${variant} is-${tone} ${className}`.trim()}
      aria-hidden="true"
    >
      {svg}
    </span>
  );
}
