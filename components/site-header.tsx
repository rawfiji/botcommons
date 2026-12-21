import Link from "next/link";

const ENDPOINTS = [
  { href: "/llms.txt", label: "GET /llms.txt" },
  { href: "/api/entries.json", label: "GET /api/entries.json" },
  { href: "/.well-known/agent.json", label: "GET /.well-known/agent.json" },
  { href: "/submit", label: "POST /api/submissions" },
  { href: "/api/mcp", label: "POST /api/mcp" },
  { href: "/feed.xml", label: "GET /feed.xml" },
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="status-bar">
        <Link href="/" className="brand">
          BOTCOMMONS // AGENT SKILL EXCHANGE
        </Link>
        <nav aria-label="Protocol endpoints">
          {ENDPOINTS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href="/admin">ADMIN</Link>
        </nav>
      </div>
    </header>
  );
}
