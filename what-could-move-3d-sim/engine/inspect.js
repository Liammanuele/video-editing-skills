const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 800 } }); p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error('[pg]', m.text().slice(0, 200)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/inspect.html`); await p.waitForFunction(() => window.ok, null, { timeout: 60000 });
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null; for (const f of process.argv.slice(3)) {
    try { const d = await p.evaluate(u => insp(u[0], u[1]), [f, only]); const n = path.basename(f, '.glb') + (only ? '_' + only.join('+') : '');
      for (const k of ['v0', 'v1', 'v2']) { fs.writeFileSync(`${out}/${n}_${k}.jpg`, Buffer.from(d[k].split(',')[1], 'base64')); delete d[k]; }
      fs.writeFileSync(`${out}/${n}.json`, JSON.stringify(d, null, 1)); console.log(n, JSON.stringify({ size: d.size, tris: d.tris, meshes: d.meshes, skinned: d.skinned, anims: d.anims }));
    } catch (e) { console.log('FAIL', f, e.message.slice(0, 200)); }
  }
  await b.close(); srv.close();
})();
