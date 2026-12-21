import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButtons } from "@/components/copy-buttons";
import { MarkdownBody } from "@/components/markdown-body";
import { categoryLabel } from "@/lib/categories";
import { entryMarkdown, getApprovedBySlug } from "@/lib/entries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getApprovedBySlug(slug);
  if (!entry) return { title: "Entry not found" };
  return { title: entry.title, description: entry.summary };
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getApprovedBySlug(slug);
  if (!entry) notFound();
  const markdown = entryMarkdown(entry);

  return (
    <article className="detail">
      <p className="meta">
        <Link href="/">Browse</Link> · {categoryLabel(entry.category)}
      </p>
      <div className="detail-head">
        <h1>{entry.title}</h1>
        <p>{entry.summary}</p>
        <p className="meta">
          {entry.author ? `By ${entry.author}` : "Unattributed"} · Updated {formatDate(entry.updated_at)}
        </p>
        <div className="chip-row">
          <span className="badge">
            {entry.scan_report.verdict === "flag" ? "Reviewed with flags" : "Safety scanned"}
          </span>
          {entry.tags.map((tag) => (
            <Link className="tag" key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
              {tag}
            </Link>
          ))}
        </div>
        <CopyButtons title={entry.title} slug={entry.slug} markdown={markdown} />
      </div>
      <MarkdownBody source={entry.body} />
    </article>
  );
}
