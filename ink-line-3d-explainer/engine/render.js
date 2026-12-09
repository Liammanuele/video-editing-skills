// usage (run inside WORK after build.py):
//   node render.js preview out_dir t1 t2 ...   still frames (JPEG) at the given seconds; "auto" = middle of every scene
//   node render.js video out.mp4 startFrame endFrame   30 fps chunk, piped to ffmpeg/libx264
//   node render.js cover out.jpg [t]           cover from COVER in scenes.js (t defaults to COVER.t)
let pw;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright','/usr/local/lib/node_modules/playwright','/usr/lib/node_modules/playwright']){try{pw=require(p);break;}catch(e){}}
if(!pw){console.error('playwright not found: npm i -g playwright && npx playwright install chromium');process.exit(1);}
const {chromium}=pw;const {spawn}=require('child_process');const fs=require('fs');const path=require('path');const http=require('http');
const MIME={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.json':'application/json'};
(async()=>{
  // ES modules do not load from file://, so serve this folder over local http
  const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d);});});
  await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const [mode,out,...rest]=process.argv.slice(2);
  const b=await chromium.launch({args:(process.env.GPU || (process.platform === 'win32' && !process.env.CPU))?['--ignore-gpu-blocklist','--enable-gpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const pg=await b.newPage({viewport:{width:1080,height:1920}});let bad=0;
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('page:',m.text());});pg.on('pageerror',e=>{bad++;console.log('ERR',e.message);});
  await pg.goto(`http://127.0.0.1:${port}/index.html`);await pg.waitForFunction(()=>window.READY||window.ERR,null,{timeout:60000});await pg.evaluate(()=>window.READY);
  const grab=async(fn,t,q)=>{const d=await pg.evaluate(([fn,t,q])=>window[fn](t,q),[fn,t,q]);return Buffer.from(d.split(',')[1],'base64');};
  if(mode==='cover'){fs.writeFileSync(out,await grab('coverJPEG',rest.length?+rest[0]:null));console.log('cover',out);}
  else if(mode==='preview'){fs.mkdirSync(out,{recursive:true});let ts=rest;
    if(!ts.length||ts.includes('auto')){const st=await pg.evaluate(()=>window.SCENE_TIMES());ts=[...ts.filter(x=>x!=='auto'),...st.map(([a,b])=>((a+b)/2).toFixed(2))];}
    for(const t of ts){const t0=Date.now();fs.writeFileSync(`${out}/t${(+t).toFixed(2).padStart(6,'0')}.jpg`,await grab('frameJPEG',+t,0.9));console.log(t,Date.now()-t0,'ms');}}
  else if(mode==='video'){const s=+rest[0],e=+rest[1];
    const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r','30',out],{stdio:['pipe','inherit','inherit']});
    for(let f=s;f<e;f++){const buf=await grab('frameJPEG',f/30,0.95);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%60==0)console.log(out,f);}
    ff.stdin.end();await new Promise(r=>ff.on('close',r));}
  else console.log('unknown mode',mode);
  await b.close();srv.close();if(bad)process.exitCode=2;
})();
