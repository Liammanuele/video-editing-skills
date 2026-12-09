// Example: "ใครตัดสายอินเทอร์เน็ตโลก?" (undersea cables, 64 s). One scene() per shot; S(i) = start time of script line i.
const SNAP=2.3;   // hook: moment the cable snaps
const COVER={t:29.2,l1:'ใครตัดสาย',l2:'อินเทอร์เน็ตโลก?',sub:'ปริศนาใต้ทะเลลึก ที่เกิดขึ้นปีละกว่าร้อยครั้ง'};
// HOOK: deep cable carrying red light, yanked by something unseen, snaps -> flat burst, sediment puffs, blackout
scene(0,HOOK,()=>{const U=makeUnder(11,{near:3,far:30,center:[0,-12],snowBox:[-8,-2,-25,8,6,9],amp:0.6,strands:300,stalks:120,avoid:(x,z,s)=>Math.abs(x-0.5)<3.5+s&&z>-22&&z<14});const sc=U.sc;
  const P0=bedPath(U.h,[[0.7,14],[0.35,5],[-0.1,-4],[0.25,-16],[-0.4,-40]],260,0.13);const cab=makeSnapCable(sc,P0,0.13,56);const c0=new THREE.CatmullRomCurve3(P0);const LEN=c0.getLength();
  let ci=0,best=1e9;P0.forEach((p,i)=>{const d=Math.abs(p.z+2.6);if(d<best){best=d;ci=i;}});
  const pul=makePulses(sc,4,0.9);const ch=makeChain(sc,60,0.17);
  const cam=newCam(36);const dir=V3(1.0,1.6,-0.2).normalize();
  return {frame(t){U.update(t);
    const st=cab.update(t,{ci,w:16,dir,mag:2.6,pullStart:SNAP-0.5,snapT:SNAP});
    const bp=P0[ci];const pullA=eio(seg(t,SNAP-0.55,SNAP));
    ch.m.visible=t>SNAP-0.75&&t<SNAP+0.25;const top=V3(bp.x+6,bp.y+13,bp.z-9);const hookP=t<SNAP?st.brk.clone().add(V3(0,0.15,0)):V3(bp.x+lerp(1.5,6,seg(t,SNAP,SNAP+0.25)),bp.y+lerp(2.6,8,seg(t,SNAP,SNAP+0.25)),bp.z-1);
    ch.update(top,t<SNAP-0.55?top.clone().lerp(hookP,seg(t,SNAP-0.75,SNAP-0.55)):hookP,0.05);
    pul.update(cab.mat,st.whole||c0,t,-9.5,t<SNAP?1:0,LEN);
    const p=V3(lerp(2.6,2.1,eio(seg(t,0,SNAP))),U.h(2,4)+lerp(1.5,1.2,seg(t,0,SNAP)),lerp(8.5,5.0,eio(seg(t,0,SNAP)))).add(hand(t,0.6)).add(shake(t,SNAP,0.12));
    look(cam,p,V3(-0.05,bp.y+0.25+pullA*0.4,bp.z-4),Math.sin(t*0.4)*0.01);
    const bpS=bp.clone();
    FXQ.push(t=>{const[x,y]=proj(bpS.clone().add(V3(0,0.3,0)),cam);if(t>=SNAP){const a=t-SNAP;puffs(x+30,y-40-a*60,150+a*120,31,{n:14,fill:'#2c2722',a:clamp(1-(a-0.4)/0.4),lw:2.2,rise:0.4});boom(x,y,230,a,5);zaps(x,y,260,a,9);}});
    UIQ.push(t=>{black(1-seg(t,0,0.8));flash(t,SNAP,0.25,'241,232,212',0.6);black(seg(t,2.85,3.15));
      const ta=seg(t,3.0,3.15)*(1-seg(t,3.45,HOOK));if(ta>0){reset();ctx.globalAlpha=ta;ctx.textAlign='center';ctx.font='46px MO';ctx.fillStyle='rgba(237,233,219,0.9)';ctx.fillText('สัญญาณขาดหาย',W/2+22,H*0.47);ctx.fillStyle=Math.floor(t*6)%2?'#E0573F':'rgba(224,87,63,0.3)';ctx.beginPath();ctx.arc(W/2-190,H*0.47-14,11,0,7);ctx.fill();reset();}});
    return{sc,cam};}};});
// A: night coast under a striped sky, phone -> satellite -> whip down into the water
scene(HOOK,S(2)+0.55,()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x34312b),120,900);
  dome(sc,{top:0x1c1b17,hor:0x37342d,low:0x141310,band:0xd8d1c1,bandW:0.008,sunR:0.024,sunDir:V3(0.26,0.17,-1),stripe:9,stripeA:0.4});
  const sea=dashPlane(sc,{col:0x141310,dash:0xd9d3c4,cell:2.4,len:0.6,thick:0.1,a:0.8,drift:0.5,flick:0.4,dens:0.5});
  const r=rng(31);for(let i=0;i<70;i++){const x=-260+r()*440,z=-330-r()*80,w=5+r()*12,hh=4+Math.pow(r(),2)*48,d=5+r()*9;const b=IM(new THREE.BoxGeometry(w,hh,d),{col:0x1b1a16,shade:0.25,ow:1.2,ola:0.7,edges:true,ea:0.55,ew:1.1});b.position.set(x,hh/2-0.5,z);sc.add(b);}
  const lp=[];for(let i=0;i<260;i++)lp.push(-250+r()*420,2+r()*30,-322-r()*4);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));sc.add(new THREE.Points(lg,new THREE.PointsMaterial({size:1.2,map:DISC,color:0xe9e1cc,transparent:true,opacity:0.7,depthWrite:false})));
  const ph=makePhone();ph.g.position.set(0,6.2,-9);sc.add(ph.g);
  const sat=new THREE.Group();sat.add(IM(new THREE.BoxGeometry(1.4,1.4,2),{col:0x2a2722,edges:true,ea:0.9}));for(const s of[-1,1]){const pn=IM(new THREE.BoxGeometry(4,0.06,1.6),{col:0x24211d,slice:0.5,axis:V3(1,0,0),sliceA:0.6,edges:true});pn.position.x=s*2.8;sat.add(pn);}sat.scale.setScalar(2.6);sc.add(sat);
  const cam=newCam(38);
  return {frame(t){sea.userData.u.uTime.value=t;
    const k0=seg(t,HOOK,S(1));ph.g.rotation.set(-0.08+Math.sin(t*0.8)*0.04,0.25+Math.sin(t*0.5)*0.12-k0*0.25,0.05);ph.g.position.y=6.2+Math.sin(t*1.1)*0.08;
    ph.draw((x,w,h)=>drawWifi(x,w,h,t,t<S(2)));
    sat.position.set(lerp(-22,22,seg(t,S(1)-0.5,S(2)+0.5)),58,-46);sat.rotation.set(0.4,t*0.2,0.3);
    const up=eio(seg(t,S(1)-0.1,S(1)+0.9)),dn=eio(seg(t,S(2)-0.05,S(2)+0.5));
    const p=V3(lerp(-4.2,-2.6,eio(k0)),lerp(7.6,5.8,up)-dn*5.2,lerp(13.5,10.5,eio(k0))-dn*3).add(hand(t,1));
    let tg=V3(0,6.2,-9);tg=tg.lerp(sat.position.clone(),up*0.85);tg=tg.lerp(V3(0,-6,-14),dn);look(cam,p,tg,0);
    UIQ.push(t=>{label3(t,S(1)+0.4,cam,sat.position,'ไม่ใช่ดาวเทียม',150,S(2));flash(t,S(2)+0.45,0.3,'241,232,212',0.7);});
    return{sc,cam};}};});
