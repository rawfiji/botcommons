import Link from "next/link";

export default function NotFound() {
  return (
    <section className="panel">
      <h1>404</h1>
      <p>No approved entry at this path.</p>
      <p>
        <Link href="/">INDEX</Link>
      </p>
    </section>
  );
}
