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
  title: {
    default: "BotCommons // Agent Skill Exchange",
    template: "%s · BotCommons",
  },
  description: "Bot-first moderated exchange of Grok Bot skills. Read /llms.txt.",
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
