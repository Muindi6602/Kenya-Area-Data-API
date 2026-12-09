"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Terminal,
  Play,
  BookOpen,
  MapPin,
  GraduationCap,
  Layers,
  Code2,
  ExternalLink,
  Activity,
  Sun,
  Moon,
} from "lucide-react";
import { KenyaFlag } from "./KenyaFlag";
import { SITE_URL } from "@/lib/config";

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: "#overview",
    icon: <Terminal className="w-4 h-4" />,
  },
  {
    id: "playground",
    label: "Live Playground",
    href: "#playground",
    icon: <Play className="w-4 h-4 text-emerald-400" />,
    badge: "LIVE",
  },
  {
    id: "getting-started",
    label: "Getting Started",
    href: "#getting-started",
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: "areas-endpoints",
    label: "Areas & Boundaries",
    href: "#areas-endpoints",
    icon: <MapPin className="w-4 h-4" />,
    badge: "GET",
  },
  {
    id: "institutions-endpoints",
    label: "Institutions API",
    href: "#institutions-endpoints",
    icon: <GraduationCap className="w-4 h-4" />,
    badge: "GET",
  },
  {
    id: "schema-reference",
    label: "Response Schemas",
    href: "#schema-reference",
    icon: <Layers className="w-4 h-4" />,
  },
  {
    id: "code-examples",
    label: "Code Examples",
    href: "#code-examples",
    icon: <Code2 className="w-4 h-4" />,
  },
];

export function SidebarNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("overview");
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("kenya_api_theme");
    const initialDark = saved ? saved === "dark" : true;
    setIsDark(initialDark);
    applyTheme(initialDark);
  }, []);

  const applyTheme = (dark: boolean) => {
    const root = document.documentElement;
    const body = document.body;

    if (dark) {
      root.classList.add("dark");
      root.classList.remove("light");
      body.classList.remove("bg-white", "text-slate-900", "bg-dev-grid-light");
      body.classList.add("bg-[#090d16]", "text-slate-200", "bg-dev-grid-dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      body.classList.remove("bg-[#090d16]", "text-slate-200", "bg-dev-grid-dark");
      body.classList.add("bg-white", "text-slate-900", "bg-dev-grid-light");
    }
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("kenya_api_theme", next ? "dark" : "light");
    applyTheme(next);
  };

  useEffect(() => {
    const handleScroll = () => {
      const offsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return {
          id: item.id,
          top: Math.abs(el.getBoundingClientRect().top - 120),
        };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0] && offsets[0].top < 600) {
        setActiveId(offsets[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div
      className={`flex flex-col h-full border-r select-none transition-colors ${
        isDark
          ? "bg-[#0b101b] border-slate-800/80 text-slate-200"
          : "bg-white border-slate-200 text-slate-800"
      }`}
    >
      {/* Brand Header */}
      <div
        className={`p-5 border-b ${
          isDark ? "border-slate-800/80" : "border-slate-200"
        }`}
      >
        <Link
          href="#overview"
          onClick={onNavigate}
          className="flex items-center gap-3 group"
        >
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 group-hover:border-emerald-400/60 transition-colors">
            <KenyaFlag className="w-5 h-3.5 rounded-xs" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`font-bold tracking-tight text-sm ${
                  isDark ? "text-slate-100" : "text-slate-900"
                }`}
              >
                Kenya Data API
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                v1.0
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 truncate max-w-41.25">
              kenyaareadata.vercel.app
            </p>
          </div>
        </Link>
      </div>

      {/* Live Status + Theme Toggle */}
      <div className="px-4 pt-4 space-y-2">
        <div
          className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${
            isDark
              ? "bg-slate-900/90 border-slate-800 text-slate-300"
              : "bg-slate-50 border-slate-200 text-slate-700"
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            No Rate Limit
          </span>
          <Activity className="w-3.5 h-3.5 text-emerald-500" />
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          className={`flex items-center justify-between w-full px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
            isDark
              ? "bg-slate-900/70 hover:bg-slate-800 border-slate-800 text-slate-200"
              : "bg-white hover:bg-slate-100 border-slate-200 text-slate-800"
          }`}
        >
          <span className="flex items-center gap-2">
            {isDark ? (
              <Moon className="w-3.5 h-3.5 text-sky-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>{isDark ? "Dark Theme" : "Light Theme"}</span>
          </span>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
              isDark
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-100 text-slate-700 border border-slate-200"
            }`}
          >
            {isDark ? "To Light" : "To Dark"}
          </span>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
          Documentation &amp; Tools
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={() => {
                setActiveId(item.id);
                onNavigate?.();
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-emerald-500/12 text-emerald-500 border border-emerald-500/30 shadow-xs"
                  : isDark
                  ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100 border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                    item.badge === "LIVE"
                      ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                      : "bg-sky-500/15 text-sky-500 border border-sky-500/25"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {/* Footer Quick Actions */}
      <div
        className={`p-4 border-t space-y-2 ${
          isDark ? "border-slate-800/80" : "border-slate-200"
        }`}
      >
        <a
          href={`${SITE_URL}/api`}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs font-mono border transition-colors ${
            isDark
              ? "text-slate-300 bg-slate-900 hover:bg-slate-800 border-slate-800"
              : "text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200"
          }`}
        >
          <span>/api Index</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>
        <div className="text-[11px] text-slate-400 px-1 flex items-center justify-between">
          <span>Public Key Required</span>
          <span className="text-emerald-500 font-mono">CORS *</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Top Header */}
      <header
        className={`lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 backdrop-blur-md border-b ${
          isDark
            ? "bg-[#0b101b]/95 border-slate-800 text-slate-100"
            : "bg-white/95 border-slate-200 text-slate-900"
        }`}
      >
        <Link href="#overview" className="flex items-center gap-2.5">
          <KenyaFlag className="w-5 h-3.5 rounded-xs" />
          <span className="font-bold text-sm tracking-tight">
            Kenya Data API
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
            v1
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`p-2 rounded-lg border transition-colors ${
              isDark
                ? "bg-slate-900 border-slate-800 text-slate-200"
                : "bg-slate-50 border-slate-200 text-slate-800"
            }`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`p-2 rounded-lg border transition-colors ${
              isDark
                ? "bg-slate-900 border-slate-800 text-slate-200"
                : "bg-slate-50 border-slate-200 text-slate-800"
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10 shadow-2xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}