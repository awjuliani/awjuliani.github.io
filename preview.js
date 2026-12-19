import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('_site');
const port = Number(process.env.PORT || 4000);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.xml': 'application/xml', '.pdf': 'application/pdf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg'
};

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + sep)) throw new Error('Outside preview');
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain' });
    response.end(body);
  } catch (error) {
    if (error.code === 'EISDIR') {
      response.writeHead(301, { Location: request.url.split('?')[0] + '/' });
      response.end();
    } else {
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(await readFile('_site/404.html').catch(() => 'Run npm run build first.'));
    }
  }
}).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port + '/'));
