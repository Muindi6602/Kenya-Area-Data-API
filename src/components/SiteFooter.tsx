import { SITE_NAME, SITE_URL } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 py-8 px-4 sm:px-8 text-xs text-slate-400">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-200">{SITE_NAME}</span>
          <span>•</span>
          <span>Built by Joseph Muindi</span>
        </div>

        <div className="flex items-center gap-5 font-mono">
          <a
            href={`${SITE_URL}/api`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-emerald-400 transition-colors"
          >
            /api
          </a>
          <a
            href="https://muindi.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-emerald-400 transition-colors"
          >
            Portfolio
          </a>
          <a
            href="https://github.com/Muindi6602"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-emerald-400 transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}