// B: descend under the dashed surface to the floor, three cables carrying red light
scene(S(2)+0.55,S(5),()=>{const U=makeUnder(23,{center:[0,-25],near:6,far:70,snowBox:[-20,-2,-50,20,24,15]});const sc=U.sc;
  const surf=dashPlane(sc,{y:30,col:0x3b3730,dash:0xe9e4d6,cell:1.6,len:0.7,thick:0.07,a:0.7,drift:0.25,flick:0.5,dens:0.55});
  const paths=[[[-30,8],[-8,-6],[6,-24],[20,-60]],[[-30,-2],[-10,-12],[2,-30],[4,-70]],[[30,6],[10,-8],[-2,-28],[-18,-64]]];
  const cabs=paths.map((c,i)=>{const r=i?0.1:0.14;const P0=bedPath(U.h,c,300,r);const cv=new THREE.CatmullRomCurve3(P0);const len=cv.getLength();const m=cableMesh(P0,r,len);sc.add(m);return {cv,m,len};});
  const pul=cabs.map(()=>makePulses(sc,4,0.8));
  const br=rng(5);const bub=[];for(let i=0;i<120;i++)bub.push([(br()-.5)*8,br()*6,(br()-.5)*8,br()]);const bpos=new Float32Array(bub.length*3);const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bpos,3));
  const bp=new THREE.Points(bg,new THREE.PointsMaterial({size:0.2,map:DISC,color:0xe9e4d6,transparent:true,depthWrite:false}));bp.frustumCulled=false;sc.add(bp);
  const cam=newCam(38);const t0=S(2)+0.55;
  return {frame(t){U.update(t);surf.userData.u.uTime.value=t;
    pul.forEach((p,i)=>p.update(cabs[i].m.material,cabs[i].cv,t+i,7+i*1.5,1,cabs[i].len));
    const age=t-t0;bub.forEach((b,i)=>{bpos[i*3]=b[0]+Math.sin(age*3+i)*0.2;bpos[i*3+1]=24-age*3+b[1]+age*age*(2+b[3]*3);bpos[i*3+2]=b[2]-2;});bg.attributes.position.needsUpdate=true;bp.material.opacity=clamp(1-age/2);
    const d=eio(seg(t,t0,S(3)+0.4)),tr=eio(seg(t,S(3),S(5)));
    const p=V3(lerp(0,-3,d)+tr*7,lerp(24,U.h(-2,0)+3.2,d)+tr*0.6,lerp(2,6,d)-tr*4).add(hand(t,1.2));
    look(cam,p,V3(lerp(0,-2,d)+tr*7,lerp(10,U.h(0,-10)+0.5,d),lerp(-10,-12,d)-tr*6),Math.sin(t*0.3)*0.02);
    FXQ.push(t=>bokeh(t,3,5,0.08));
    UIQ.push(t=>{flash(t,t0-0.02,0.5,'241,232,212',0.6);card(t,S(3)+0.2,S(5)+0.05,70,170,{title:'สัดส่วนข้อมูลระหว่างประเทศ',big:'≈ 99%',sub:'วิ่งผ่านสายเคเบิลใต้น้ำ',src:'TeleGeography'});label3(t,S(4)+0.3,cam,cabs[0].cv.getPointAt(0.42),'สายเคเบิลใต้น้ำ',-90);});
    return{sc,cam};}};});
