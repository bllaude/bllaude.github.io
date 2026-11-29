import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact | Brey Laude",
  description: "Get in touch with Brey Laude by email, GitHub, or LinkedIn.",
};

const channels = [
  {
    label: "Email",
    value: "laude822@proton.me",
    href: "mailto:laude822@proton.me",
  },
  {
    label: "GitHub",
    value: "github.com/bllaude",
    href: "https://github.com/bllaude",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/blaude",
    href: "https://linkedin.com/in/blaude",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-site px-4 pt-14 md:px-0">
      <div className="section-head">
        <h1 className="font-display text-[56px] font-black leading-none tracking-[-0.055em] text-ink md:text-[80px]">
          Contact
        </h1>
      </div>

      <p className="mt-6 max-w-[620px] text-[19px] leading-[1.6] text-muted">
        Have a project, a role, or a security question? Send a message and I&apos;ll
        get back to you.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-[1fr_360px]">
        <ContactForm />

        <aside className="brutal flex flex-col self-start">
          <div className="border-b-2 border-ink bg-accent px-6 py-4 text-accent-ink">
            <p className="font-mono text-[13px] font-extrabold uppercase tracking-[0.02em]">
              Elsewhere
            </p>
          </div>
          <ul className="divide-y-2 divide-ink">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target={c.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="group block px-6 py-5 hover:bg-bg"
                >
                  <p className="font-mono text-[13px] font-extrabold uppercase tracking-[0.02em] text-ink">
                    {c.label}
                  </p>
                  <p className="mt-1 break-all text-[17px] font-semibold text-ink underline decoration-2 underline-offset-[5px] group-hover:text-accent">
                    {c.value}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
