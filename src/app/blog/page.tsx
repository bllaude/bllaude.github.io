import Link from "next/link";
import type { Metadata } from "next";
import { formatDate, getAllPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Posts — Brey Laude" };

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-site px-4 pt-14 md:px-0">
      <div className="section-head">
        <h1 className="font-display text-[56px] font-black leading-none tracking-[-0.055em] text-ink md:text-[80px]">
          Posts
        </h1>
      </div>

      {posts.length === 0 ? (
        <div className="brutal mt-10 p-8">
          <p className="font-mono text-[14px] font-extrabold uppercase">No posts yet</p>
        </div>
      ) : (
        <ul className="mt-10 space-y-6">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="brutal group grid grid-cols-1 transition-transform duration-100 hover:-translate-x-[2px] hover:-translate-y-[2px] md:grid-cols-[200px_1fr]"
              >
                <div className="border-b-2 border-ink bg-accent p-5 text-accent-ink md:border-b-0 md:border-r-2">
                  <p className="font-mono text-[13px] font-extrabold uppercase">
                    {formatDate(post.date)}
                  </p>
                  <p className="mt-2 font-mono text-[13px] font-bold opacity-90">
                    {post.readingMinutes} min read
                  </p>
                </div>
                <div className="flex flex-col gap-3 p-6">
                  <h2 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-[5px]">
                    {post.title}
                    {post.draft && (
                      <span className="tag ml-3 align-middle text-[12px]">DRAFT</span>
                    )}
                  </h2>
                  {post.description && (
                    <p className="text-[17px] leading-[1.6] text-muted">{post.description}</p>
                  )}
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
