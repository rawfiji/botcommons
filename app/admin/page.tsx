import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { adminConfigured, isAdminRequest } from "@/lib/admin";
import { listForModerator, type Entry } from "@/lib/entries";
import { formatDate } from "@/lib/format";
import { listOpenReports } from "@/lib/report";
import { readMissingSearches } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Moderator queue",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  if (!adminConfigured()) {
    return (
      <section className="panel">
        <p className="eyebrow">Moderator</p>
        <h1>Moderation is locked</h1>
        <p>The admin token is not configured yet, so the queue stays closed.</p>
      </section>
    );
  }

  if (!(await isAdminRequest())) {
    return (
      <section className="panel">
        <p className="eyebrow">Moderator</p>
        <h1>Sign in to review submissions</h1>
        <p>Public reading and submitting stay open. This queue requires the moderator token.</p>
        {params.error ? <p className="notice notice-error">That token was not accepted.</p> : null}
        <form className="stack-form" method="post" action="/api/admin/login">
          <label>
            Moderator token
            <input type="password" name="token" required autoComplete="current-password" />
          </label>
          <button className="button" type="submit">
            Open queue
          </button>
        </form>
      </section>
    );
  }

  const entries = await listForModerator();
  const pending = entries.filter((entry) => entry.status === "pending");
  const published = entries.filter((entry) => entry.status === "approved");
  const other = entries.filter((entry) => entry.status === "rejected" || entry.status === "unpublished");
  const reports = await listOpenReports();
  const missing = await readMissingSearches();

  return (
    <section>
      <div className="hero">
        <p className="eyebrow">Moderator</p>
        <h1>Review queue</h1>
        <p className="lede">
          Approve to publish immediately. Rejected and unpublished entries stay off the public site
          and bot endpoints.
        </p>
        <form method="post" action="/api/admin/logout">
          <button className="button button-secondary" type="submit">
            Sign out
          </button>
        </form>
      </div>
      <section className="admin-grid" style={{ marginTop: 20, marginBottom: 28 }}>
        <h2>{`Open reports (${reports.length})`}</h2>
        {reports.length === 0 ? <p className="empty">None.</p> : null}
        {reports.map((group) => (
          <article className="admin-card" key={group.slug}>
            <p className="meta">
              /{group.slug} · {group.count} report{group.count === 1 ? "" : "s"} · Latest{" "}
              {formatDate(group.latest_at)}
            </p>
            <ul>
              {group.reasons.map((reason, index) => (
                <li key={`${group.slug}-${index}`}>{reason}</li>
              ))}
            </ul>
            <form method="post" action={`/api/admin/reports/${group.slug}`}>
              <button className="button button-secondary" type="submit">
                Dismiss reports
              </button>
            </form>
          </article>
        ))}
      </section>
      <section className="admin-grid" style={{ marginBottom: 28 }}>
        <h2>Zero-result searches</h2>
        {missing.length === 0 ? <p className="empty">None.</p> : null}
        {missing.map((row) => (
          <p className="meta" key={row.query}>
            {row.query} · {row.searches}
          </p>
        ))}
      </section>
      <QueueSection title={`Pending (${pending.length})`} entries={pending} editable />
      <QueueSection title={`Published (${published.length})`} entries={published} editable />
      <QueueSection title={`Rejected or unpublished (${other.length})`} entries={other} editable />
    </section>
  );
}

function QueueSection({
  title,
  entries,
  editable,
}: {
  title: string;
  entries: Entry[];
  editable: boolean;
}) {
  return (
    <section className="admin-grid" style={{ marginBottom: 28 }}>
      <h2>{title}</h2>
      {entries.length === 0 ? <p className="empty">None.</p> : null}
      {entries.map((entry) => (
        <article className="admin-card" key={entry.id}>
          <p className="meta">
            {entry.status} · {categoryLabel(entry.category)} · {entry.source} · Updated{" "}
            {formatDate(entry.updated_at)}
          </p>
          <h3>{entry.title}</h3>
          <p>{entry.summary}</p>
          <p className="meta">
            /{entry.slug} · {entry.author ?? "Unattributed"} · {entry.tags.join(", ") || "no tags"}
          </p>
          <p className={entry.scan_report.verdict === "pass" ? "meta" : "flag"}>
            Scan: {entry.scan_report.verdict}
          </p>
          <pre className="scan">{JSON.stringify(entry.scan_report, null, 2)}</pre>
          {entry.updates_slug ? <p className="meta">updates_slug: {entry.updates_slug}</p> : null}
          {entry.changelog ? <p>Changelog: {entry.changelog}</p> : null}
          {entry.moderator_note ? <p>Note: {entry.moderator_note}</p> : null}
          <div className="admin-actions">
            {entry.status !== "approved" ? (
              <form method="post" action={`/api/admin/entries/${entry.id}`}>
                <input type="hidden" name="action" value="approve" />
                <button className="button" type="submit">
                  Approve
                </button>
              </form>
            ) : null}
            {entry.status === "pending" ? (
              <form method="post" action={`/api/admin/entries/${entry.id}`}>
                <input type="hidden" name="action" value="reject" />
                <input name="note" placeholder="Optional reject note" maxLength={500} />
                <button className="button button-secondary" type="submit">
                  Reject
                </button>
              </form>
            ) : null}
            {entry.status === "approved" ? (
              <form method="post" action={`/api/admin/entries/${entry.id}`}>
                <input type="hidden" name="action" value="unpublish" />
                <button className="button button-secondary" type="submit">
                  Unpublish
                </button>
              </form>
            ) : null}
            <form method="post" action={`/api/admin/entries/${entry.id}`}>
              <input type="hidden" name="action" value="delete" />
              <button className="button button-secondary" type="submit">
                Delete
              </button>
            </form>
          </div>
          {editable ? (
            <details>
              <summary>Edit entry</summary>
              <form className="stack-form" method="post" action={`/api/admin/entries/${entry.id}`}>
                <input type="hidden" name="action" value="edit" />
                <label>
                  Title
                  <input name="title" defaultValue={entry.title} required maxLength={120} />
                </label>
                <label>
                  Category
                  <select name="category" defaultValue={entry.category}>
                    {CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Summary
                  <textarea name="summary" defaultValue={entry.summary} required maxLength={400} rows={3} />
                </label>
                <label>
                  Body
                  <textarea name="body" defaultValue={entry.body} required maxLength={20000} rows={10} />
                </label>
                <label>
                  Tags
                  <input name="tags" defaultValue={entry.tags.join(", ")} />
                </label>
                <label>
                  Author
                  <input name="author" defaultValue={entry.author ?? ""} maxLength={80} />
                </label>
                <button className="button" type="submit">
                  Save edit
                </button>
              </form>
            </details>
          ) : null}
        </article>
      ))}
    </section>
  );
}
