"use client";

import * as React from "react";

export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <g>
        {/* Lens aperture rings */}
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="6.5" opacity={0.6} />
        <circle cx="12" cy="12" r="4" opacity={0.4} />

        {/* Three aperture blades forming a "V" for veil */}
        <path d="M3 12 a9 9 0 0 1 9 0" />
        <path d="M21 12 a9 9 0 0 1 -9 0" />
        <path d="M12 3 a9 9 0 0 1 0 18" />

        {/* Picture-in-lens dot (the "picture in it" spark) */}
        <circle cx="12" cy="12" r="1.2" fill="currentColor" />
      </g>
    </svg>
  );
}

export function LogoText({ size = 16 }: { size?: number } = {}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-current"
    >
      <path d="M2 12h20" />
      <path d="M12 2v20" />
      <circle cx="12" cy="12" r="3" />
      <line x1="12" y1="9" x2="12" y2="15" />
      <line x1="9" y1="12" x2="15" y2="12" />
    </svg>
  );
}
