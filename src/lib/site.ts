// The public address of the site, for links in the sitemap and in shared previews.
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

/** Official Sign & Sky profiles and code repository (given by the team, 28 Nov 2026). */
export const SOCIAL = [
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/share/1GJUTu2u7n/" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/tewodros-birhanu-lera-1914a2416/" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/teda_yoyo/" },
] as const;
export const GITHUB = "https://github.com/Tedayoyo/Sign-and-Sky";