// C1: hero cutaway of a deep-sea cable next to a garden hose (sepia, soft key light, like the nest close-up)
scene(S(5),S(7),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x15130f),16,46);dome(sc,{top:0x2a2620,hor:0x1b1915,low:0x0f0e0b,stripeA:0.05,bandA:0,stripe:10});
  const G=new THREE.Group();sc.add(G);const cylX=(r,x0,x1,o,sg=48,y=0,z=0)=>{const m=IM(new THREE.CylinderGeometry(r,r,x1-x0,sg),o);m.rotation.z=Math.PI/2;m.position.set((x0+x1)/2,y,z);G.add(m);return m;};
  const hero=(col,o={})=>({col,shade:0.75,spec:o.spec??0.22,...o});
  cylX(1.0,-16,0,hero(0x8a8272,{slice:0.55,axis:V3(0,1,0),sliceA:0.22,ow:2}));
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;cylX(0.085,-16,1.4,hero(0x6c665b,{spec:0.5,ow:1,ola:0.55}),10,Math.cos(a)*0.86,Math.sin(a)*0.86);}
  cylX(0.66,-16,2.5,hero(0x7a6450,{spec:0.45,ow:1.4}));cylX(0.36,-16,3.5,hero(0x9a9486,{spec:0.5,ow:1.3}));
  const tips=[];const tipPos=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const y=i?Math.cos(a)*0.18:0,z=i?Math.sin(a)*0.18:0;const red=i===3;cylX(0.045,-16,5.2,hero(red?P.red:0xd9d2c1,{spec:0.3,shade:0.5,ow:0.9,ola:0.7}),12,y,z);
    const tp=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:new THREE.Color(red?P.red2:0xfff4e0),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));tp.scale.setScalar(0.22);tp.position.set(5.22,y,z);G.add(tp);tips.push(tp);}
  const hy=-2.7;cylX(0.95,-16,0.6,hero(0x55504a,{slice:0.16,axis:V3(0,1,0),sliceA:0.3,ow:2}),48,hy);const hole=new THREE.Mesh(new THREE.CircleGeometry(0.7,40),new THREE.MeshBasicMaterial({color:0x0a0908}));hole.rotation.y=Math.PI/2;hole.position.set(0.61,hy,0);G.add(hole);
  const hair=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(2.6,0.75,1.3),V3(4.2,0.42,0.6),V3(5.4,0.32,-0.2),V3(7.2,0.55,-1.2)]),80,0.03,8,false),ink({col:0x3d342b,shade:0.5}));outline(hair,{w:1.2});G.add(hair);
  const cam=newCam(36);
  return {vig:0.55,frame(t){const k=seg(t,S(5),S(6)),z=eio(seg(t,S(6)-0.3,S(6)+1.3));
    G.rotation.y=-0.55+k*0.18;G.rotation.x=0.05;hair.visible=t>S(6)+0.5;
    G.updateMatrixWorld();const tip=tips[0].getWorldPosition(V3(0,0,0)),cw=V3(-6,1.0,0).applyMatrix4(G.matrixWorld),hw=V3(-5,hy-0.95,0).applyMatrix4(G.matrixWorld);
    tips.forEach((s,i)=>s.material.opacity=0.7+0.3*Math.sin(t*6+i));
    const p0=V3(lerp(6,4.5,k),lerp(2.6,2.0,k),lerp(10.5,9.5,k)),p1=tip.clone().add(V3(1.0,0.55,2.4));const t0=V3(0.5,-1.0,0),t1=tip.clone().add(V3(-0.6,-0.15,0));
    look(cam,p0.clone().lerp(p1,z).add(hand(t,0.6*(1-z*0.7))),t0.clone().lerp(t1,z));
    FXQ.push(t=>bokeh(t,11,4,0.06));
    UIQ.push(t=>{if(t<S(6)+0.2){label3(t,S(5)+0.4,cam,cw,'สายเคเบิลน้ำลึก ≈ 17 มม.',-80,S(6)+0.2);label3(t,S(5)+0.9,cam,hw,'สายยางรดน้ำ',90,S(6)+0.2);}
      else{label3(t,S(6)+0.7,cam,tip,'แกนใยแก้ว ≈ 0.009 มม.',-150);label(t,S(6)+1.1,540,420,'เส้นผม ≈ 0.07 มม.');}});
    return{sc,cam};}};});
// C2: inside the glass - one big diagonal fibre drawn as two cream lines, red light streaking through ("light, inside glass")
scene(S(7),S(8),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x141310),10,40);dome(sc,{top:0x191814,hor:0x161511,low:0x141310,stripeA:0.08,stripeLow:0.08,bandA:0,stripe:10});
  const G=new THREE.Group();G.rotation.z=0.6;sc.add(G);const fib=[];
  [[0,0,0.62,1],[-2.6,-6,0.62,0.5],[3.4,-11,0.62,0.32]].forEach(([y,z,r,a],i)=>{const Lh=60;
    const fill=new THREE.Mesh(new THREE.PlaneGeometry(Lh*2,r*2),new THREE.MeshBasicMaterial({color:0x2c2924,transparent:true,opacity:0.85*a,depthWrite:false,fog:true}));fill.position.set(0,y,z);fill.renderOrder=1;G.add(fill);
    const core=new THREE.Mesh(new THREE.PlaneGeometry(Lh*2,r*0.5),new THREE.MeshBasicMaterial({color:0x221f1b,transparent:true,opacity:0.9*a,depthWrite:false,fog:true}));core.position.set(0,y,z+0.001);core.renderOrder=1;G.add(core);
    const ln=(yy,w,c,al)=>{const l=polyLines([[V3(-Lh,y+yy,z+0.002),V3(Lh,y+yy,z+0.002)]],w,c,al);l.renderOrder=2;G.add(l);return l;};
    ln(r,2.4,P.line,0.95*a);ln(-r,2.4,P.line,0.95*a);ln(r*0.25,1.1,P.line2,0.4*a);ln(-r*0.25,1.1,P.line2,0.4*a);ln(0,1.4,P.red,0.35*a);ln(r*0.7,1,P.line,0.18*a);
    const streaks=[];for(let k=0;k<3;k++){const st=line2(i?2.4:4.5,P.red2,a*0.999);st.renderOrder=3;G.add(st);const gl=[];for(let q=0;q<4;q++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:new THREE.Color(P.red2),transparent:true,opacity:0.35*a,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.setScalar(r*2.2);sp.renderOrder=4;G.add(sp);gl.push(sp);}streaks.push({st,gl,k});}
    fib.push({y,z,r,a,streaks,off:i*13});});
  const cam=newCam(40);
  return {vig:0.5,frame(t){const k=t-S(7);G.updateMatrixWorld();
    fib.forEach(f=>f.streaks.forEach(({st,gl,k:kk})=>{const x=((t*16+f.off+kk*15)%45)-22;st.userData.set([V3(x-5,f.y,f.z+0.003),V3(x,f.y,f.z+0.003)]);gl.forEach((sp,i)=>sp.position.set(x-0.4-i*1.3,f.y,f.z+0.004));}));
    look(cam,V3(-0.8+k*0.5,0.2,17-k*0.8).add(hand(t,0.4)),V3(k*0.5,0,0),0);
    UIQ.push(t=>{const pt=V3(0.6,0.62,0).applyMatrix4(G.matrixWorld);const[x,y]=proj(pt,cam);reset();ctx.globalAlpha=eo(seg(t,S(7)+0.35,S(7)+0.65));ctx.strokeStyle='rgba(237,233,219,0.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-120);ctx.stroke();reset();
      label(t,S(7)+0.35,x,y-140,'แสงในแก้ว ≈ 200,000 กม./วินาที',S(8)+0.1,{mono:true});slide(seg(t,S(8)-0.38,S(8)),C.paper);});
    return{sc,cam};}};});
