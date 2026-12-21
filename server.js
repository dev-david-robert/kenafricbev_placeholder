import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const distDir = path.join(__dirname, 'dist');
const distIndex = path.join(distDir, 'index.html');

const UNIFIED_ROUTES = [
  '/',
  '/burst',
  '/burst/',
  '/cola-boost',
  '/cola-boost/',
  '/refresh',
  '/refresh/',
  '/power',
  '/power/',
  '/recharge',
  '/recharge/',
  '/original',
  '/original/',
];

async function startServer() {
  if (isProd && fs.existsSync(distIndex)) {
    app.use(express.static(distDir, { dotfiles: 'ignore', index: false }));

    for (const route of UNIFIED_ROUTES) {
      app.get(route, (_req, res) => {
        res.sendFile(distIndex);
      });
    }

    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        if (url.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        const templatePath = path.join(__dirname, 'index.html');
        const template = fs.readFileSync(templatePath, 'utf-8');
        const html = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
