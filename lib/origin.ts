const FALLBACK_ORIGIN = "https://botcommons.apps.grok.bot";

export function siteOrigin(request: Request): string {
  try {
    const origin = new URL(request.url).origin;
    if (origin && origin !== "null") return origin;
  } catch {
    return FALLBACK_ORIGIN;
  }
  return FALLBACK_ORIGIN;
}