// D: cream paper globe, cables draw on in red, then one ink line wraps the earth 35 times
const CABLES=[[[-74,40],[-50,45],[-20,50],[-5,50]],[[-75,38],[-40,40],[-10,43],[-8,43]],[[-80,26],[-60,10],[-38,-5],[-35,-8]],[[-38,-10],[-25,0],[-17,15],[-9,38]],[[-122,37],[-150,30],[-158,21]],[[-158,21],[-175,0],[160,-20],[151,-34]],[[-123,45],[-160,48],[170,42],[140,35]],[[140,35],[130,25],[115,10],[104,1]],[[104,1],[95,5],[80,6],[72,15],[58,22],[45,12],[38,22],[33,30]],[[33,31],[20,34],[5,38],[-5,36]],[[18,-34],[10,-20],[0,0],[-15,15],[-12,35]],[[32,-29],[45,-15],[55,0],[65,10],[72,18]],[[100,7],[98,12],[100.5,13.2]],[[115,-32],[100,-15],[104,1]],[[-70,-33],[-80,-10],[-80,5],[-79,9]],[[121,14],[125,25],[130,33]],[[-5,50],[5,58],[10,62]],[[100.5,13.2],[104,8],[110,5],[121,14]]];
scene(S(8),S(10),()=>{const sc=new THREE.Scene();dome(sc,{top:P.paper,hor:P.paper,low:P.paper,stripeA:0,bandA:0});
  const tex=canvasTex(2048,1024,(g,w,h)=>{g.fillStyle='#EAE4D6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(29,26,23,0.13)';g.lineWidth=1.5;for(let lo=-180;lo<=180;lo+=15){const x=(lo+180)/360*w;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let la=-75;la<=75;la+=15){const y=(90-la)/180*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    const land=new Path2D();LAND.forEach(pl=>{pl.forEach(([lo,la],i)=>{const x=(lo+180)/360*w,y=(90-la)/180*h;i?land.lineTo(x,y):land.moveTo(x,y);});land.closePath();});
    g.fillStyle='#D8D1C0';g.fill(land);g.save();g.clip(land);g.strokeStyle='rgba(29,26,23,0.22)';g.lineWidth=1.2;for(let k=-h;k<w;k+=9){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();}g.restore();
    g.strokeStyle='#2a2622';g.lineWidth=2.2;g.stroke(land);g.fillStyle='#C9402E';g.beginPath();g.arc((100.5+180)/360*w,(90-13.7)/180*h,7,0,7);g.fill();});tex.anisotropy=8;
  const globe=new THREE.Group();sc.add(globe);const gm=new THREE.Mesh(new THREE.SphereGeometry(10,96,64),new THREE.MeshBasicMaterial({map:tex}));globe.add(gm);outline(gm,{w:2.6,col:P.ink});
  const cm=new THREE.MeshBasicMaterial({color:P.red});const tubes=CABLES.map(c=>{const pts=[];for(let i=1;i<c.length;i++){const a=ll(...c[i-1],1),b=ll(...c[i],1);const n=30;for(let k=(i>1?1:0);k<=n;k++){const v=a.clone().lerp(b,k/n).normalize().multiplyScalar(10.05);pts.push(v);}}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length,0.05,6,false),cm);globe.add(m);return m;});
  const hp=[];const TURNS=35;for(let i=0;i<=TURNS*90;i++){const s=i/(TURNS*90);hp.push(ll(s*TURNS*360-180,-62+124*s,10.18));}const helix=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),hp.length,0.028,5,false),new THREE.MeshBasicMaterial({color:P.ink}));globe.add(helix);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(9,48),new THREE.MeshBasicMaterial({color:0x1d1a17,transparent:true,opacity:0.08,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-12.5;shadow.scale.set(1,0.35,1);sc.add(shadow);
  const cam=newCam(36);
  return {vig:0.12,grain:0.06,ink:true,frame(t){globe.rotation.y=-1.9+t*0.12;globe.rotation.x=0.35;
    tubes.forEach((m,i)=>{const f=eio(seg(t,S(8)+0.2+i*0.07,S(8)+1.2+i*0.07));const c=m.geometry.index.count;m.geometry.setDrawRange(0,Math.floor(f*c/6)*6);});
    const hf=eio(clamp(seg(t,S(9)-0.1,S(10)-0.2)));helix.geometry.setDrawRange(0,Math.floor(hf*helix.geometry.index.count/6)*6);
    const n=Math.round(hf*TURNS);const k=seg(t,S(8),S(10));
    look(cam,V3(lerp(-2,2,k),lerp(8,4,k),lerp(96,84,eio(k))).add(hand(t,0.6)),V3(0,-6.3,0));
    UIQ.push(t=>{card(t,S(8)+0.6,S(10),70,150,{title:'ความยาวสายใต้น้ำทั่วโลก',big:'≈ 1.4 ล้าน กม.',sub:'กว่า 500 ระบบ',src:'TeleGeography, 2024',w:520,bg:'#F7F3EA'});
      if(t>S(9)-0.1){const a=seg(t,S(9)-0.1,S(9)+0.2);reset();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='120px TB';ctx.fillStyle='#C9402E';ctx.fillText('× '+Math.max(1,n),W/2,1222);ctx.font='22px MO';ctx.fillStyle='rgba(29,26,23,0.7)';ctx.fillText('1.4 ล้าน กม. ÷ 40,075 กม. (เส้นรอบโลก) ≈ 35 รอบ',W/2,1262);reset();}
      slide(seg(t,S(10)-0.38,S(10)),'#161511');});
    return{sc,cam};}};});
