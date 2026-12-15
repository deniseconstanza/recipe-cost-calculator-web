import type { APIRoute } from 'astro';
import { paths } from '../content/site';

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://example.com');
  const urls = Object.values(paths).map(path => `  <url><loc>${new URL(path, origin).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
