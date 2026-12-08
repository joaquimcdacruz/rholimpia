import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/apiApp.ts';
import { renderPublicPageHtml } from './server/publicRenderer.ts';

const SKIP_SSR_EXT_REGEX =
  /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|json|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|xml|txt|webmanifest)$/i;

async function startServer() {
  const app = createApiApp();
  const PORT = 3000;

  // Vite middleware in development, static assets + SSR pre-render in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      if (req.method !== 'GET') return next();
      const pathname = (req.path || '/').toLowerCase();
      if (
        pathname.startsWith('/api/') ||
        pathname.startsWith('/@') ||
        pathname.startsWith('/src/') ||
        pathname.startsWith('/node_modules/') ||
        pathname.startsWith('/assets/') ||
        SKIP_SSR_EXT_REGEX.test(pathname)
      ) {
        return next();
      }
      const accept = String(req.headers.accept || '');
      if (!accept.includes('text/html') && !accept.includes('*/*')) {
        return next();
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const { html, statusCode } = await renderPublicPageHtml(transformed, req.originalUrl);
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    const distTemplatePath = path.join(distPath, 'index.html');
    const distTemplate = fs.existsSync(distTemplatePath)
      ? fs.readFileSync(distTemplatePath, 'utf8')
      : '';

    app.use(express.static(distPath, { index: false }));
    app.get('*', async (req, res) => {
      try {
        if (!distTemplate) {
          res.sendFile(distTemplatePath);
          return;
        }
        const { html, statusCode } = await renderPublicPageHtml(distTemplate, req.originalUrl);
        res
          .status(statusCode)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=30, s-maxage=120, stale-while-revalidate=300',
          })
          .end(html);
      } catch {
        res.sendFile(distTemplatePath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RH Olímpia server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
