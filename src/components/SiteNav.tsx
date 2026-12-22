"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/#overview", "Overview"],
  ["/#how", "How it works"],
  ["/#recommend", "Recommender"],
  ["/#principle", "Principle"],
  ["/toolkit", "Console"],
];

export function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="7.5" strokeDasharray="2.5 2.2" />
      <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" />
    </svg>
  );
}

export default function SiteNav() {
  const path = usePathname();
  const inToolkit = path.startsWith("/toolkit");
  return (
    <header className="sticky top-0 z-40 h-[52px] border-b border-line bg-[rgba(3,4,4,0.86)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-[max(16px,4vw)] xl:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="deva text-[15px] font-semibold text-accent">लखनऊ</span>
          <span className="hidden text-sm font-semibold tracking-tight text-ink sm:inline">SiteSense</span>
        </Link>
        <nav className="hidden items-center gap-1 text-[13px] md:flex">
          {LINKS.map(([href, label]) => {
            const active = (href === "/toolkit" && inToolkit) || (href === "/#overview" && path === "/");
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-full px-3 py-1.5 transition ${active ? "bg-white/10 text-ink" : "text-ink2 hover:text-ink"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/#recommend" className="rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-semibold text-bg transition hover:bg-white">
          Find a location
        </Link>
      </div>
    </header>
  );
}
