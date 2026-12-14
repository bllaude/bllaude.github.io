const workExperience = [
  {
    title: "Founding Software Engineer",
    company: "Rentise",
    date: "2025 - Present",
    description:
      "Architected and shipped Rentise — a peer-to-peer vehicle-sharing marketplace on Next.js 15 (App Router) + Supabase (Postgres + RLS)",
    tags: ["TypeScript", "NextJS", "TailwindCSS", "PostgreSQL", "Cloudflare", "Supabase", "Vitest"],
  },
  {
    title: "Programmer",
    company: "Zerobstacle Technologies",
    date: "2021 - 2023",
    description:
      "Focusing on frontend development to build and maintain high-quality user interfaces.",
    tags: ["PHP", "Java", "MySQL", "Kotlin"],
  }
];

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-site px-4 pt-14 md:px-0">
      <div className="section-head">
        <h1 className="font-display text-[56px] font-black leading-none tracking-[-0.055em] text-ink md:text-[80px]">
          Work
        </h1>
      </div>

      <ol className="mt-10 space-y-8">
        {workExperience.map((job, index) => (
          <li
            key={index}
            className="brutal grid grid-cols-1 md:grid-cols-[260px_1fr]"
          >
            <div className="border-b-2 border-ink bg-accent p-6 text-accent-ink md:border-b-0 md:border-r-2">
              <p className="font-mono text-[13px] font-extrabold uppercase tracking-[0.02em]">
                {job.date}
              </p>
              <p className="mt-3 text-[18px] font-semibold leading-snug">
                {job.company}
              </p>
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {job.title}
              </h2>
              <p className="text-[17px] leading-[1.6] text-muted">
                {job.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {job.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
