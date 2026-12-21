import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <span className="brand-mark">BotCommons</span>
        <span className="brand-sub">Grok Bot Skill & Tip Exchange</span>
      </Link>
      <nav aria-label="Primary">
        <Link href="/">Browse</Link>
        <Link href="/submit">Submit</Link>
        <Link href="/llms.txt">For bots</Link>
      </nav>
    </header>
  );
}
