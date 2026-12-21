import {
  adminConfigured,
  isAdminRequest,
  locked,
  mutationAllowed,
  unauthorized,
} from "@/lib/admin";
import { applyApprovedUpdate, deleteEntry, getById, isUuid, setStatus, updateEntry } from "@/lib/entries";
import { scanSubmission } from "@/lib/safety";
import { validateSubmission } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!adminConfigured()) return locked();
  if (!(await isAdminRequest())) return unauthorized();
  return Response.json({ error: "Use the moderator page." }, { status: 405 });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!adminConfigured()) return locked();
  if (!(await isAdminRequest())) return unauthorized();
  if (!mutationAllowed(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isUuid(id)) return Response.json({ error: "not found" }, { status: 404 });
  const entry = await getById(id);
  if (!entry) return Response.json({ error: "not found" }, { status: 404 });

  const form = await request.formData();
  const action = String(form.get("action") ?? "");

  if (action === "approve") {
    const scan = scanSubmission({
      title: entry.title,
      summary: entry.summary,
      body: entry.body,
      author: entry.author ?? "",
      tags: entry.tags,
      changelog: entry.changelog ?? "",
    });
    if (scan.verdict === "block") {
      return new Response(null, { status: 303, headers: { location: "/admin" } });
    }
    if (entry.updates_slug) {
      const updated = await applyApprovedUpdate(entry);
      if (!updated) {
        return new Response(null, { status: 303, headers: { location: "/admin" } });
      }
    } else {
      await setStatus(id, "approved", entry.moderator_note);
    }
  } else if (action === "reject") {
    const note = String(form.get("note") ?? "").trim().slice(0, 500) || null;
    await setStatus(id, "rejected", note);
  } else if (action === "unpublish") {
    await setStatus(id, "unpublished", entry.moderator_note);
  } else if (action === "delete") {
    await deleteEntry(id);
  } else if (action === "edit") {
    const checked = validateSubmission({
      title: form.get("title"),
      category: form.get("category"),
      summary: form.get("summary"),
      body: form.get("body"),
      tags: form.get("tags"),
      author: form.get("author"),
      updates_slug: entry.updates_slug,
      changelog: entry.changelog,
    });
    if (!checked.ok) {
      return new Response(null, { status: 303, headers: { location: "/admin" } });
    }
    await updateEntry(id, checked.value, checked.scan);
  } else {
    return Response.json({ error: "unknown action" }, { status: 400 });
  }

  return new Response(null, { status: 303, headers: { location: "/admin" } });
}
