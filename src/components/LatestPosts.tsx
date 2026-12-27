import Link from "next/link";
import { formatDate, getPosts } from "@/lib/blog";
import { ArrowIcon } from "./icons";
import { Section } from "./Site";

/** The three newest posts. Renders nothing until there is a published post. */
export function LatestPosts() {
  const posts = getPosts().slice(0, 3);
  if (!posts.length) return null;
  return (
    <Section id="writing" title="Writing" sub="Notes on running projects and building for small businesses.">
      <div className="rlist">
        {posts.map((p) => (
          <Link href={`/blog/${p.slug}`} key={p.slug}>
            <span className="mono">
              {formatDate(p.date)} · {p.minutes} min read
            </span>
            <h3>{p.title}</h3>
            <ArrowIcon />
          </Link>
        ))}
      </div>
      <div className="links sec-foot">
        <Link href="/blog">
          All posts <ArrowIcon />
        </Link>
      </div>
    </Section>
  );
}
