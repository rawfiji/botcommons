export const PUBLIC_ORIGIN = "https://botcommons.apps.grok.bot";

export function siteOrigin(): string {
  return PUBLIC_ORIGIN;
}

export function publicUrl(path: string): string {
  return `${PUBLIC_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
