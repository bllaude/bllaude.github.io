"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/project", label: "Projects" },
  { href: "/blog", label: "Posts" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-surface">
      <nav className="mx-auto flex h-[63px] max-w-site items-center justify-between gap-2 px-4 sm:gap-4 md:px-0">
        <Link href="/" className="flex shrink-0 items-center gap-[11px]">
          <span className="flex h-9 w-9 items-center justify-center bg-ink font-mono text-[15px] font-extrabold text-surface">
            Bl
          </span>
          <span className="hidden text-[17px] font-bold tracking-tight text-ink sm:inline">
            bllaude.github.io
          </span>
        </Link>

        <div className="flex min-w-0 items-center gap-0 overflow-x-auto sm:gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive(item.href) ? "nav-link-active" : ""} ${item.href === "/" ? "hidden sm:inline-block" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="shrink-0 border-2 border-ink bg-surface px-[8px] py-[6px] text-[14px] sm:px-[11px] sm:text-[15px] font-semibold text-ink hover:bg-ink hover:text-surface"
          aria-label="Toggle color theme"
        >
          {dark ? "Light" : "Dark"}
        </button>
      </nav>
    </header>
  );
}
