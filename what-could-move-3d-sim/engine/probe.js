const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/inspect.html`); await p.waitForFunction(() => window.ok);
  const d = await p.evaluate(u => probe(u), process.argv[2]); for (const m of d) console.log(JSON.stringify(m)); await b.close(); srv.close();
})();
