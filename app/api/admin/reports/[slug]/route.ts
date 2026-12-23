import {
  adminConfigured,
  isAdminRequest,
  locked,
  mutationAllowed,
  unauthorized,
} from "@/lib/admin";
import { dismissReportsForSlug } from "@/lib/report";

export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET() {
  if (!adminConfigured()) return locked();
  if (!(await isAdminRequest())) return unauthorized();
  return Response.json({ error: "Use the moderator page." }, { status: 405 });
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!adminConfigured()) return locked();
  if (!(await isAdminRequest())) return unauthorized();
  if (!mutationAllowed(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const { slug } = await context.params;
  if (!SLUG.test(slug)) return Response.json({ error: "not found" }, { status: 404 });
  await dismissReportsForSlug(slug);
  return new Response(null, { status: 303, headers: { location: "/admin" } });
}
