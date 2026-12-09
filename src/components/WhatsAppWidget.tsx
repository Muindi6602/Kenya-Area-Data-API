"use client";

import { WHATSAPP_DEFAULT_MESSAGE, WHATSAPP_PHONE } from "@/lib/config";

export function WhatsAppWidget() {
  const href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    WHATSAPP_DEFAULT_MESSAGE
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat with the developer on WhatsApp"
      className="group fixed bottom-4 right-4 z-40 inline-flex items-center gap-0 hover:gap-2.5 h-11 px-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-lg shadow-black/50 ring-1 ring-white/15 transition-all duration-200"
    >
      {/* Official WhatsApp Glyph */}
      <svg
        viewBox="0 0 32 32"
        className="w-5 h-5 fill-current shrink-0"
        aria-hidden="true"
      >
        <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.8l6.566-1.722a12.74 12.74 0 0 0 6.338 1.682h.006c7.058 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.636-3.752-9.054A12.716 12.716 0 0 0 16.004 3.2zm0 23.394h-.004a10.59 10.59 0 0 1-5.398-1.478l-.388-.23-3.896 1.022 1.04-3.798-.252-.402a10.566 10.566 0 0 1-1.622-5.668c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.548 10.548 0 0 1 3.108 7.51c0 5.856-4.764 10.62-10.62 10.62zm5.826-7.954c-.32-.16-1.89-.932-2.182-1.038-.292-.106-.506-.16-.718.16-.214.32-.824 1.038-1.01 1.252-.186.212-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.896-1.778-2.216-.186-.32-.02-.492.14-.652.144-.144.32-.372.48-.558.16-.186.212-.32.32-.532.106-.214.052-.4-.028-.558-.08-.16-.718-1.732-.984-2.372-.26-.622-.524-.538-.718-.548l-.612-.01c-.214 0-.56.08-.852.4-.292.32-1.118 1.092-1.118 2.664s1.144 3.09 1.304 3.304c.16.212 2.252 3.438 5.456 4.822.762.328 1.356.524 1.82.672.766.244 1.462.21 2.012.128.614-.092 1.89-.772 2.156-1.518.266-.746.266-1.384.186-1.518-.08-.134-.292-.214-.612-.372z" />
      </svg>

      <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold tracking-tight group-hover:max-w-27.5 transition-all duration-200">
        WhatsApp Dev
      </span>
    </a>
  );
}