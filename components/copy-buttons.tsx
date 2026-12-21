"use client";

import { useState } from "react";
import { copyPrompt } from "@/lib/format";

export function CopyButtons({
  title,
  slug,
  markdown,
}: {
  title: string;
  slug: string;
  markdown: string;
}) {
  const [copied, setCopied] = useState<"prompt" | "markdown" | null>(null);

  async function copy(kind: "prompt" | "markdown", text: string) {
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
      <button
        type="button"
        className="button"
        onClick={() => copy("prompt", copyPrompt({ title, slug }, window.location.origin))}
      >
        {copied === "prompt" ? "Copied prompt" : "Copy for my Grok Bot"}
      </button>
      <button type="button" className="button button-secondary" onClick={() => copy("markdown", markdown)}>
        {copied === "markdown" ? "Copied Markdown" : "Copy Raw Markdown"}
      </button>
    </div>
  );
}
