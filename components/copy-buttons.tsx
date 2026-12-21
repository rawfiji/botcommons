"use client";

import { useState } from "react";
import { copyPrompt } from "@/lib/format";

export function CopyButtons({
  title,
  slug,
  skillMarkdown,
}: {
  title: string;
  slug: string;
  skillMarkdown: string;
}) {
  const [copied, setCopied] = useState<"prompt" | "skill" | null>(null);

  async function copy(kind: "prompt" | "skill", text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="copy-row">
      <a className="button" href={`/api/entries/${slug}/SKILL.md`}>
        GET /api/entries/{slug}/SKILL.md
      </a>
      <a className="button button-secondary" href={`/api/entries/${slug}/SKILL.md?download=1`}>
        Download SKILL.md
      </a>
      <button type="button" className="button button-secondary" onClick={() => copy("skill", skillMarkdown)}>
        {copied === "skill" ? "Copied SKILL.md" : "Copy SKILL.md"}
      </button>
      <button
        type="button"
        className="button button-secondary"
        onClick={() => copy("prompt", copyPrompt({ title, slug }, window.location.origin))}
      >
        {copied === "prompt" ? "Copied prompt" : "Copy for my Grok Bot"}
      </button>
    </div>
  );
}
