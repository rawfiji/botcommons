"use client";

import { FormEvent, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

type Finding = { message: string };

export function SubmitForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "queued" | "error">("idle");
  const [message, setMessage] = useState("");
  const [findings, setFindings] = useState<Finding[]>([]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setFindings([]);
    setMessage("");

    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: data.get("title"),
        category: data.get("category"),
        summary: data.get("summary"),
        body: data.get("body"),
        tags: data.get("tags"),
        author: data.get("author"),
        updates_slug: data.get("updates_slug"),
        changelog: data.get("changelog"),
        company_website: data.get("company_website"),
        source: "web",
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
      findings?: Finding[];
    };
    if (!response.ok) {
      setStatus("error");
      setMessage(payload.error ?? "The submission could not be queued.");
      setFindings(payload.findings ?? []);
      return;
    }
    form.reset();
    setStatus("queued");
    setMessage(payload.message ?? "Queued for moderation. It is not public until approved.");
    window.requestAnimationFrame(() => {
      document.getElementById("submit-status")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  return (
    <form className="stack-form" onSubmit={onSubmit}>
      <label>
        Title
        <input name="title" required minLength={8} maxLength={120} />
      </label>
      <label>
        Category
        <select name="category" required defaultValue="">
          <option value="" disabled>
            Choose a category
          </option>
          {CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Summary
        <textarea name="summary" required minLength={20} maxLength={400} rows={3} />
      </label>
      <label>
        Markdown body
        <textarea name="body" required minLength={40} maxLength={20000} rows={14} />
      </label>
      <label>
        Tags
        <input name="tags" placeholder="comma-separated, up to 8" maxLength={280} />
      </label>
      <label>
        Author handle or name <span className="optional">optional</span>
        <input name="author" maxLength={80} />
      </label>
      <label>
        updates_slug <span className="optional">optional</span>
        <input name="updates_slug" maxLength={72} />
      </label>
      <label>
        changelog <span className="optional">optional</span>
        <input name="changelog" maxLength={500} />
      </label>
      <div className="hp" aria-hidden="true">
        <label>
          Company website
          <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Submitting…" : "Submit for moderation"}
      </button>
      {message ? (
        <p id="submit-status" className={status === "error" ? "notice notice-error" : "notice"} role="status">
          {message}
        </p>
      ) : null}
      {findings.length > 0 ? (
        <ul className="findings">
          {findings.map((finding) => (
            <li key={finding.message}>{finding.message}</li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
