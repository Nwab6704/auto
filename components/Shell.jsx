"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppProvider";
import ThemeButton from "./ThemeButton";

const NAV = [
  ["/dashboard", "📊", "Overview"],
  ["/dashboard/reactions", "👍", "Reactions"],
  ["/dashboard/comments", "💬", "Comments"],
  ["/dashboard/settings", "⚙️", "Settings"],
];

export default function Shell({ children }) {
  const path = usePathname();
  const { status, settings } = useApp();
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="font-bold">⚡ PagePilot</Link>
          <ThemeButton />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col">
          {[...NAV, ["/admin", "🛡️", "Admin"]].map(([href, icon, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${path === href ? "bg-indigo-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
              {icon} {label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto hidden p-4 text-xs muted md:block">Developed by <b>Ft Nawab</b></p>
      </aside>
      <main className={`min-w-0 flex-1 p-4 md:p-8 ${settings.compact ? "compact" : ""}`}>
        <div className="mx-auto max-w-5xl space-y-6">
          <p className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${status.running ? "animate-pulse bg-emerald-500" : "bg-slate-400"}`} />
            <b>{status.running ? "Running" : "Stopped"}</b>
            {status.message !== "Stopped" && <span className="muted">· {status.message}</span>}
          </p>
          {children}
          <footer className="pt-4 text-center text-xs muted">
            Developed by <b>Ft Nawab</b> · <Link href="/privacy" className="underline">Privacy</Link> · Not affiliated with Meta
          </footer>
        </div>
      </main>
    </div>
  );
}
