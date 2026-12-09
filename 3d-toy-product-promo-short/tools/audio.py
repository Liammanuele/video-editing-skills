#!/usr/bin/env python3
"""Mix: VO (vo/) + SFX palette cues (project.json "sfx") + own synth pop music bed -> out/mix_music.wav + out/mix_nomusic.wav (-14 LUFS).
Also writes out/vis.json: punch-zoom times (breast-twitch cues) and B/W flicker times (hollow-hit cues) for fx_post.py.
Cue time syntax: 0.0 | "S4" line 4 start | "E4" line 4 end | "C3.1" chunk 1 of line 3 (see tl.py printout) | any of these "+0.1"/"-0.2".
SFX palette (sfx/, viral-story pattern for this style): ding (only at 0.00), whoosh (auto, rotated 8 files, at "whoosh_cuts" line starts),
hollow-hit (+B/W flicker) at the shock line, riser ("riser_into": line it must END at), click (topic turns / pen), breast-twitch (+punch zoom) on squeezes,
duck-quack (funny behaviour), awkward / awkward-spring / awkward-pause (fail, "not food"), pokeball (reveal/summary), shock-sting (scary opening only)."""
import json,re,subprocess,numpy as np,os
HERE=os.path.dirname(os.path.abspath(__file__));SFX=os.path.join(os.path.dirname(HERE),'sfx')
SR=44100;TL=json.load(open('engine/timeline.json'));P=json.load(open('project.json'));L=TL['lines'];END=TL['end']
N=int((END+0.6)*SR);rng=np.random.default_rng(5)
def load(f):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
def add(buf,x,t,g=1.0):
    i=int(max(0,t)*SR)
    if i>=len(buf):return
    x=x[:len(buf)-i];buf[i:i+len(x)]+=x*g
def T(e):
    if isinstance(e,(int,float)):return float(e)
    m=re.match(r'^([SEC])(\d+)(?:\.(\d+))?([+-][\d.]+)?$',e.replace(' ',''))
    assert m,'bad time '+e
    k,i,c,off=m.group(1),int(m.group(2)),m.group(3),float(m.group(4) or 0)
    l=L[i-1]
    base={'S':l['start'],'E':l['end']}.get(k) if k!='C' else l['chunks'][min(int(c or 0),len(l['chunks'])-1)]['t']
    return base+off
def S_(n):
    p=os.path.join(SFX,n+('.wav' if n.startswith('whoosh') else '.mp3'));x=load(p);return x/max(1e-6,np.abs(x).max())
GAIN={'ding':.75,'hollow-hit':.8,'riser':.55,'click':.6,'breast-twitch':.7,'duck-quack':.55,'awkward':.7,'awkward-spring':.75,'awkward-pause':.6,'pokeball':.7,'shock-sting':.7}
sfx=np.zeros(N);VIS={'zoom':[],'bw':[]}
WH=[S_(f'whoosh{k}') for k in (3,42,7,43,8,44,49,41)]
for n,i in enumerate(P.get('whoosh_cuts',[])):add(sfx,WH[n%8],L[i-1]['start']-.2,.55)
if 'riser_into' in P:r=S_('riser');add(sfx,r,L[P['riser_into']-1]['start']-len(r)/SR+.05,GAIN['riser'])
for cue in P.get('sfx',[]):
    name,t=cue[0],T(cue[1]);g=cue[2] if len(cue)>2 else GAIN.get(name,.6)
    if name=='shock-sting':x=S_(name)[:int(.72*SR)]
    else:x=S_(name)
    add(sfx,x,t,g)
    if name=='breast-twitch':VIS['zoom'].append(t)
    if name=='hollow-hit':VIS['bw'].append(t)
for name,a,b,step,*g in P.get('sfx_repeat',[]):
    t=T(a)
    while t<T(b):add(sfx,S_(name),t,g[0] if g else .45);t+=step
os.makedirs('out',exist_ok=True);json.dump(VIS,open('out/vis.json','w'))
vo=np.zeros(N)
for l in L:add(vo,load(f"vo/L{l['i']:02d}.mp3"),l['start'])
def tone(f,dur,d=.15,a=.003,typ='sin'):
    n=int(dur*SR);ph=2*np.pi*np.cumsum(np.full(n,f) if np.ndim(f)==0 else f)/SR
    w=np.sin(ph) if typ=='sin' else (2*(ph/2/np.pi%1)-1)
    e=np.minimum(np.linspace(0,1,n)*n/max(1,a*SR),1)*np.exp(-np.arange(n)/SR/d);return w*e
def lp(x,a):
    y=np.zeros_like(x);s=0
    for i in range(len(x)):s+=a*(x[i]-s);y[i]=s
    return y
def noise(d):return rng.standard_normal(int(d*SR))
# --- music: 124 bpm bright pop ---
bpm=124;b=60/bpm;mus=np.zeros(N)
def ks(f,d,dec=.996):
    n=int(d*SR);p=int(SR/f);buf=rng.uniform(-1,1,p);out=np.zeros(n)
    for i in range(n):out[i]=buf[i%p];buf[i%p]=dec*.5*(buf[i%p]+buf[(i+1)%p])
    return out
chords=[[261.6,329.6,392.0],[196.0,246.9,392.0],[220.0,261.6,329.6],[174.6,220.0,349.2]]
basses=[65.4,49.0,55.0,43.65]
cache={}
def KS(f,d):
    k=(round(f,1),d)
    if k not in cache:cache[k]=ks(f,d)
    return cache[k]
nb=int(END/b)+2
kick=tone(np.linspace(120,45,int(.25*SR)),.25,.1)*1.0;clap=lp(noise(.18),.5)*np.exp(-np.arange(int(.18*SR))/SR*30)*.5;hat=(noise(.05)-lp(noise(.05),.3))*np.exp(-np.arange(int(.05*SR))/SR*80)*.25
for k in range(nb):
    t=k*b;bar=k//4;ch=chords[bar%4]
    add(mus,kick,t,.8)
    if k%2==1:add(mus,clap,t,.7)
    add(mus,hat,t+b/2,.8)
    add(mus,tone(basses[bar%4],b*.9,.25,typ='saw')*.25,t)
    # pluck pattern (8ths)
    for e in range(2):
        f=ch[(k*2+e)%3]*2
        add(mus,KS(f,.35)*.22,t+e*b/2)
mus=lp(mus,.35)
fade=np.ones(N);fe=int((END-1.2)*SR);fade[fe:]=np.linspace(1,0,N-fe).clip(0)
mus*=fade
envv=np.convolve(np.abs(vo),np.ones(2205)/2205,'same');duck=1-.45*np.clip(envv*12,0,1)
def write(name,mix):
    mix=mix/max(1e-6,np.abs(mix).max())*.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=7','-ar','48000','-ac','2',name],input=mix.astype(np.float32).tobytes())
write('out/mix_music.wav',vo+sfx*.5+mus*.16*duck)
write('out/mix_nomusic.wav',vo+sfx*.5)
print('mixed',END,'s; zoom',len(VIS['zoom']),'bw',len(VIS['bw']))
