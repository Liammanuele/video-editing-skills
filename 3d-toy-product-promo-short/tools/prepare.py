#!/usr/bin/env python3
"""vo_raw/ -> vo/: speed up (project.json atempo, e.g. 1.15 to land near 60 s) + trim tail silence; rescale timestamps."""
import json,glob,os,subprocess
P=json.load(open('project.json'));A=P.get('atempo',1.0);os.makedirs('vo',exist_ok=True)
for f in sorted(glob.glob('vo_raw/L*.mp3')):
    af=(f'atempo={A},' if A!=1 else '')+'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'vo/'+os.path.basename(f)],check=True)
    j=json.load(open(f[:-4]+'.json'));a=j.get('alignment') or j.get('normalized_alignment')
    for k in ('character_start_times_seconds','character_end_times_seconds'):a[k]=[x/A for x in a[k]]
    json.dump({'alignment':a},open('vo/'+os.path.basename(f)[:-4]+'.json','w'),ensure_ascii=False)
print('prepared',len(glob.glob('vo/*.mp3')),'lines at atempo',A)
