"use client";

import { useState } from "react";

const EMAIL = "laude822@proton.me";

const fieldClass =
  "w-full border-2 border-ink bg-surface px-[12px] py-[10px] text-[17px] text-ink placeholder:text-muted/70 focus:outline-none focus:ring-0 focus:shadow-[4px_4px_0_0_var(--shadow)]";
const labelClass =
  "mb-2 block font-mono text-[13px] font-extrabold uppercase tracking-[0.02em] text-ink";

// GitHub Pages serves a static export, so there is no backend to POST to.
// The form composes a mailto: URL and hands it to the visitor's mail client.
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = `${message}\n\n-- \n${name}${email ? ` <${email}>` : ""}`;
    const href =
      `mailto:${EMAIL}` +
      `?subject=${encodeURIComponent(subject || `Hello from ${name}`)}` +
      `&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setOpened(true);
  }

  return (
    <form onSubmit={handleSubmit} className="brutal flex flex-col gap-5 p-6 md:p-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelClass}>
            Name
          </label>
          <input
            id="cf-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelClass}>
            Your email
          </label>
          <input
            id="cf-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cf-subject" className={labelClass}>
          Subject
        </label>
        <input
          id="cf-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="cf-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="cf-message"
          required
          rows={7}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${fieldClass} resize-y leading-[1.6]`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary">
          Send message
        </button>
        <p className="text-[15px] text-muted" aria-live="polite">
          {opened
            ? `Your mail app should have opened. If not, write to ${EMAIL}.`
            : "Opens your mail app with the message filled in."}
        </p>
      </div>
    </form>
  );
}
