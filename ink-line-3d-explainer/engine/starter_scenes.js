// STARTER scenes.js: 5 generic shots that run with any lines.js. Copy to WORK/scenes.js, then rewrite shot by shot for the story.
// Times: S(i) = start of script line i (from align.py). K(f) = a fraction f of the narration, only for this skeleton.
// Every scene(t0,t1,init): init() builds the 3D scene once; frame(t) moves things and returns {sc,cam}.
// Return options: vig (vignette 0..1), grain, ink:true (cream-paper scene -> dark ink captions).
const K=f=>HOOK+(END-HOOK)*f;
const SNAP=HOOK*0.62;     // hook: the moment something breaks
const COVER={t:K(0.6),l1:'หัวข้อบรรทัดบน',l2:'คำถามชวนสงสัย?',sub:'บรรทัดรองบนปก (ไม่เกิน ~30 ตัวอักษร)'};

// 1. HOOK (0..HOOK): wordless mystery. Dark ink land, a lone mast with a red lamp; it is hit, flat cartoon burst, blackout, mono line.
scene(0,HOOK,()=>{const U=makeLand(7,{center:[0,-20],avoid:(x,z,s)=>Math.abs(x)<4+s&&z>-18&&z<10});const sc=U.sc;
  const gy=U.h(0,-12);const mast=new THREE.Group();mast.position.set(0,gy,-12);sc.add(mast);
  const pole=IM(new THREE.CylinderGeometry(0.18,0.32,9,8),{col:P.fill,shade:0.4,slice:0.9,axis:V3(0,1,0),sliceA:0.5,edges:true,ea:0.7});pole.position.y=4.5;mast.add(pole);
  for(const y of[3,6,8.4]){const bar=IM(new THREE.BoxGeometry(2.2-y*0.12,0.08,0.08),{col:P.fill2,edges:true,ea:0.8});bar.position.y=y;mast.add(bar);}
  const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:new THREE.Color(P.red2),transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false}));lamp.scale.setScalar(1.2);lamp.position.y=9.2;mast.add(lamp);
  const cam=newCam(36);
  return {frame(t){U.update(t);const fall=eio(seg(t,SNAP,SNAP+0.9));mast.rotation.z=-fall*1.2;lamp.visible=t<SNAP;lamp.material.opacity=0.45+0.25*Math.sin(t*9);
    const p=V3(lerp(6,4,eio(seg(t,0,SNAP))),gy+lerp(3.2,2.4,seg(t,0,SNAP)),lerp(12,6,eio(seg(t,0,SNAP)))).add(hand(t,0.7)).add(shake(t,SNAP,0.14));
    look(cam,p,V3(0,gy+lerp(3.5,2.5,fall),-12),Math.sin(t*0.4)*0.01);
    const top=V3(0,gy+9,-12);
    FXQ.push(t=>{const[x,y]=proj(top,cam);if(t>=SNAP){const a=t-SNAP;puffs(x+20,y-30-a*60,140+a*120,31,{n:14,fill:'#2c2722',a:clamp(1-(a-0.4)/0.4),lw:2.2,rise:0.4});boom(x,y,220,a,5);zaps(x,y,240,a,9);}});
    UIQ.push(t=>{black(1-seg(t,0,0.8));flash(t,SNAP,0.25,'241,232,212',0.6);black(seg(t,HOOK-0.75,HOOK-0.45));
      const ta=seg(t,HOOK-0.6,HOOK-0.45)*(1-seg(t,HOOK-0.15,HOOK));if(ta>0){reset();ctx.globalAlpha=ta;ctx.textAlign='center';ctx.font='46px MO';ctx.fillStyle='rgba(237,233,219,0.9)';ctx.fillText('สัญญาณหาย',W/2+22,H*0.47);ctx.fillStyle=Math.floor(t*6)%2?'#E0573F':'rgba(224,87,63,0.3)';ctx.beginPath();ctx.arc(W/2-150,H*0.47-14,11,0,7);ctx.fill();reset();}});
    return{sc,cam};}};});

