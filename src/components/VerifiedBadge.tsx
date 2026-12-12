import React from "react";

/**
 * Authentic Facebook / Instagram style scalloped blue verified badge.
 */
export function VerifiedBadge({
  size = 18,
  title = "حساب موثّق",
}: {
  size?: number;
  title?: string;
}) {
  return (
    <span
      title={title}
      aria-label={title}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        flexShrink: 0,
        verticalAlign: "middle",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Scalloped 8-lobe seal identical to Instagram / Facebook verified badge */}
        <path
          d="M12 1.75L14.62 3.55L17.78 3.22L18.92 6.18L21.68 7.75L21.12 10.88L22.75 13.6L20.52 15.88L20.38 19.05L17.28 19.72L15.25 22.2L12.25 21.15L9.25 22.2L7.22 19.72L4.12 19.05L3.98 15.88L1.75 13.6L3.38 10.88L2.82 7.75L5.58 6.18L6.72 3.22L9.88 3.55L12 1.75Z"
          fill="#0095F6"
        />
        <path
          d="M8.5 12.25L10.85 14.6L15.75 9.5"
          stroke="#FFFFFF"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
