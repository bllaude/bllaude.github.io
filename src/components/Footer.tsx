const links = [
  { href: "https://github.com/bllaude", label: "GitHub" },
  { href: "https://linkedin.com/in/blaude", label: "LinkedIn" },
  { href: "mailto:laude822@proton.me", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="mt-14 border-t-2 border-ink bg-surface">
      <div className="mx-auto flex max-w-site flex-col items-center justify-between gap-3 px-4 py-[15px] sm:flex-row md:px-0">
        <p className="text-[16px] text-ink">
          © {new Date().getFullYear()} Brey Laude
        </p>
        <div className="flex items-center gap-4">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="text-[16px] text-ink underline underline-offset-4 hover:text-accent"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
