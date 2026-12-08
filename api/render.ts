import type { IncomingMessage, ServerResponse } from 'node:http';
import { getHtmlTemplate, renderPublicPageHtml } from '../server/publicRenderer.ts';

export default async function handler(req: any, res: any) {
  try {
    const rawRoute =
      (typeof req.query?.route === 'string' && req.query.route.trim()) ||
      (typeof req.url === 'string' && req.url.includes('route=')
        ? new URL(req.url, 'http://localhost').searchParams.get('route')
        : req.url) ||
      '/';

    const template = getHtmlTemplate();
    const { html, statusCode } = await renderPublicPageHtml(template, rawRoute);

    res.statusCode = statusCode || 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
    );
    if (typeof res.send === 'function') {
      res.send(html);
    } else {
      res.end(html);
    }
  } catch (err) {
    console.error('Unhandled render error in api/render function:', err);
    const fallbackTemplate = getHtmlTemplate();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (typeof res.send === 'function') {
      res.send(fallbackTemplate);
    } else {
      res.end(fallbackTemplate);
    }
  }
}
