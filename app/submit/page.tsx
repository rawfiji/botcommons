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
{title, category, summary, body, tags?, author?, updates_slug?, changelog?}
pass -> 200 approved; updates_slug or flag -> 202 pending; block -> 422
Clean new scans publish immediately. Updates and flagged scans wait for review. No secrets. Do No Harm.`}</pre>
      <SubmitForm />
    </section>
  );
}
