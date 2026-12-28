import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { delay } from "@/components/Site";
import { formatDate, getPost, getPosts } from "@/lib/blog";
import { profile } from "@/lib/data";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const path = `/blog/${p.slug}`;
  return {
    ...pageMeta({ title: p.title, description: p.summary, path }),
    openGraph: {
      title: p.title,
      description: p.summary,
      url: path,
      siteName: profile.name,
      locale: "en_IN",
      type: "article",
      publishedTime: p.date,
      authors: [profile.name],
      tags: p.tags,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: p.title }],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const posts = getPosts();
  const next = posts[(posts.findIndex((x) => x.slug === p.slug) + 1) % posts.length];
  const ld = {
    "@type": "BlogPosting",
    headline: p.title,
    description: p.summary,
    datePublished: p.date,
    author: { "@type": "Person", name: profile.name, url: profile.url },
    mainEntityOfPage: `${profile.url}/blog/${p.slug}`,
    keywords: p.tags.join(", "),
  };
  return (
    <article className="column">
      <JsonLd
        graph={[
          ld,
          breadcrumbLd({ name: "Blog", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }),
        ]}
      />
      <header className="page-head">
        <Link className="crumb mono rv" href="/blog">
          <ArrowIcon />
          Blog
        </Link>
        <h1 className="h1p post-h rv" style={delay(1)}>
          {p.title}
        </h1>
        <p className="mono faint rv" style={delay(2)}>
          <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.minutes} min read
          {p.tags.length > 0 && ` · ${p.tags.join(", ")}`}
        </p>
      </header>
      {/* Post bodies come from Markdown files in this repository, written by the site owner. */}
      <div className="page-body prose" dangerouslySetInnerHTML={{ __html: p.html }} />
      {next.slug !== p.slug && (
        <footer className="page-body">
          <div className="post-foot">
            <p className="mono faint">Read next</p>
            <Link className="case-next-link" href={`/blog/${next.slug}`}>
              {next.title} <ArrowIcon />
            </Link>
          </div>
        </footer>
      )}
    </article>
  );
}
