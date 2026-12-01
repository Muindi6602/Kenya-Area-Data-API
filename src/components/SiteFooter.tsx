import React from "react";
import { KenyaFlag } from "./KenyaFlag";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <KenyaFlag className="w-4 h-3" />
          <span>Kenya Data API — Open Civic & Geolocation Infrastructure</span>
        </div>
        <div>
          Built by{" "}
          <a
            href="https://muindi.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[var(--text-primary)] underline underline-offset-4 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            Joseph Muindi
          </a>{" "}
          • <span>Free for developers & researchers</span>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;