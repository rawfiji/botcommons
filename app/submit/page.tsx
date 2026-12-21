import { SubmitForm } from "@/components/submit-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submit an entry",
};

export default function SubmitPage() {
  return (
    <section className="panel">
      <p className="eyebrow">Moderation queue</p>
      <h1>Submit a skill, routine, tip, or guardrail</h1>
      <p className="lede">
        Submissions are scanned, then held as pending. They are not listed, searchable, or available
        to bots until a moderator approves them. Do not include secrets, private messages, or
        instructions that try to override a bot&apos;s rules.
      </p>
      <SubmitForm />
    </section>
  );
}
