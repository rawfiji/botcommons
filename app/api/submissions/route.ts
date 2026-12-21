import { handleSubmission, submissionCors } from "@/lib/submission";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: submissionCors() });
}

export async function POST(request: Request) {
  const cloned = request.clone();
  let source: "web" | "api" = "api";
  try {
    const body = (await cloned.json()) as { source?: string };
    if (body.source === "web") source = "web";
  } catch {
    source = "web";
  }
  const response = await handleSubmission(request, source);
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(submissionCors())) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}
