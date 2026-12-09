// Render the three.js episode headless (Playwright Chromium + SwiftShader, or the Mac GPU).
// usage (run inside a project folder that has engine/):
//   node render.js stills 1.5,9.8,22         -> out/still_<t>.jpg   (NOCAP=1 hides captions, for covers)
//   node render.js video out/video.mp4 [fps] [t0] [t1]
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve('engine');fs.mkdirSync('out',{recursive:true});
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
(async()=>{const port=srv.address().port;
const args=process.platform==='darwin'?[]:(process.platform==='win32'&&!process.env.CPU)?['--ignore-gpu-blocklist','--enable-gpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const b=await chromium.launch({args});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/index.html`);await p.waitForFunction('window.READY===true',null,{timeout:120000});
const END=await p.evaluate('window.END');const mode=process.argv[2];
if(mode==='stills'){if(process.env.NOCAP)await p.evaluate('window.NOCAP=true');
  for(const t of process.argv[3].split(',')){const d=await p.evaluate(t=>window.renderFrame(t),+t);fs.writeFileSync(`out/still_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}}
else{const fps=+(process.argv[4]||30),t0=+(process.argv[5]||0),t1=+(process.argv[6]||END);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',process.argv[3]],{stdio:['pipe','inherit','inherit']});
  const n=Math.round((t1-t0)*fps);const st=Date.now();
  for(let i=0;i<n;i++){const d=await p.evaluate(t=>window.renderFrame(t),t0+i/fps);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log(`frame ${i}/${n}  ${((Date.now()-st)/1000).toFixed(0)}s`);}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();srv.close();})();
