// node snap.js <page.html> <out.jpg> [arg]  -> evaluates window.draw(arg) and saves the canvas
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const [page, out, arg] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => console.log('[pg]', m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${page}`); await p.waitForFunction(() => window.draw, null, { timeout: 60000 });
  const d = await p.evaluate(a => window.draw(a), arg || ''); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); srv.close();
})();
