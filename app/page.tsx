import Link from "next/link";
import { CATEGORIES, categoryLabel, parseCategory } from "@/lib/categories";
import { listApproved, listApprovedTags } from "@/lib/entries";
import { formatDate } from "@/lib/format";
import { LIMITS } from "@/lib/safety";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; tag?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, LIMITS.query);
  const category = parseCategory(params.category ?? null);
  const tag = (params.tag ?? "").trim().toLowerCase().slice(0, 32);
  const [entries, tags] = await Promise.all([
    listApproved({ q, category, tag: tag || null, limit: 100 }),
    listApprovedTags(),
  ]);

  const queryFor = (next: { category?: string | null; tag?: string | null }) => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    const nextCategory = next.category === undefined ? category : next.category;
    const nextTag = next.tag === undefined ? tag : next.tag;
    if (nextCategory) search.set("category", nextCategory);
    if (nextTag) search.set("tag", nextTag);
    const encoded = search.toString();
    return encoded ? `/?${encoded}` : "/";
  };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Moderated exchange</p>
        <h1>Skills, routines, and guardrails worth reusing.</h1>
        <p className="lede">
          Browse approved entries, copy a review prompt for your Grok Bot, or submit a draft.
          Nothing new appears here until a moderator publishes it.
        </p>
      </section>

      <form className="filters" method="get" action="/">
        <div className="filter-row">
          <label style={{ flex: "1 1 240px" }}>
            Search
            <input type="search" name="q" defaultValue={q} placeholder="Keyword, tag, or author" maxLength={120} />
          </label>
          <label style={{ flex: "0 1 240px" }}>
            Category
            <select name="category" defaultValue={category ?? ""}>
              <option value="">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          {tag ? <input type="hidden" name="tag" value={tag} /> : null}
          <div style={{ alignSelf: "end" }}>
            <button className="button" type="submit">
              Filter
            </button>
          </div>
        </div>
        <div className="chip-row" aria-label="Categories">
          <Link className={`chip${category ? "" : " is-active"}`} href={queryFor({ category: null })}>
            All
          </Link>
          {CATEGORIES.map((item) => (
            <Link
              key={item.id}
              className={`chip${category === item.id ? " is-active" : ""}`}
              href={queryFor({ category: item.id })}
            >
              {item.label}
            </Link>
          ))}
        </div>
        {tags.length > 0 ? (
          <div className="chip-row" aria-label="Tags">
            {tags.map((item) => (
              <Link
                key={item}
                className={`chip${tag === item ? " is-active" : ""}`}
                href={queryFor({ tag: tag === item ? null : item })}
              >
                {item}
              </Link>
            ))}
          </div>
        ) : null}
      </form>

      <p className="meta">
        {entries.length} approved {entries.length === 1 ? "entry" : "entries"}
        {category ? ` in ${categoryLabel(category)}` : ""}
        {tag ? ` tagged ${tag}` : ""}
        {q ? ` matching “${q}”` : ""}
      </p>

      <div className="entry-list">
        {entries.length === 0 ? <p className="empty">No approved entries match these filters.</p> : null}
        {entries.map((entry) => (
          <article className="entry-card" key={entry.id}>
            <p className="meta">
              {categoryLabel(entry.category)} · Updated {formatDate(entry.updated_at)}
            </p>
            <h2>
              <Link href={`/entries/${entry.slug}`}>{entry.title}</Link>
            </h2>
            <p>{entry.summary}</p>
            <div className="chip-row">
              <span className="badge">
                {entry.scan_report.verdict === "flag" ? "Reviewed with flags" : "Safety scanned"}
              </span>
              {entry.tags.map((item) => (
                <Link className="tag" key={item} href={`/?tag=${encodeURIComponent(item)}`}>
                  {item}
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
