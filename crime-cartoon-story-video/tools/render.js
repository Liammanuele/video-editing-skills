// node tools/render.js PROJECT_DIR video out.mp4 startFrame endFrame
// node tools/render.js PROJECT_DIR stills OUTDIR f1,f2,...   [--nosub]
const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const args = process.argv.slice(2).filter(a => !a.startsWith('--')); const nosub = process.argv.includes('--nosub');
  const [proj, mode, out, a, b] = args; const P = path.resolve(proj), E = path.resolve(__dirname, '../engine');
  const font = (fam, file, w) => `@font-face{font-family:${fam};src:url(file://${E}/fonts/${file})${w ? `;font-weight:${w}` : ''}}`;
  const html = `<!doctype html><meta charset=utf-8><style>${font('Prompt', 'Prompt-Regular.ttf', 400)}${font('Prompt', 'Prompt-Medium.ttf', 500)}${font('Prompt', 'Prompt-SemiBold.ttf', 600)}${font('Prompt', 'Prompt-Bold.ttf', 700)}${font('Kanit', 'Kanit-Bold.ttf', 700)}${font('Kanit', 'Kanit-SemiBold.ttf', 600)}${font('Itim', 'Itim-Regular.ttf')}${font('Cinzel', 'Cinzel.ttf')}body{margin:0;background:#000}</style>
<canvas id=cv width=1920 height=1080></canvas><script>window.NOSUB=${nosub}</script>
${['lib.js', 'sets.js', 'ui.js'].map(f => `<script src="file://${E}/${f}"></script>`).join('')}
<script src="file://${P}/build/env.js"></script><script src="file://${P}/episode.js"></script><script src="file://${E}/main.js"></script>`;
  fs.mkdirSync(P + '/build', { recursive: true }); fs.writeFileSync(P + '/build/page.html', html);
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + P + '/build/page.html'); await pg.evaluate(() => window.ready);
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const f of a.split(',').map(Number)) { const d = await pg.evaluate(f => renderFrame(f), f); fs.writeFileSync(`${out}/f${String(f).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  } else if (mode === 'frames') { console.log(await pg.evaluate(() => Math.round(window.DUR * 30))); }
  else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = +a; f < +b; f++) { const d = await pg.evaluate(f => renderFrame(f), f); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await br.close();
})();
