"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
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
      aria-label="Contact via WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-sm text-xs font-medium text-[var(--text-primary)] hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 active:scale-95 transition-all"
    >
      <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>Feedback</span>
    </a>
  );
}

export default WhatsAppWidget;