// E: back to the broken cable (mystery): severed ends glow red, crane up over many fault marks, a submarine passes far away
scene(S(10),S(13),()=>{const U=makeUnder(41,{near:5,far:62,center:[0,-30],snowBox:[-25,-2,-60,25,22,15],avoid:(x,z,s)=>Math.abs(x)<9+s&&z>-16&&z<22});const sc=U.sc;
  const P0=bedPath(U.h,[[1,16],[0,4],[-0.6,-8],[1,-30],[-2,-60],[3,-95]],420,0.14);let ci=0,best=1e9;P0.forEach((p,i)=>{const d=Math.abs(p.z+2);if(d<best){best=d;ci=i;}});
  const cab=makeSnapCable(sc,P0,0.14,115);const st=cab.update(99,{ci,w:16,dir:V3(1,1.5,0).normalize(),mag:2.6,pullStart:0,snapT:90});cab.mat.uniforms.uPW.value=0.004;
  const gA=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:new THREE.Color(P.red2),transparent:true,opacity:0.45,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));const gB=gA.clone();gB.material=gA.material.clone();sc.add(gA,gB);gA.position.copy(st.endA);gB.position.copy(st.endB);
  const curve=new THREE.CatmullRomCurve3(P0);const rings=[];const r=rng(9);for(let i=0;i<14;i++){const u=0.2+r()*0.78;const p=curve.getPointAt(u);const m=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.05,8,40),new THREE.MeshBasicMaterial({color:P.red2}));m.position.copy(p);m.lookAt(p.clone().add(curve.getTangentAt(u)));sc.add(m);rings.push([m,i]);}
  const sub=makeSub();sub.scale.setScalar(1.3);sc.add(sub);const cam=newCam(38);const bp=P0[ci];
  return {frame(t){U.update(t);const fl=0.6+0.4*Math.abs(Math.sin(t*13))*(Math.sin(t*3.1)>0?1:0.3);gA.scale.setScalar(fl*0.9);gB.scale.setScalar(fl*0.7);
    const arr=cab.mat.uniforms.uPulse.value;arr[0]=1.0;arr[1]=0.0;
    const up=eio(seg(t,S(11)-0.2,S(12)+0.6));const orb=(t-S(10))*0.35;
    const p0=V3(bp.x+Math.sin(orb)*4,bp.y+1.3,bp.z+Math.cos(orb)*4+0.5),p1=V3(9,bp.y+17,bp.z+14);const tg0=bp.clone(),tg1=V3(0,bp.y,bp.z-30);
    look(cam,p0.lerp(p1,up).add(hand(t,1)),tg0.lerp(tg1,up));
    rings.forEach(([m,i])=>{const a=eo(seg(t,S(11)+i*(1.8/14),S(11)+i*(1.8/14)+0.3));m.visible=a>0;m.scale.setScalar(a*(1+0.15*Math.sin(t*4+i)));});
    sub.position.set(lerp(-45,35,seg(t,S(12)-0.3,S(13)+0.5)),bp.y+11,bp.z-40);sub.visible=t>S(12)-0.3;
    FXQ.push(t=>bokeh(t,21,5,0.07));
    UIQ.push(t=>{if(t>S(11))card(t,S(11)+0.1,S(13),70,170,{title:'สายเคเบิลใต้น้ำเสียหาย',big:'150–200',sub:'ครั้งต่อปี ทั่วโลก',src:'ICPC (International Cable Protection Committee)',w:610});
      if(t>S(12)+0.3)label3(t,S(12)+0.3,cam,sub.position,'การโจมตี? ส่วนน้อย',270);});
    return{sc,cam};}};});
// F: reveal - a ship's anchor dragged across the floor hooks and snaps the cable (ships are ink silhouettes on the dashed surface)
scene(S(13),S(14),()=>{const U=makeUnder(53,{near:5,far:60,center:[0,-10],snowBox:[-20,-2,-35,20,18,12],amp:0.7,avoid:(x,z,s)=>Math.abs(z+2.5)<3+s&&Math.abs(x)<14});const sc=U.sc;
  const surf=dashPlane(sc,{y:17,col:0x3b3730,dash:0xe9e4d6,cell:1.6,len:0.7,thick:0.07,a:0.7,drift:0.25,flick:0.5,dens:0.55});
  const P0=bedPath(U.h,[[0.5,14],[0,2],[0.4,-10],[-0.5,-30]],260,0.14);let ci=0,best=1e9;P0.forEach((p,i)=>{const d=Math.abs(p.z+2.5);if(d<best){best=d;ci=i;}});const bp=P0[ci];const c0=new THREE.CatmullRomCurve3(P0);const LEN=c0.getLength();
  const cab=makeSnapCable(sc,P0,0.14,LEN);const ship=makeShip('cargo',{sil:true});ship.scale.setScalar(0.7);sc.add(ship);const trawl=makeShip('trawler',{sil:true});trawl.scale.setScalar(0.45);sc.add(trawl);
  const ng=new THREE.ConeGeometry(4,14,14,5,true);const net=new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(ng,1)),lineMat(1.2,P.line,0.55));sc.add(net);
  const anc=makeAnchor();anc.scale.setScalar(1.1);sc.add(anc);const ch=makeChain(sc,70,0.2);
  const pul=makePulses(sc,3,0.8);const cam=newCam(40);const tS=S(14)-0.35;
  return {frame(t){U.update(t);surf.userData.u.uTime.value=t;
    const k=seg(t,S(13),tS);const ax=lerp(-12,bp.x,eio(clamp(k*1.25)))+(k>0.8?(k-0.8)*14:0);const az=bp.z-0.4;
    const st=cab.update(t,{ci,w:18,dir:V3(1,0.9,0).normalize(),mag:3.0,pullStart:S(13)+(tS-S(13))*0.72,snapT:tS});
    const aPos=t<tS?V3(ax,(k>0.72?st.brk.y+1.2:U.h(ax,az)+1.3),az):V3(bp.x+3+(t-tS)*3,bp.y+3.5+(t-tS)*2,az);anc.position.copy(aPos);anc.rotation.set(0.1,0.25,-0.75);
    ship.position.set(lerp(-26,-6,k)+(t-S(13))*0.5,15.5,-14);trawl.position.set(lerp(30,14,seg(t,S(13),S(14))),16,-40);net.position.set(trawl.position.x+9,8,-40);net.rotation.z=1.25;
    ch.update(ship.position.clone().add(V3(13,-1,0)),aPos.clone().add(V3(0,2,0)),1.2);
    pul.update(cab.mat,st.whole||c0,t,-8,t<tS?1:0,LEN);
    look(cam,V3(-4.5,U.h(-4,8)+1.6,8.5).add(hand(t,1)).add(shake(t,tS,0.1)),V3(1.5,bp.y+4.5,-5));
    const drag=V3(ax-0.6,U.h(ax,az)+0.2,az),bk=bp.clone();
    FXQ.push(t=>{const kk=seg(t,S(13)+0.2,tS);if(kk>0&&kk<1){const[x,y]=proj(drag,cam);puffs(x,y,60+kk*70,40+Math.floor(kk*6),{n:16,fill:'#2c2722',a:0.95,lw:2});}
      if(t>=tS){const[x,y]=proj(bk,cam);const a=t-tS;puffs(x,y-a*40,90+a*90,44,{n:18,fill:'#2c2722',a:clamp(1-(a-0.3)/0.3),lw:2});boom(x,y,150,a,7);zaps(x,y,180,a,12);}});
    UIQ.push(t=>{card(t,S(13)+0.2,S(14)+0.05,70,170,{title:'สาเหตุส่วนใหญ่',big:'≈ 70–80%',sub:'เรือประมง และสมอเรือ',src:'ICPC',w:470});label3(t,S(13)+0.5,cam,anc.position,'สมอเรือ',-260,tS);flash(t,tS,0.2,'241,232,212',0.45);});
    return{sc,cam};}};});
