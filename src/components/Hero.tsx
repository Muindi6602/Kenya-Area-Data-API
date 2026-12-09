import { Terminal, Sparkles, Database, Map, GraduationCap, ShieldCheck } from "lucide-react";
import { SITE_URL } from "@/lib/config";
import { CopyButton } from "./CopyButton";

export function Hero() {
  return (
    <section id="overview" className="scroll-mt-20 pt-6 sm:pt-10 pb-4">
      <div className="rounded-2xl bg-linear-to-br from-[#0f172a] via-[#0b1120] to-[#090d16] border border-slate-800/90 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-mono text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            OPEN REST API • ZERO AUTHENTICATION • JSON
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
            Kenya Administrative &amp;{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-400 to-sky-400">
              Education Data API
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            Production-ready REST endpoints for Kenya&apos;s{" "}
            <strong className="text-white">47 counties</strong>,{" "}
            <strong className="text-white">290 constituencies</strong>,{" "}
            <strong className="text-white">1,450 wards</strong> with verified GPS
            coordinates, and <strong className="text-white">501+ accredited universities &amp; colleges</strong>.
          </p>

          {/* Base URL Quick Copy Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/90 border border-slate-800 max-w-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[11px] font-mono uppercase text-slate-500 shrink-0">
                Base URL
              </span>
              <code className="text-xs sm:text-sm font-mono text-emerald-300 truncate">
                {SITE_URL}/api
              </code>
            </div>
            <CopyButton text={`${SITE_URL}/api`} label="Copy Base URL" />
          </div>

          {/* Key Metric Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-mono">
                COUNTIES
              </div>
              <div className="text-xl font-bold text-white mt-1">47</div>
              <div className="text-[11px] text-slate-400">With codes &amp; GPS</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-sky-400 text-xs font-mono">
                <Database className="w-3.5 h-3.5" />
                SUB-AREAS
              </div>
              <div className="text-xl font-bold text-white mt-1">1,740</div>
              <div className="text-[11px] text-slate-400">290 Const. • 1,450 Wards</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-purple-400 text-xs font-mono">
                <GraduationCap className="w-3.5 h-3.5" />
                INSTITUTIONS
              </div>
              <div className="text-xl font-bold text-white mt-1">501+</div>
              <div className="text-[11px] text-slate-400">Universities &amp; Colleges</div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-mono">
                <ShieldCheck className="w-3.5 h-3.5" />
                RATE LIMIT
              </div>
              <div className="text-xl font-bold text-white mt-1">Open</div>
              <div className="text-[11px] text-slate-400">Free CORS JSON</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}