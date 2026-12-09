#!/usr/bin/env python3
"""SFX + music synthesised with numpy only (no scipy), then mixed with the VO to -14 LUFS.
usage: audio.py project.json   -> mix_music.wav, mix_nomusic.wav
sfx types: thud (bump/fall), ting (light on / reveal, "freq"), click (magnet, plug, button), pop (CTA/cart), whoosh.
Ref-A style: SFX quiet and sparse, only on real physical actions. Music: soft pluck lofi (Cmaj7 Am7 Fmaj7 G6), ducked under VO."""
import numpy as np,wave,subprocess,json,sys,os
P=json.load(open(sys.argv[1]));root=os.path.dirname(os.path.abspath(sys.argv[1]))
SR=44100;T=P['total'];N=int(SR*T);rng=np.random.default_rng(1)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/d)
def put(buf,t0,x,g): i=int(t0*SR);x=x[:len(buf)-i];buf[i:i+len(x)]+=x*g
def thud(**k): n=int(0.35*SR);t=np.arange(n)/SR;f=110*np.exp(-t*8)+45;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.09)+rng.normal(0,1,n)*env(n,0.001,0.015)*0.5
def ting(freq=1760,**k): n=int(0.9*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*freq*t)+0.4*np.sin(2*np.pi*freq*2.01*t))*env(n,0.004,0.25)
def click(**k): n=int(0.08*SR);x=rng.normal(0,1,n)*env(n,0.0005,0.006);x=np.diff(np.concatenate([[0],x]));return x+np.sin(2*np.pi*2400*np.arange(n)/SR)*env(n,0.0005,0.01)
def pop(**k): n=int(0.15*SR);t=np.arange(n)/SR;f=400+900*t/0.15;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.04)
def whoosh(**k):
  n=int(0.4*SR);x=rng.normal(0,1,n);x=np.convolve(x,np.ones(30)/30,'same');return x*np.sin(np.linspace(0,np.pi,n))**2
FX=dict(thud=thud,ting=ting,click=click,pop=pop,whoosh=whoosh)
sfx=np.zeros(N)
for s in P.get('sfx',[]): put(sfx,s['t'],FX[s['type']](**{k:v for k,v in s.items() if k=='freq'}),s.get('gain',0.3))
M=P.get('music',{});bpm=M.get('bpm',100);beat=60/bpm;ch=[[48,52,55,59,64],[45,48,52,55,60],[41,45,48,52,57],[43,47,50,52,59]];mus=np.zeros(N)
def mt(m): return 440*2**((m-69)/12)
def pluck(f,dur,g): n=int(dur*SR);t=np.arange(n)/SR;return g*(np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t)+0.1*np.sin(6*np.pi*f*t))*env(n,0.005,0.35)
b=0;t=0.0
while t<T:
  c=ch[(b//4)%4]
  for k,m in enumerate(c[1:]):
    if b%2==0 or k%2: put(mus,t,pluck(mt(m+12),0.9,0.12),1)
  if b%2==0:
    put(mus,t,pluck(mt(c[0]),1.2,0.25),1);n=int(0.25*SR);tt=np.arange(n)/SR;put(mus,t,np.sin(2*np.pi*np.cumsum(60+80*np.exp(-tt*30))/SR)*env(n,0.001,0.08),0.5)
  put(mus,t+beat/2,rng.normal(0,1,int(0.05*SR))*env(int(0.05*SR),0.0005,0.01),0.06);b+=1;t+=beat
mus[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))
def save(x,p): x=np.clip(x,-1,1);w=wave.open(p,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes())
j=lambda n:os.path.join(root,n);save(sfx*0.5,j('sfx.wav'));save(mus/max(1e-9,np.abs(mus).max())*0.5,j('music.wav'))
vo=os.path.join(root,P['vo']);g=M.get('gain',0.22)
subprocess.run(['ffmpeg','-v','error','-y','-i',vo,'-i',j('sfx.wav'),'-filter_complex',f'[0]aresample=44100,apad=whole_dur={T}[v];[v][1]amix=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]','-map','[a]','-t',str(T),j('mix_nomusic.wav')],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',vo,'-i',j('sfx.wav'),'-i',j('music.wav'),'-filter_complex',f'[0]aresample=44100,apad=whole_dur={T},asplit[v][sc];[2]volume={g}[m];[m][sc]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=250[md];[v][1][md]amix=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]','-map','[a]','-t',str(T),j('mix_music.wav')],check=True)
print('mix_music.wav + mix_nomusic.wav ok')
