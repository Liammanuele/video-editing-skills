#!/usr/bin/env python3
"""Cut dead air + speed up a VO.  usage: tighten.py in.(mp3|wav) out.wav [--keep 0.07] [--tempo 1.12] [--db -38]
Every pause longer than 0.12 s is shrunk to --keep seconds, head silence trimmed, then atempo + loudnorm -14 LUFS."""
import numpy as np,wave,subprocess,re,sys,argparse,os,tempfile
ap=argparse.ArgumentParser();ap.add_argument('inp');ap.add_argument('out')
ap.add_argument('--keep',type=float,default=0.07);ap.add_argument('--tempo',type=float,default=1.12);ap.add_argument('--db',type=float,default=-38)
a=ap.parse_args();tmp=tempfile.mkdtemp();src=os.path.join(tmp,'in.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i',a.inp,'-ac','1','-ar','44100',src],check=True)
w=wave.open(src);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).copy()
log=subprocess.run(['ffmpeg','-nostats','-i',src,'-af',f'silencedetect=n={a.db}dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(v) for v in re.findall(r'silence_start: ([\d.]+)',log)];se=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',log)]
se+= [len(x)/sr]*(len(ss)-len(se));t=0.0;segs=[]
for s,e in zip(ss,se):
  if s<0.05: t=e-0.03;continue
  segs.append((t,s+a.keep/2));t=e-a.keep/2
segs.append((t,len(x)/sr));fade=int(0.008*sr);parts=[]
for s,e in segs:
  p=x[int(s*sr):int(e*sr)].astype(np.float32)
  if len(p)>2*fade: p[:fade]*=np.linspace(0,1,fade);p[-fade:]*=np.linspace(1,0,fade)
  parts.append(p)
y=np.concatenate(parts).astype(np.int16);mid=os.path.join(tmp,'t.wav')
o=wave.open(mid,'w');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(y.tobytes());o.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',mid,'-af',f'atempo={a.tempo},loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100',a.out],check=True)
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',a.out],capture_output=True,text=True).stdout)
print(f'{len(x)/sr:.2f}s -> {d:.2f}s')