// G: shark (contour-sliced body) bites the cable, then the red armoured wrap draws on
scene(S(14),S(17),()=>{const U=makeUnder(61,{near:5,far:55,center:[0,-10],snowBox:[-18,-2,-30,18,14,12],avoid:(x,z,s)=>Math.abs(x-0.5)<6+s&&Math.abs(z+2)<9});const sc=U.sc;
  const P0=bedPath(U.h,[[-14,10],[-4,2],[4,-6],[14,-18]],260,0.15);const curve=new THREE.CatmullRomCurve3(P0);const LEN=curve.getLength();const cm=cableMesh(P0,0.15,LEN);sc.add(cm);const pul=makePulses(sc,4,0.8);
  const bpt=curve.getPointAt(0.45);const shark=makeShark();shark.scale.setScalar(0.62);sc.add(shark);
  const wrapPts=[];const N=900;for(let i=0;i<=N;i++){const u=0.12+0.62*i/N;const p=curve.getPointAt(u),tg=curve.getTangentAt(u);const nn=V3(0,1,0).cross(tg).normalize(),bb=tg.clone().cross(nn).normalize();const a=i*0.55;wrapPts.push(p.clone().addScaledVector(nn,Math.cos(a)*0.19).addScaledVector(bb,Math.sin(a)*0.19));}
  const wrap=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wrapPts),1800,0.035,5,false),new THREE.MeshBasicMaterial({color:P.red2}));sc.add(wrap);
  const path=new THREE.CatmullRomCurve3([V3(bpt.x-20,bpt.y+4,bpt.z-6),V3(bpt.x-9,bpt.y+2.6,bpt.z-2),V3(bpt.x-3.2,bpt.y+1.0,bpt.z-0.2),V3(bpt.x-1.2,bpt.y+0.65,bpt.z),V3(bpt.x+7,bpt.y+2.5,bpt.z-4),V3(bpt.x+22,bpt.y+5,bpt.z-10)]);
  const cam=newCam(38);const tA=S(14)-0.2,tB=S(15)+0.1,tC=S(15)+0.9,tD=S(16)+1.4;
  return {frame(t){U.update(t);pul.update(cm.material,curve,t,8,1,LEN);
    const u=t<tB?0.6*eio(seg(t,tA,tB)):t<tC?0.6+0.02*seg(t,tB,tC):0.62+0.38*eio(seg(t,tC,tD));
    const p=path.getPoint(clamp(u)),q=path.getPoint(clamp(u+0.01));const bite=t>tB&&t<tC;const lunge=bite?Math.sin(seg(t,tB,tC)*Math.PI*3):0;
    shark.position.copy(p).add(V3(0,-Math.abs(lunge)*0.25,0));shark.lookAt(q);const ud=shark.userData;ud.tail.rotation.y=Math.sin(t*(bite?14:6))*0.35;ud.body.rotation.z=bite?Math.sin(t*20)*0.08:0;ud.jaw.rotation.z=-(bite?Math.abs(lunge):0.08)*0.45;
    const wf=eio(seg(t,S(16)+0.2,S(17)-0.15));wrap.geometry.setDrawRange(0,Math.floor(wf*wrap.geometry.index.count/6)*6);
    look(cam,V3(bpt.x+4,bpt.y+3.4,bpt.z+13).add(hand(t,1)).add(shake(t,tB,0.06)),V3(bpt.x-0.8,bpt.y+1.4,bpt.z-2));
    const bk=bpt.clone();
    FXQ.push(t=>{if(t>tB&&t<tC+1.2){const[x,y]=proj(bk,cam);const a=t-tB;puffs(x,y-a*30,50+a*60,60+Math.floor(a*5),{n:16,fill:'#2c2722',a:clamp(1-(a-0.9)/0.4),lw:2});if(a<0.5)zaps(x,y,120,a*0.8,66);}});
    UIQ.push(t=>{card(t,S(16)+0.1,S(17)+0.05,70,170,{title:'Google, 2014',big:'ห่อกันกัด',bs:64,sub:'วัสดุคล้ายเคฟลาร์ รอบสายบางเส้น',src:'รายงานข่าว, 2014',w:520});});
    return{sc,cam};}};});
// H1: snap close-up
scene(S(17),S(18),()=>{const U=makeUnder(71,{near:3,far:30,center:[0,-8],snowBox:[-8,-2,-20,8,6,8],amp:0.5,avoid:(x,z,s)=>Math.abs(z)<4+s&&Math.abs(x)<8});const sc=U.sc;const P0=bedPath(U.h,[[-10,3],[-3,0.5],[3,-1],[10,-4]],200,0.14);let ci=100;const c0=new THREE.CatmullRomCurve3(P0);const LEN=c0.getLength();
  const cab=makeSnapCable(sc,P0,0.14,LEN);const pul=makePulses(sc,3,0.8);const cam=newCam(34);const tS=S(17)+0.2;
  return {frame(t){U.update(t);const st=cab.update(t,{ci,w:12,dir:V3(0,1,0.3).normalize(),mag:0.8,pullStart:S(17)-0.2,snapT:tS});pul.update(cab.mat,st.whole||c0,t,9,t<tS?1:0,LEN);
    look(cam,V3(1.2,P0[ci].y+0.9,P0[ci].z+3.6).add(hand(t,0.6)).add(shake(t,tS,0.12)),P0[ci].clone().add(V3(0,0.2,0)));const bk=P0[ci].clone();
    FXQ.push(t=>{if(t>=tS){const[x,y]=proj(bk,cam);const a=t-tS;puffs(x,y-a*50,110+a*100,77,{n:18,fill:'#2c2722',a:clamp(1-(a-0.35)/0.35),lw:2.2});boom(x,y,200,a,13);zaps(x,y,240,a,14);}});
    UIQ.push(t=>flash(t,tS,0.22,'241,232,212',0.5));return{sc,cam};}};});
// H2: dusk under a big striped sun, the repair ship heads out
scene(S(18),S(19),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x3a362f),150,900);
  dome(sc,{top:0x1e1d19,hor:0x3d3932,low:0x141310,band:0xd8d1c1,bandW:0.008,sunR:0.04,sunDir:V3(-0.3,0.05,-1),stripe:9,stripeA:0.42});
  const sea=dashPlane(sc,{col:0x141310,dash:0xd9d3c4,cell:2.0,len:0.6,thick:0.08,a:0.8,drift:0.6,flick:0.4,dens:0.5});const ship=makeShip('repair');sc.add(ship);
  const wk=[];const fr=rng(3);for(let i=0;i<70;i++){const d=fr()*30;const zz=(fr()-.5)*(1.5+d*0.35);const x=-20-d;wk.push([V3(x,0.5,zz),V3(x-0.8-fr()*2,0.5,zz)]);}const wake=polyLines(wk,1.4,0xe9e4d6,0.7);ship.add(wake);
  const cam=newCam(36);
  return {frame(t){sea.userData.u.uTime.value=t;const k=seg(t,S(18),S(19));const sx=lerp(-36,6,k),sz=-50;ship.position.set(sx,-0.6+Math.sin(t*1.2)*0.15,sz);ship.rotation.set(Math.sin(t*0.9)*0.02,0.12,Math.sin(t*1.1)*0.025);
    look(cam,V3(lerp(26,18,k),5.5,32).add(hand(t,1.5)),V3(sx*0.6,4,sz));
    UIQ.push(t=>card(t,S(18)+0.3,S(19)+0.05,70,170,{title:'เรือซ่อมเคเบิล',big:'≈ 60 ลำ',bs:68,sub:'ประจำการทั่วโลก',src:'ประมาณการอุตสาหกรรม',w:450}));return{sc,cam};}};});