// 2. Surface world: striped sky, small red sun, dashed black sea, silhouette ships, a data card.
scene(HOOK,K(0.25),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x34312b),120,900);
  dome(sc,{top:0x1c1b17,hor:0x37342d,low:0x141310,band:0xd8d1c1,bandW:0.008,sunR:0.03,sunDir:V3(0.3,0.06,-1),stripe:9,stripeA:0.4});
  const sea=dashPlane(sc,{col:0x141310,dash:0xd9d3c4,cell:2.2,len:0.6,thick:0.09,a:0.8,drift:0.5,flick:0.4,dens:0.5});
  const ships=[['cargo',-20,-80],['trawler',18,-120],['cargo',60,-200]].map(([k,x,z])=>{const s=makeShip(k,{sil:true});s.position.set(x,-0.5,z);sc.add(s);return s;});
  const cam=newCam(38);const t0=HOOK,t1=K(0.25);
  return {frame(t){sea.userData.u.uTime.value=t;const k=seg(t,t0,t1);ships.forEach((s,i)=>{s.position.x+=0;s.rotation.z=Math.sin(t*1.1+i)*0.02;s.position.y=-0.5+Math.sin(t*1.3+i)*0.12;});
    look(cam,V3(lerp(-6,6,k),lerp(4.5,6,k),lerp(30,18,eio(k))).add(hand(t,1.2)),V3(lerp(-4,10,k),3,-120));
    UIQ.push(t=>{flash(t,t0,0.4);card(t,t0+0.4,t1+0.05,70,170,{title:'หัวข้อการ์ดข้อมูล',big:'≈ 99%',sub:'คำอธิบายสั้น ๆ',src:'ที่มาของตัวเลข'});label3(t,t0+1.0,cam,ships[0].position.clone().add(V3(0,8,0)),'ป้ายชี้วัตถุ',-90,t1);});
    return{sc,cam};}};});

// 3. Cream paper globe (maps, routes, places): ink coastlines from LAND, red routes draw on, paper slide in/out.
scene(K(0.25),K(0.5),()=>{const sc=new THREE.Scene();dome(sc,{top:P.paper,hor:P.paper,low:P.paper,stripeA:0,bandA:0});
  const tex=canvasTex(2048,1024,(g,w,h)=>{g.fillStyle='#EAE4D6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(29,26,23,0.13)';g.lineWidth=1.5;for(let lo=-180;lo<=180;lo+=15){const x=(lo+180)/360*w;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}for(let la=-75;la<=75;la+=15){const y=(90-la)/180*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    const land=new Path2D();LAND.forEach(pl=>{pl.forEach(([lo,la],i)=>{const x=(lo+180)/360*w,y=(90-la)/180*h;i?land.lineTo(x,y):land.moveTo(x,y);});land.closePath();});
    g.fillStyle='#D8D1C0';g.fill(land);g.save();g.clip(land);g.strokeStyle='rgba(29,26,23,0.22)';g.lineWidth=1.2;for(let k=-h;k<w;k+=9){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();}g.restore();
    g.strokeStyle='#2a2622';g.lineWidth=2.2;g.stroke(land);g.fillStyle='#C9402E';g.beginPath();g.arc((100.5+180)/360*w,(90-13.7)/180*h,7,0,7);g.fill();});tex.anisotropy=8;
  const globe=new THREE.Group();sc.add(globe);const gm=new THREE.Mesh(new THREE.SphereGeometry(10,96,64),new THREE.MeshBasicMaterial({map:tex}));globe.add(gm);outline(gm,{w:2.6,col:P.ink});
  const ROUTES=[[[100.5,13.7],[80,8],[55,20],[32,31]],[[100.5,13.7],[121,25],[139.7,35.7]],[[100.5,13.7],[115,-10],[151,-34]]];   // [lon,lat] points
  const rm=new THREE.MeshBasicMaterial({color:P.red});const tubes=ROUTES.map(c=>{const pts=[];for(let i=1;i<c.length;i++){const a=ll(...c[i-1],1),b=ll(...c[i],1);for(let k=(i>1?1:0);k<=30;k++)pts.push(a.clone().lerp(b,k/30).normalize().multiplyScalar(10.06+0.6*Math.sin(Math.PI*k/30)));}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length,0.06,6,false),rm);globe.add(m);return m;});
  const cam=newCam(36);const t0=K(0.25),t1=K(0.5);
  return {vig:0.12,grain:0.06,ink:true,frame(t){const k=seg(t,t0,t1);globe.rotation.y=-3.4+k*0.5;globe.rotation.x=0.25;
    tubes.forEach((m,i)=>{const f=eio(seg(t,t0+0.4+i*0.35,t0+1.6+i*0.35));m.geometry.setDrawRange(0,Math.floor(f*m.geometry.index.count/6)*6);});
    look(cam,V3(lerp(-2,2,k),lerp(7,4,k),lerp(70,58,eio(k))).add(hand(t,0.6)),V3(0,-5,0));
    UIQ.push(t=>{slide(1-seg(t,t0,t0+0.4),'#161511');label(t,t0+0.8,540,330,'ป้ายบนกระดาษ',t1,{bg:'#F7F3EA'});slide(seg(t,t1-0.38,t1),'#161511');});
    return{sc,cam};}};});

