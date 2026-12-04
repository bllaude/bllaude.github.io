import Link from "next/link";
import Image from "next/image";

const selectedProjects = [
  {
    title: "Rentise",
    image: "/images/projects/rentise-home.png",
    tags: ["NextJS", "PostgreSQL", "Supabase", "Vitest"],
    link: "https://rent-ph.com/",
  },
  {
    title: "ESP32 Modbus RTU",
    image: "/images/projects/esp32.jpeg",
    tags: ["C", "CMake", "Systems Programming"],
  },
  {
    title: "fimd",
    image: "",
    tags: ["C++", "Shell", "CMake"],
    link: "",
  },
];

const techStack = [
  "Bash", "C++", "C", "Cloudflare", "CMake", "CSS", "Docker", "Expo", "Firebase", "Git", "GitHub", "Go",
  "GraphQL", "HTML", "Husky", "JavaScript", "Jest", "Linux", "Markdown", "Material-UI", "MongoDB",
  "MQTT", "MySQL", "Next.js", "Node.js", "PHP", "PostCSS", "PostgreSQL", "Python",
  "React", "React Native", "Redis", "Redux", "Relay", "Rust", "Socket.io",
  "SQL", "StyleX", "Tailwind CSS", "TanStack Query", "TypeScript", "Vercel", "Vitest",
  "Webpack", "WebSocket", "Zustand",
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-site px-4 md:px-0">
      {/* Hero */}
      <section className="pt-14">
        <div className="brutal grid grid-cols-1 md:grid-cols-[1fr_445px]">
          <div className="px-6 py-12 md:px-[60px] md:pb-[66px] md:pt-[72px]">
            <p className="font-mono text-[14px] font-extrabold uppercase tracking-[0.02em] text-ink">
              Programmer
            </p>
            <h1 className="mt-6 font-display text-[64px] font-black leading-[0.9] tracking-[-0.065em] text-ink sm:text-[88px] md:text-[106px]">
              Brey
              <br />
              Laude
            </h1>
            <p className="mt-9 max-w-[440px] text-[19px] leading-[1.6] text-muted">
              I build web and mobile applications, from React interfaces to Go backends.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/project" className="btn btn-primary">
                View projects
              </Link>
              <Link href="/work" className="btn btn-ghost">
                Work experience
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center border-t-2 border-ink bg-accent p-8 md:border-l-2 md:border-t-0 md:p-12">
            <div className="brutal-sm relative aspect-[345/430] w-full max-w-[345px] overflow-hidden bg-surface">
              <Image
                src="/images/avatar.jpeg"
                alt="Brey Laude"
                fill
                sizes="345px"
                // className="object-cover grayscale"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Selected projects */}
      <section className="pt-24">
        <div className="section-head">
          <h2 className="section-title">Selected projects</h2>
          <Link href="/project" className="ulink text-[17px]">
            All projects
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {selectedProjects.map((project) => (
            <article key={project.title} className="brutal group flex flex-col">
              <div className="flex items-start gap-4 px-[17px] pb-6 pt-5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-bg">
                  {project.image && (
                    <Image
                      src={project.image}
                      alt={`${project.title} logo`}
                      fill
                      sizes="64px"
                      className="object-cover object-left-top"
                    />
                  )}
                </div>
                <div className="min-w-0">
                <h3 className="text-[24px] font-bold tracking-[-0.02em] text-ink">
                  {project.title}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ulink mt-4 inline-block text-[17px]"
                  >
                    Visit site
                  </a>
                )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="pt-24">
        <div className="mb-6 border-b-2 border-ink pb-4">
          <h2 className="section-title">Tech stack</h2>
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-[10px]">
          {techStack.map((tech) => (
            <span key={tech} className="tag">
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
