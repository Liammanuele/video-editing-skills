// node labrun.js out_dir name '{json args}' [name2 '{..}' ...]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => console.log('[pg]', m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/lab.html`); await p.waitForFunction(() => window.ok, null, { timeout: 60000 }); await p.evaluate(() => window.ready);
  const [out, ...rest] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  for (let i = 0; i < rest.length; i += 2) { const t0 = Date.now(); const d = await p.evaluate(([n, a]) => lab(n, JSON.parse(a)), [rest[i], rest[i + 1]]); const fn = `${out}/${i / 2}_${rest[i]}.jpg`; fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64')); console.log(fn, Date.now() - t0, 'ms'); }
  await b.close(); srv.close();
})();
