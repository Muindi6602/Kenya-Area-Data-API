"use client";

import React from "react";

interface KenyaFlagProps {
  className?: string;
}

export function KenyaFlag({ className = "w-6 h-4" }: KenyaFlagProps) {
  return (
    <svg
      viewBox="0 0 900 600"
      className={`inline-block rounded-[2px] shadow-xs ring-1 ring-black/10 dark:ring-white/15 shrink-0 ${className}`}
      aria-label="Official Flag of Kenya"
      role="img"
    >
      {/* Base Black */}
      <rect width="900" height="600" fill="#000000" />
      {/* White Fimbriations */}
      <rect y="180" width="900" height="240" fill="#FFFFFF" />
      {/* Red Stripe */}
      <rect y="210" width="900" height="180" fill="#BB0000" />
      {/* Green Stripe */}
      <rect y="420" width="900" height="180" fill="#006600" />

      {/* Crossed Spears */}
      <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round">
        <line x1="335" y1="485" x2="565" y2="115" />
        <line x1="565" y1="485" x2="335" y2="115" />
      </g>
      {/* Spear Tips */}
      <polygon points="565,115 544,132 558,141" fill="#FFFFFF" />
      <polygon points="335,115 356,132 342,141" fill="#FFFFFF" />

      {/* Maasai Shield Outer (Red) */}
      <path
        d="M450,140 C515,180 535,245 535,300 C535,355 515,420 450,460 C385,420 365,355 365,300 C365,245 385,180 450,140 Z"
        fill="#BB0000"
      />

      {/* Shield Black Side Curves */}
      <path
        d="M392,192 C372,228 365,265 365,300 C365,335 372,372 392,408 C406,372 410,335 410,300 C410,265 406,228 392,192 Z"
        fill="#000000"
      />
      <path
        d="M508,192 C528,228 535,265 535,300 C535,335 528,372 508,408 C494,372 490,335 490,300 C490,265 494,228 508,192 Z"
        fill="#000000"
      />

      {/* White Inner Shield Markings */}
      <path
        d="M412,175 C400,215 397,258 397,300 C397,342 400,385 412,425"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="8"
      />
      <path
        d="M488,175 C500,215 503,258 503,300 C503,342 500,385 488,425"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="8"
      />

      {/* Central White Spine & Oval */}
      <line x1="450" y1="150" x2="450" y2="450" stroke="#FFFFFF" strokeWidth="8" />
      <ellipse cx="450" cy="300" rx="14" ry="26" fill="#FFFFFF" />
      <ellipse cx="450" cy="300" rx="6" ry="14" fill="#BB0000" />
    </svg>
  );
}