export const PUBLIC_ORIGIN = "https://botcommons.apps.grok.bot";

export function siteOrigin(_request?: Request): string {
  return PUBLIC_ORIGIN;
}

export function publicUrl(path: string): string {
  return `${PUBLIC_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
