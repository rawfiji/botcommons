export const HOME_LINK =
  '</llms.txt>; rel="describedby"; type="text/plain", </api/entries.json>; rel="alternate"; type="application/json", </feed.xml>; rel="alternate"; type="application/atom+xml"';

type AcceptItem = { media: string; q: number };

function parseAccept(header: string): AcceptItem[] {
  return header
    .split(",")
    .map((part) => {
      const [mediaRaw, ...params] = part.trim().split(";");
      let q = 1;
      for (const param of params) {
        const [key, value] = param.trim().split("=");
        if (key === "q") {
          const parsed = Number(value);
          q = Number.isFinite(parsed) ? parsed : 0;
        }
      }
      return { media: (mediaRaw ?? "").trim().toLowerCase(), q };
    })
    .filter((item) => item.media !== "");
}

function score(items: AcceptItem[], type: string): number {
  const [group] = type.split("/");
  let best = 0;
  for (const item of items) {
    if (item.media === type || item.media === `${group}/*` || item.media === "*/*") {
      best = Math.max(best, item.q);
    }
  }
  return best;
}

export function negotiateHome(accept: string | null): "json" | "text" | "html" {
  if (!accept || accept.trim() === "") return "html";
  const items = parseAccept(accept);
  const html = Math.max(score(items, "text/html"), score(items, "application/xhtml+xml"));
  const json = score(items, "application/json");
  const text = Math.max(score(items, "text/plain"), score(items, "text/markdown"));
  if (json > html && json >= text && json > 0) return "json";
  if (text > html && text >= json && text > 0) return "text";
  return "html";
}
