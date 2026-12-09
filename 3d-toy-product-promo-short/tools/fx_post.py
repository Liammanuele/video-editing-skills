#!/usr/bin/env python3
"""out/video.mp4 -> out/video_fx.mp4: punch zoom 1.12x for 0.45 s at breast-twitch cues, B/W flicker 0.45 s at hollow-hit cues (out/vis.json)."""
import json,subprocess
V=json.load(open('out/vis.json'))
z='1+0.12*('+('+'.join(f'between(t,{t:.3f},{t+.45:.3f})' for t in V['zoom']) or '0')+')'
bw='+'.join(f'between(t,{t:.3f},{t+.45:.3f})*lt(mod(floor((t-{t:.3f})*20),3),2)' for t in V['bw']) or '0'
vf=f"scale=w='2*trunc(540*({z}))':h='2*trunc(960*({z}))':eval=frame:flags=bicubic,crop=1080:1920,hue=s=0:enable='{bw}'"
subprocess.run(['ffmpeg','-v','error','-y','-i','out/video.mp4','-vf',vf,'-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','out/video_fx.mp4'],check=True)
print('fx ok')
