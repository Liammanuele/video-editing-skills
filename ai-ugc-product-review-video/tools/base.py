#!/usr/bin/env python3
"""Cut + speed-fit every EDL segment and concat to base.mp4 (1080x1920, no audio).
EDL row: [timeline_start, timeline_end, clip_id, src_in, src_out]; speed = (src_out-src_in)/(end-start).
Keep speed between ~0.8x and ~1.6x so motion looks natural. usage: base.py project.json"""
import json,subprocess,sys,os
P=json.load(open(sys.argv[1]));root=os.path.dirname(os.path.abspath(sys.argv[1]));E=P['edl'];fps=P.get('fps',30)
ins=[];fc=[]
for i,(a,b,c,si,so) in enumerate(E):
  ins+=['-i',os.path.join(root,P.get('clips_dir','clips'),f'{c}.mp4')];d=b-a;sp=(so-si)/d
  if not 0.75<=sp<=1.8: print(f'warning row {i} {c}: speed {sp:.2f}x')
  fc.append(f'[{i}:v]trim={si}:{so},setpts=(PTS-STARTPTS)/{sp:.5f},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps={fps},trim=duration={d},setpts=PTS-STARTPTS,setsar=1[v{i}]')
fc.append(''.join(f'[v{i}]' for i in range(len(E)))+f'concat=n={len(E)}:v=1:a=0[out]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fc),'-map','[out]','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',os.path.join(root,'base.mp4')],check=True)
print('base.mp4 ok')
