"use client";

import React from "react";
import { WHATSAPP_NUMBER } from "@/lib/config";

export function WhatsAppWidget() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello Joseph, regarding Kenya Data API..."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#25D366]/30 bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-md text-xs font-semibold text-[var(--text-primary)] hover:border-[#25D366] hover:shadow-lg active:scale-95 transition-all"
    >
      <svg
        viewBox="0 0 32 32"
        className="w-4 h-4 fill-[#25D366] shrink-0"
        aria-hidden="true"
      >
        <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.588 4.458 1.706 6.4L3.1 28.8l6.58-1.726a12.74 12.74 0 0 0 6.324 1.676h.006c7.058 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.636-3.75-9.054A12.716 12.716 0 0 0 16.004 3.2zm0 23.384h-.004a10.58 10.58 0 0 1-5.394-1.476l-.388-.23-3.904 1.024 1.042-3.806-.252-.402a10.562 10.562 0 0 1-1.622-5.644c0-5.854 4.764-10.618 10.622-10.618 2.836 0 5.502 1.106 7.506 3.112a10.548 10.548 0 0 1 3.108 7.51c0 5.856-4.764 10.62-10.614 10.62zm5.826-7.954c-.32-.16-1.89-.932-2.182-1.038-.292-.106-.506-.16-.718.16-.214.32-.824 1.038-1.01 1.252-.186.212-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.894-1.778-2.214-.186-.32-.02-.492.14-.652.144-.144.32-.372.48-.558.16-.186.212-.32.318-.532.106-.214.054-.4-.026-.56-.08-.16-.718-1.732-.984-2.372-.258-.622-.522-.538-.718-.548l-.612-.01c-.214 0-.56.08-.852.4-.292.32-1.118 1.092-1.118 2.664s1.144 3.09 1.304 3.304c.16.212 2.252 3.438 5.456 4.822.762.33 1.356.526 1.82.674.766.244 1.462.21 2.012.128.614-.092 1.89-.772 2.156-1.518.266-.746.266-1.384.186-1.518-.08-.132-.292-.212-.612-.372z" />
      </svg>
      <span>WhatsApp</span>
    </a>
  );
}

export default WhatsAppWidget;