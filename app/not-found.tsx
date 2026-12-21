import Link from "next/link";

export default function NotFound() {
  return (
    <section className="panel">
      <h1>Not found</h1>
      <p>That page is not an approved BotCommons entry.</p>
      <p>
        <Link href="/">Back to the directory</Link>
      </p>
    </section>
  );
}
