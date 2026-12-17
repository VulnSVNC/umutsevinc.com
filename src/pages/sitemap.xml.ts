import type { APIContext } from 'astro';
import cves from '../data/cves.json';
import { slugOf } from '../lib/cve';
import { readPosts, hasEnBody } from '../lib/posts';

export function GET({ site }: APIContext) {
  const base = String(site).replace(/\/$/, '');
  const posts = readPosts();
  const enPosts = posts.filter((p) => hasEnBody(p.slug));
  const urls = [
    '/',
    '/cve',
    '/yazilar',
    '/odullar',
    '/tr/hakkinda',
    '/en',
    '/en/cve',
    '/en/yazilar',
    '/en/odullar',
    '/en/about',
    ...cves.map((c) => `/cve/${slugOf(c.id)}`),
    ...cves.map((c) => `/en/cve/${slugOf(c.id)}`),
    ...posts.map((p) => `/yazilar/${p.slug}`),
    ...enPosts.map((p) => `/en/yazilar/${p.slug}`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u === '/' ? '/' : u}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
