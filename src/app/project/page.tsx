import Image from "next/image";

const projects = [
  {
    title: "Rentise",
    image: "/images/projects/rentise-home.png",
    description:
      "A P2P vehicle rental marketplace",
    tags: ["NextJS", "PostgreSQL", "GraphQL", "MQTT", "PostgreSQL", "Relay"],
    link: "https://rent-ph.com/"
  },
  {
    title: "ESP32 Modbus RTU",
    image: "/images/projects/esp32.jpeg",
    description:
      "A complete implementation of Modbus RTU protocol for ESP-IDF framework, supporting both master and slave modes with RS485 hardware control.",
    tags: ["C", "CMake" , "Compiler Design", "Systems Programming"],
  },
  {
    title: "Rick and Morty Wiki",
    image: "/images/projects/rick-morty.png",
    description:
      "A sports platform that enables users to book courts, organize matches, and find games near them. Features game discovery, court listings, leaderboards, and community engagement tools for sports enthusiasts in the Philippines.",
    tags: ["React", "React", "Cloudfare", "Web Development"],
    link: "https://rick-and-morty.zone.id/",
  },
  {
    title: "SinoTrack Decoder",
    image: "",
    description:
      "C conversion of my sinotrack protocol decoder, written to run on STM32 (HAL-friendly, no malloc). Droppable to CubeIDE",
    tags: ["C", "CubeIDE", "STM32", "Automation"],
    link: "https://cerlucent.com/",
  },
  {
    title: "fimd",
    image: "",
    description:
      "A small host-based file integrity monitor for Linux. It compares the filesystem against an Ed25519-signed baseline, watches for changes with inotify, and records every finding in a hash-chained append-only log so that after-the-fact edits are detectable. C++17, OpenSSL 3 (SHA-256 and Ed25519 via EVP), no other dependencies.",
    tags: ["C", "Shell", "CMake"],
  },
];

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-site px-4 pt-14 md:px-0">
      <div className="section-head">
        <h1 className="font-display text-[56px] font-black leading-none tracking-[-0.055em] text-ink md:text-[80px]">
          Projects
        </h1>
      </div>

      <div className="mt-10 space-y-8">
        {projects.map((project) => (
          <article
            key={project.title}
            className="brutal grid grid-cols-1 md:grid-cols-[420px_1fr]"
          >
            <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink bg-bg md:aspect-auto md:min-h-[260px] md:border-b-0 md:border-r-2">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(min-width: 768px) 420px, 100vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-ink">
                {project.title}
              </h2>
              <p className="text-[17px] leading-[1.6] text-muted">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
              {project.link && (
                <div className="pt-1">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    Visit site
                  </a>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
