// node render.js stills <out_dir> <t1> <t2> ...      -> out_dir/t<sec>.jpg (full frames incl. UI + captions)
// node render.js video <out.mp4> <startFrame> <endFrame>  (30 fps, crf 17, video only; endFrame exclusive)
// node render.js cover <out.jpg>                      -> cover from COVER in story/shots.js
// node render.js review <out_dir> [pos=0.6]           -> one still per shot
// SHOTS=./templates/shots-starter.js node render.js …  renders another story file
// GPU=1 node render.js …   uses the real GPU (Mac/PC with a graphics card) instead of the SwiftShader CPU renderer
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs'); const http = require('http');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const [mode, out, ...rest] = process.argv.slice(2);
  const args = (process.env.GPU || (process.platform === 'win32' && !process.env.CPU)) ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const b = await chromium.launch({ args, headless: true });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[pg]', m.text().slice(0, 300)); else console.log('[pg]', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${port}/index.html${process.env.SHOTS ? '?shots=' + process.env.SHOTS : ''}`); await p.waitForFunction(() => window.ready && window.frame, null, { timeout: 120000 }); await p.evaluate(() => window.ready);
  if (mode === 'cover') { const d = await p.evaluate(() => cover()); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); }
  else if (mode === 'review') {      // one still per shot at <pos> (0-1) of its length
    fs.mkdirSync(out, { recursive: true }); const pos = +(rest[0] ?? .6); const ts = await p.evaluate(() => window.SHOTT);
    for (const [a, z] of ts) { const t = +(a + (z - a) * pos).toFixed(2); const d = await p.evaluate(t => frame(+t), t); fs.writeFileSync(`${out}/t${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
    console.log(ts.length, 'shots');
  }
  else if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const t of rest) { const t0 = Date.now(); const d = await p.evaluate(t => frame(+t), t); fs.writeFileSync(`${out}/t${(+t).toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); console.log('t', t, Date.now() - t0, 'ms'); }
  } else {
    const [a, z] = rest.map(Number);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    let T = Date.now();
    for (let f = a; f < z; f++) { const d = await p.evaluate(t => frame(t), f / 30); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if ((f - a) % 30 === 29) console.log(out, f, ((Date.now() - T) / (f - a + 1) | 0) + 'ms/f'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
})();