// 4. Hero close-up (the one sepia shot): one object with soft key light, contour slices, a red detail, labels on leader lines.
scene(K(0.5),K(0.75),()=>{const sc=new THREE.Scene();sc.fog=new THREE.Fog(new THREE.Color(0x15130f),16,46);dome(sc,{top:0x2a2620,hor:0x1b1915,low:0x0f0e0b,stripeA:0.05,bandA:0,stripe:10});
  const G=new THREE.Group();G.position.y=2.8;sc.add(G);const hero=(col,o={})=>({col,shade:0.75,spec:0.22,...o});   // raised: light objects must stay above the caption zone
  const prof=[[0,-3],[1.6,-3],[1.8,-2.6],[1.8,1.2],[1.2,2.2],[0.5,2.6],[0.5,3.4],[0,3.4]].map(([r,y])=>new THREE.Vector2(r,y));   // lathe profile: any round object
  G.add(IM(new THREE.LatheGeometry(prof,48),hero(0x8a8272,{slice:0.45,axis:V3(0,1,0),sliceA:0.25,ow:2})));
  const dot=IM(new THREE.SphereGeometry(0.28,24,16),hero(P.red,{shade:0.5}));dot.position.set(0,1.4,1.75);G.add(dot);
  const cam=newCam(34);const t0=K(0.5),t1=K(0.75);
  return {vig:0.55,frame(t){const k=seg(t,t0,t1);G.rotation.y=-0.6+k*0.9;G.rotation.x=0.12;G.updateMatrixWorld();
    look(cam,V3(lerp(9,6,k),lerp(3.5,2.2,k),lerp(17,14.5,eio(k))).add(hand(t,0.6)),V3(0,lerp(0.2,0.8,k),0));
    const tip=dot.getWorldPosition(V3(0,0,0));FXQ.push(t=>bokeh(t,11,4,0.06));
    UIQ.push(t=>{label3(t,t0+0.4,cam,V3(1.8,-1.2,0).applyMatrix4(G.matrixWorld),'ป้ายชิ้นส่วน A',-120,t1);label3(t,t0+1.0,cam,tip,'จุดสีแดง (สิ่งสำคัญ)',-150,t1,{mono:true});});
    return{sc,cam};}};});

// 5. Dark ink world with the red accent alive: sea floor + cable carrying red light pulses, crane up, fade to black.
scene(K(0.75),END+1,()=>{const U=makeUnder(101,{near:3,far:36,center:[0,-15],snowBox:[-15,-2,-35,15,12,12],avoid:(x,z,s)=>Math.abs(x)<3+s&&z>-25&&z<12});const sc=U.sc;
  const P0=bedPath(U.h,[[1,14],[0,2],[-0.8,-12],[1,-30],[0,-60]],300,0.14);const curve=new THREE.CatmullRomCurve3(P0);const LEN=curve.getLength();const cm=cableMesh(P0,0.14,LEN);sc.add(cm);
  const pul=makePulses(sc,6,0.9);const jp=curve.getPointAt(0.35);
  const cam=newCam(36);const t0=K(0.75);
  return {frame(t){U.update(t);pul.update(cm.material,curve,t,-8,1,LEN);const k=seg(t,t0,END);
    look(cam,V3(lerp(1.6,1.0,k),jp.y+lerp(1.0,3.5,eio(k)),jp.z+lerp(5,9,eio(k))).add(hand(t,0.7)),V3(0,jp.y+0.2,jp.z-3));
    FXQ.push(t=>bokeh(t,61,4,0.06));UIQ.push(t=>black(seg(t,END-1.2,END)));return{sc,cam};}};});
