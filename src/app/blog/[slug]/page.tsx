import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";
import "highlight.js/styles/github-dark.css";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};
  return { title: `${post.title} — Brey Laude`, description: post.description };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-site px-4 pt-14 md:px-0">
      <Link href="/blog" className="ulink text-[16px]">
        ← All posts
      </Link>

      <article className="brutal mt-6">
        <header className="border-b-2 border-ink px-6 py-10 md:px-[60px] md:py-14">
          <p className="font-mono text-[13px] font-extrabold uppercase">
            {formatDate(post.date)} · {post.readingMinutes} min read
          </p>
          <h1 className="mt-4 max-w-[900px] font-display text-[40px] font-black leading-[0.95] tracking-[-0.05em] text-ink md:text-[64px]">
            {post.title}
          </h1>
          {post.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span key={t} className="tag">{t}</span>
              ))}
            </div>
          )}
        </header>
        <div
          className="prose-brutal px-6 py-10 md:px-[60px] md:py-12"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </article>
    </div>
  );
}
