"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/toolkit", "Dashboard"],
  ["/toolkit/contracts", "Contract summary"],
  ["/toolkit/emails", "Email summary"],
  ["/toolkit/deck", "PPT maker"],
];

export default function ToolkitNav() {
  const path = usePathname();
  const [status, setStatus] = useState<{ ai: boolean; model: string | null } | null>(null);
  useEffect(() => {
    if (path === "/toolkit/login") return;
    fetch("/api/toolkit/status").then((r) => (r.ok ? r.json() : null)).then(setStatus).catch(() => {});
  }, [path]);
  if (path === "/toolkit/login") return null;

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/";
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <nav className="flex flex-wrap gap-1 rounded-xl bg-bg2 p-1 ring-1 ring-line">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${path === href ? "bg-ink text-bg" : "text-ink2 hover:bg-bg2/5"}`}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3 text-xs">
        {status && (
          <span className={`rounded-full px-2.5 py-1 font-medium ${status.ai ? "bg-ok/10 text-ok font-mono" : "bg-warn/10 text-warn"}`}>
            {status.ai ? `AI on · ${status.model}` : "AI off · offline summaries"}
          </span>
        )}
        <button onClick={logout} className="text-ink3 hover:text-ink">Log out</button>
      </div>
    </div>
  );
}
