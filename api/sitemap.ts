import { generateSitemapXml } from '../server/sitemap.ts';

export default async function handler(req: any, res: any) {
  try {
    const force = req.query?.refresh === '1';
    const xml = await generateSitemapXml(undefined, force);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      force ? 'no-store' : 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
    );
    if (typeof res.send === 'function') {
      res.send(xml);
    } else {
      res.end(xml);
    }
  } catch (err) {
    console.error('Unhandled sitemap error in api/sitemap function:', err);
    const basicXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://rholimpia.com.br/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>
  <url><loc>https://rholimpia.com.br/vagas</loc><changefreq>hourly</changefreq><priority>0.9</priority></url>
  <url><loc>https://rholimpia.com.br/empresas</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
  <url><loc>https://rholimpia.com.br/blog</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
</urlset>`;
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    if (typeof res.send === 'function') {
      res.send(basicXml);
    } else {
      res.end(basicXml);
    }
  }
}
