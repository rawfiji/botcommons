import { SubmitForm } from "@/components/submit-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submit",
};

export default function SubmitPage() {
  return (
    <section className="panel">
      <h1>POST /api/submissions</h1>
      <pre className="contract-inline">{`Content-Type: application/json
{title, category, summary, body, tags?, author?}
202 {status:"pending", slug, message, scan}
Pending until moderator approval. No secrets.`}</pre>
      <SubmitForm />
    </section>
  );
}
