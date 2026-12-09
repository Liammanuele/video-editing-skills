// node engine/render.js <project> out.mp4 startFrame endFrame
// node engine/render.js <project> --stills 1,5,9 outdir      (JPEG stills + timeline.json)
// node engine/render.js <project> --info                       (prints duration + shot list as JSON)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
(async () => {
  const proj = path.resolve(process.argv[2]);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.error('PAGEERR', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'index.html') + '?p=' + encodeURIComponent(proj));
  await pg.waitForFunction(() => typeof renderFrame === 'function');
  await pg.evaluate(async () => { await Promise.all([document.fonts.load('700 40px Mali'), document.fonts.load('40px Trirong'), document.fonts.load('40px Sarabun')]); });
  const grab = async t => { const d = await pg.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
  const mode = process.argv[3];
  if (mode === '--info') { console.log(JSON.stringify(await pg.evaluate(() => ({ dur: DUR, shots: TIMELINE })))); await b.close(); return; }
  if (mode === '--stills') { const dir = process.argv[5]; fs.mkdirSync(dir, { recursive: true });
    for (const t of process.argv[4].split(',').map(Number)) fs.writeFileSync(`${dir}/t${t.toFixed(2)}.jpg`, await grab(t));
    fs.writeFileSync(`${dir}/timeline.json`, JSON.stringify(await pg.evaluate(() => TIMELINE), null, 1)); await b.close(); return; }
  const [out, f0, f1] = [mode, +process.argv[4], +process.argv[5]];
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) { const buf = await grab(f / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log(path.basename(out), f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
