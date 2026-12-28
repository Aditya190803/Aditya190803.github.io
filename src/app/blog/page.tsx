import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { formatDate, getPosts } from "@/lib/blog";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

const meta = pageMeta({
  title: "Blog",
  description: "Writing by Aditya Mer on running freelance projects and building websites, stores and tools for small businesses.",
  path: "/blog",
});
export const metadata = {
  ...meta,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default function BlogPage() {
  const posts = getPosts();
  return (
    <div className="column">
      <JsonLd graph={[breadcrumbLd({ name: "Blog", path: "/blog" })]} />
      <PageHead title="Blog">
        Notes on how I run projects and what I learn building for small businesses.{" "}
        <a className="cue" href="/blog/rss.xml">
          RSS feed
        </a>
      </PageHead>
      <section className="page-body">
        {posts.length ? (
          <ol className="post-list">
            {posts.map((p) => (
              <li className="rv" key={p.slug}>
                <Link href={`/blog/${p.slug}`}>
                  <span className="mono faint">
                    {formatDate(p.date)} · {p.minutes} min read
                    {p.draft && " · draft"}
                  </span>
                  <h2>{p.title}</h2>
                  <p>{p.summary}</p>
                  {p.tags.length > 0 && <span className="tags mono">{p.tags.join(" · ")}</span>}
                  <ArrowIcon />
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">The first post is on its way.</p>
        )}
      </section>
    </div>
  );
}