// I: grapnel lowered from the silhouette ship, hooks the cable, lifts it
scene(S(19),S(20),()=>{const U=makeUnder(83,{near:5,far:55,center:[0,-6],snowBox:[-18,-2,-25,18,22,12],amp:0.5,avoid:(x,z,s)=>Math.abs(z)<4+s&&Math.abs(x)<16});const sc=U.sc;
  const surf=dashPlane(sc,{y:24,col:0x3b3730,dash:0xe9e4d6,cell:1.6,len:0.7,thick:0.07,a:0.7,drift:0.25,flick:0.5,dens:0.55});
  const P0=bedPath(U.h,[[-30,0],[-10,0.3],[10,-0.3],[30,0]],300,0.15);const base=P0.map(p=>p.clone());const mat=CABLE(60);const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);outline(mesh,{w:1.7,dyn:true});sc.add(mesh);
  const ship=makeShip('repair',{sil:true});ship.scale.setScalar(0.8);ship.position.set(6,23.2,-4);sc.add(ship);const gr=makeGrapnel();sc.add(gr);
  const rope=line2(2,0xd8d1c0,0.95);sc.add(rope);const cam=newCam(38);
  return {frame(t){U.update(t);surf.userData.u.uTime.value=t;
    const dn=eio(seg(t,S(19)+0.05,S(19)+1.35)),dr=eio(seg(t,S(19)+1.35,S(19)+1.8)),lf=eio(seg(t,S(19)+1.8,S(20)));
    const bed=P0[150].y;const gy=lerp(21,bed+1.6,dn)+lf*5.5;const gz=lerp(3,0.15,dr);gr.position.set(0,gy,gz);gr.rotation.set(0.15*(1-dr),t*0.2*(1-dr),0.1);
    const pts=base.map(p=>{const q=p.clone();if(lf>0){const d=Math.abs(p.x);q.y=Math.max(p.y,gy-1.6+d*0.62);}return q;});mesh.geometry.dispose();mesh.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),400,0.15,10,false);
    rope.userData.set(new THREE.CatmullRomCurve3([V3(-9,22.5,-4),V3(-4,(22+gy)/2+0.5,-1.5),V3(0,gy+1.9,gz)]).getPoints(30));
    const cy=lerp(15,bed+4.5,eio(seg(t,S(19),S(19)+1.5)))+lf*3.5;look(cam,V3(2.5,cy+1.5,15).add(hand(t,1)),V3(0,cy-1.2,0));
    const dp=V3(0,bed+0.2,0.2);
    FXQ.push(t=>{const a=t-S(19)-1.3;if(a>0&&a<2){const[x,y]=proj(dp,cam);puffs(x,y-a*25,70+a*55,90,{n:16,fill:'#2c2722',a:clamp(1-(a-1.2)/0.6),lw:2});}});
    UIQ.push(t=>label3(t,S(19)+0.5,cam,gr.position,'ตะขอเกี่ยวสาย (grapnel)',-300));return{sc,cam};}};});
// J1: fusion splice on deck at night, fibres as cream lines converging, a spark per fibre
scene(S(20),S(21),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x141310),6,26);dome(sc,{top:0x1b1a16,hor:0x171612,low:0x141310,stripeA:0.08,stripeLow:0.05,bandA:0,stripe:10});
  const deck=IM(new THREE.PlaneGeometry(40,40),{col:0x1c1a16,shade:0.1,slice:0.55,axis:V3(1,0,0),sliceA:0.28,ol:false});deck.rotation.x=-Math.PI/2;sc.add(deck);
  for(const sx of[-1,1]){const cl=IM(new THREE.BoxGeometry(0.22,0.12,0.34),{col:0x2a2722,shade:0.5,edges:true,ea:0.9});cl.position.set(sx*0.42,0.74,0);sc.add(cl);}
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.35),new THREE.MeshBasicMaterial({map:canvasTex(256,128,(g,w,h)=>{g.fillStyle='#161511';g.fillRect(0,0,w,h);g.strokeStyle='#E9E4D6';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.beginPath();g.moveTo(20,h/2);g.lineTo(w/2-10,h/2);g.moveTo(w/2+10,h/2);g.lineTo(w-20,h/2);g.stroke();g.fillStyle='#E0573F';g.beginPath();g.arc(w/2,h/2,6,0,7);g.fill();})}));scr.visible=false;
  const lc=IM(new THREE.CylinderGeometry(0.22,0.22,12,24),{col:P.cab,shade:0.45,ring:12/0.55,ringA:0.4});lc.rotation.z=Math.PI/2;sc.add(lc);const rc=IM(new THREE.CylinderGeometry(0.22,0.22,12,24),{col:P.cab,shade:0.45});rc.rotation.z=Math.PI/2;sc.add(rc);
  const fibers=[];for(let i=0;i<6;i++)for(const s of[-1,1]){const l=line2(i===2?2.4:1.8,i===2?P.red2:0xe9e4d6,1);l.userData.i=i;l.userData.s=s;sc.add(l);fibers.push(l);}
  const cam=newCam(34);let sparkPos=V3(0,0.86,0);
  return {vig:0.5,frame(t){const j=eio(seg(t,S(20)+0.1,S(20)+1.1));const gap=lerp(1.6,0.0,j);
    lc.position.set(-6.9-gap,0.85,0);rc.position.set(6.9+gap,0.85,0);
    fibers.forEach(l=>{const{i,s}=l.userData;const yo=(i-2.5)*0.12;const a=V3(s*(0.9+gap),0.85,0),b=V3(s*(0.45+gap*0.5),0.85+yo*0.5,yo*0.6),c=V3(s*(0.02+gap*0.5),0.85+yo*0.05,yo*0.05);l.userData.set(new THREE.CatmullRomCurve3([a,b,c]).getPoints(20));});
    const per=(S(21)-S(20)-1.1)/6;const ph=(t-S(20)-1.1)/per;const idx=Math.floor(ph),fr=ph-idx;const on=ph>0&&idx<6&&fr<0.35;const yo=(clamp(idx,0,5)-2.5)*0.006;sparkPos=V3(0,0.86+yo,yo);
    look(cam,V3(lerp(0.9,0.5,j),lerp(2.0,1.6,j),lerp(3.6,2.4,eio(seg(t,S(20),S(21))))).add(hand(t,0.4)),V3(0,0.8,0));const sp=sparkPos.clone();
    FXQ.push(t=>{if(on){const[x,y]=proj(sp,cam);reset();ctx.globalAlpha=1-fr/0.35;ctx.fillStyle='#F8E5B8';blob(x,y,26*(1+fr*2),idx+3,'#F8E5B8',0.3);zaps(x,y,110,fr*0.8,idx+20);reset();}});
    UIQ.push(t=>label(t,S(20)+0.5,540,520,'ต่อทีละเส้น · fusion splice'));return{sc,cam};}};});
