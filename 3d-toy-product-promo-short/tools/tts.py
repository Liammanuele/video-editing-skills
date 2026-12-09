#!/usr/bin/env python3
"""ElevenLabs TTS per line WITH character timestamps (run on the Mac; the cloud can't reach api.elevenlabs.io).
usage:  python3 tts.py lines.txt vo_raw/            (all lines)
        python3 tts.py lines.txt vo_raw/ L05 L07    (only some)
lines.txt: one line per row, 'L01 <Thai text>' (no [tags]).
Key: env ELEVENLABS_API_KEY (login shell). Voice/model in project.json "voice" or defaults below."""
import sys,os,json,base64,urllib.request,subprocess
lines_f,out=sys.argv[1],sys.argv[2];only=set(sys.argv[3:]);os.makedirs(out,exist_ok=True)
cfg={}
if os.path.exists('project.json'):cfg=json.load(open('project.json')).get('voice',{})
VOICE=cfg.get('voice_id','cgSgspJ2msm6clMCkdW9')  # Jessica: young bright female
MODEL=cfg.get('model_id','eleven_v4')
SET=cfg.get('settings',{'stability':.5,'similarity_boost':.75,'style':.6,'speed':1.1})
key=os.environ.get('ELEVENLABS_API_KEY') or subprocess.run(['zsh','-lc','echo -n $ELEVENLABS_API_KEY'],capture_output=True,text=True).stdout.strip()
assert key,'ELEVENLABS_API_KEY not set'
for row in open(lines_f,encoding='utf-8'):
    row=row.strip()
    if not row or row.startswith('#'):continue
    lid,text=row.split(' ',1)
    if only and lid not in only:continue
    body=json.dumps({'text':text,'model_id':MODEL,'voice_settings':SET}).encode()
    rq=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128',data=body,headers={'xi-api-key':key,'Content-Type':'application/json'})
    j=json.load(urllib.request.urlopen(rq,timeout=180))
    open(f'{out}/{lid}.mp3','wb').write(base64.b64decode(j['audio_base64']))
    json.dump({'alignment':j.get('alignment') or j.get('normalized_alignment'),'voice_id':VOICE,'model_id':MODEL,'text':text},open(f'{out}/{lid}.json','w'),ensure_ascii=False)
    print(lid,'ok')
