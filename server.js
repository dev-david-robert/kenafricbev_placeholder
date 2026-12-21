import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

const productRoutes = ['burst', 'refresh', 'cola-boost'];

for (const product of productRoutes) {
  app.use(
    `/${product}`,
    express.static(path.join(__dirname, product), {
      dotfiles: 'ignore',
      index: 'index.html',
      redirect: true,
    })
  );
}

app.get('/', (_req, res) => {
  res.redirect(302, '/burst/');
});

app.use((_req, res) => {
  res.status(404).type('text/plain').send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