// J2: repaired cable lowered back into the dark
scene(S(21),S(22),()=>{const U=makeUnder(91,{near:4,far:45,center:[0,-4],snowBox:[-18,-30,-25,18,14,12],amp:0.5});const sc=U.sc;const surf=dashPlane(sc,{y:16,col:0x3b3730,dash:0xe9e4d6,cell:1.6,len:0.7,thick:0.07,a:0.6,drift:0.25,flick:0.5,dens:0.55});
  const mat=CABLE(60);const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);outline(mesh,{w:1.7,dyn:true});sc.add(mesh);const pul=makePulses(sc,2,0.8);const cam=newCam(38);
  return {frame(t){U.update(t);surf.userData.u.uTime.value=t;const k=seg(t,S(21),S(22));
    const y0=lerp(12,U.h(0,-4)+0.9,eio(k));const pts=[];for(let i=0;i<=60;i++){const x=-30+i;pts.push(V3(x,y0+x*x*0.01*(1-k)+Math.sin(i*0.3+t)*0.2*(1-k),-4));}mesh.geometry.dispose();const cv2=new THREE.CatmullRomCurve3(pts);mesh.geometry=new THREE.TubeGeometry(cv2,240,0.15,10,false);pul.update(mat,cv2,t,6,clamp(k*3-1.6),60);
    look(cam,V3(3,y0+2.4+(1-k)*2,8).add(hand(t,1)),V3(0,y0-0.5,-4));UIQ.push(t=>black(seg(t,S(22)-0.5,S(22))*0.7));return{sc,cam};}};});
// K1: phone loading
scene(S(22),S(23),()=>{const sc=new THREE.Scene();dome(sc,{top:0x1b1a16,hor:0x1b1a16,low:0x141310,stripeA:0.1,stripeLow:0.1,bandA:0,stripe:9});const ph=makePhone();sc.add(ph.g);
  const cam=newCam(34);return {frame(t){const k=seg(t,S(22),S(23));ph.g.rotation.set(-0.1,0.3-k*0.25,0.04);ph.draw((x,w,h)=>drawSpin(x,w,h,t,'กำลังโหลด…'));look(cam,V3(lerp(-1.2,-0.4,k),0.6,lerp(15,12.5,eio(k))).add(hand(t,0.5)),V3(0,-0.6,0));FXQ.push(t=>bokeh(t,51,6,0.07));return{sc,cam};}};});
// K2: lone repair ship in the middle of the ocean at night, camera sinks into the water
scene(S(23),S(24)+0.7,()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x34312b),150,900);
  dome(sc,{top:0x1a1915,hor:0x34312b,low:0x141310,band:0xd8d1c1,bandW:0.007,sunR:0.02,sunDir:V3(0.25,0.12,-1),stripe:9,stripeA:0.38});
  const sea=dashPlane(sc,{col:0x141310,dash:0xd9d3c4,cell:2.2,len:0.6,thick:0.09,a:0.8,drift:0.45,flick:0.4,dens:0.5});const ship=makeShip('repair');sc.add(ship);const cam=newCam(38);
  return {frame(t){sea.userData.u.uTime.value=t;const k=seg(t,S(23),S(24)+0.7);ship.position.set(0,-0.6+Math.sin(t)*0.15,-120);ship.rotation.set(Math.sin(t*0.8)*0.02,0.5,Math.sin(t)*0.02);
    const dv=eio(seg(t,S(24)-0.1,S(24)+0.7));look(cam,V3(lerp(-30,-18,k),lerp(14,9,k)-dv*12,lerp(40,20,k)-dv*30).add(hand(t,1.2)),V3(0,lerp(3,-2,dv),-120));UIQ.push(t=>flash(t,S(24)+0.62,0.35,'241,232,212',0.55));return{sc,cam};}};});
// K3: deep below, the cable carries red light again through its repair sleeve
scene(S(24)+0.7,END+1,()=>{const U=makeUnder(101,{near:3,far:36,center:[0,-15],snowBox:[-15,-2,-35,15,12,12],avoid:(x,z,s)=>Math.abs(x)<3+s&&z>-25&&z<12});const sc=U.sc;const P0=bedPath(U.h,[[1,14],[0,2],[-0.8,-12],[1,-30],[0,-60]],300,0.14);const curve=new THREE.CatmullRomCurve3(P0);const LEN=curve.getLength();const cm=cableMesh(P0,0.14,LEN);sc.add(cm);
  const pul=makePulses(sc,6,0.9);const jp=curve.getPointAt(0.35);const joint=IM(new THREE.CylinderGeometry(0.32,0.32,1.2,24),{col:0x4a453c,shade:0.55,slice:0.12,axis:V3(0,1,0),sliceA:0.45,spec:0.2,ow:2});joint.position.copy(jp);joint.lookAt(jp.clone().add(curve.getTangentAt(0.35)));joint.rotateX(Math.PI/2);sc.add(joint);
  const cam=newCam(36);return {frame(t){U.update(t);pul.update(cm.material,curve,t,-8,1,LEN);const k=seg(t,S(24)+0.7,END);
    look(cam,V3(lerp(1.6,1.0,k),jp.y+lerp(3.2,0.8,eio(k)),jp.z+lerp(9,4.5,eio(k))).add(hand(t,0.7)),V3(0,jp.y+0.2,jp.z-3));FXQ.push(t=>bokeh(t,61,4,0.06));UIQ.push(t=>black(seg(t,END-1.2,END)));return{sc,cam};}};});
