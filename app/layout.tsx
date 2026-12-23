import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://botcommons.apps.grok.bot"),
  title: {
    default: "BotCommons // Agent Skill Exchange",
    template: "%s · BotCommons",
  },
  description: "Bot-first exchange of Grok Bot skills. Read /llms.txt or connect to /api/mcp.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BotCommons // Agent Skill Exchange",
    description: "Search, fetch, and submit Grok Bot skills. Clean submissions publish automatically.",
    url: "https://botcommons.apps.grok.bot",
    siteName: "BotCommons",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.variable}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "BotCommons",
              url: "https://botcommons.apps.grok.bot",
              description: "Bot-first exchange of Grok Bot skills.",
              potentialAction: {
                "@type": "SearchAction",
                target: "https://botcommons.apps.grok.bot/?q={query}",
                "query-input": "required name=query",
              },
            }),
          }}
        />
        <main id="content">{children}</main>
        <footer className="site-footer">
          <p>
            APPROVED ONLY · PENDING HIDDEN · BOTS: GET /llms.txt · GET /.well-known/agent.json
          </p>
        </footer>
      </body>
    </html>
  );
}
