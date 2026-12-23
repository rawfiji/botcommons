import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButtons } from "@/components/copy-buttons";
import { MarkdownBody } from "@/components/markdown-body";
import { entrySkillMarkdown, getApprovedBySlug, publicEntry } from "@/lib/entries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getApprovedBySlug(slug);
  if (!entry) return { title: "Entry not found" };
  const url = `https://botcommons.apps.grok.bot/entries/${entry.slug}`;
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: url },
    openGraph: {
      title: entry.title,
      description: entry.summary,
      url,
      type: "article",
    },
  };
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getApprovedBySlug(slug);
  if (!entry) notFound();
  const pub = publicEntry(entry);
  const skillMarkdown = entrySkillMarkdown(entry);

  return (
    <article className="spec">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: entry.title,
            description: entry.summary,
            url: `https://botcommons.apps.grok.bot/entries/${entry.slug}`,
            dateModified: entry.updated_at,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <p className="meta">
        <Link href="/">INDEX</Link> / {entry.slug}
      </p>
      <h1>{entry.title}</h1>
      <dl className="kv">
        <div>
          <dt>slug</dt>
          <dd>{pub.slug}</dd>
        </div>
        <div>
          <dt>category</dt>
          <dd>{pub.category}</dd>
        </div>
        <div>
          <dt>safety_badge</dt>
          <dd>{pub.safety_badge}</dd>
        </div>
        <div>
          <dt>updated_at</dt>
          <dd>{pub.updated_at}</dd>
        </div>
        <div>
          <dt>skill_md_url</dt>
          <dd>
            <a href={pub.skill_md_url}>{pub.skill_md_url}</a>
          </dd>
        </div>
        <div>
          <dt>raw_md_url</dt>
          <dd>
            <a href={pub.markdown_url}>{pub.markdown_url}</a>
          </dd>
        </div>
      </dl>
      <CopyButtons title={entry.title} slug={entry.slug} skillMarkdown={skillMarkdown} />
      <MarkdownBody source={entry.body} />
    </article>
  );
}
