// node tools/cover.js PROJECT_DIR   -> build/letterbox.png (9:16 bars), final/ปก 16x9.jpg, final/ปก 9x16.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const P = path.resolve(process.argv[2]), E = path.resolve(__dirname, '../engine'); const J = JSON.parse(fs.readFileSync(P + '/project.json', 'utf8')); const C = J.cover || {};
  fs.mkdirSync(P + '/final', { recursive: true });
  const css = `@font-face{font-family:K;src:url(file://${E}/fonts/Kanit-Bold.ttf)}@font-face{font-family:P;src:url(file://${E}/fonts/Prompt-SemiBold.ttf)}body{margin:0;position:relative;font-family:K;color:#fff;overflow:hidden;background:#000}.t{position:absolute;left:0;right:0;text-align:center}`;
  const bg = 'file://' + P + '/build/cover_bg.jpg';
  const shots = [
    ['letterbox.html', 1080, 1920, P + '/build/letterbox.png', `<div class=t style="top:300px;font-size:84px">${J.top || ''}</div><div class=t style="top:1540px;font-size:84px">${J.bottom || ''}</div>`],
    ['c916.html', 1080, 1920, P + `/final/ปก 9x16.jpg`, `<img src="${bg}" style="position:absolute;top:656px;left:0;width:1080px"><div class=t style="top:250px;font-size:110px;line-height:1.15">${C.line1 || ''}<br>${C.line2 || ''}</div><div class=t style="top:1330px;font-size:150px;color:#e8e8ec;text-shadow:0 0 30px rgba(200,20,25,.95)">${C.big || ''}</div><div class=t style="top:1560px;font-size:64px;font-family:P">${J.bottom || ''}</div>`],
    ['c169.html', 1920, 1080, P + `/final/ปก 16x9.jpg`, `<img src="${bg}" style="position:absolute;inset:0;width:1920px"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.85) 0%,rgba(0,0,0,.55) 40%,rgba(0,0,0,0) 70%)"></div><div style="position:absolute;left:90px;top:250px;font-size:96px;line-height:1.1">${C.line1 || ''}<br>${C.line2 || ''}</div><div style="position:absolute;left:90px;top:520px;font-size:170px;color:#ececf0;text-shadow:0 0 34px rgba(200,20,25,.95)">${C.big || ''}</div><div style="position:absolute;left:96px;top:780px;font-size:48px;font-family:P;color:#e6dfd6">${C.quote || ''}</div>`],
  ];
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [f, w, h, out, body] of shots) {
    const pg = await br.newPage({ viewport: { width: w, height: h } }); fs.writeFileSync(P + '/build/' + f, `<meta charset=utf-8><style>${css}body{width:${w}px;height:${h}px}</style>${body}`);
    await pg.goto('file://' + P + '/build/' + f); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
    await pg.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 92 }) }); await pg.close();
  }
  await br.close(); console.log('covers ok');
})();
