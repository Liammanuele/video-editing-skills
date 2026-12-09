#!/usr/bin/env python3
"""Build engine/timeline.json from vo/L*.mp3 + alignment: line starts, caption chunks (split at spaces, merged <=12 chars,
'ๆ' glued to the word before, manual splits from project.json "splits"), yellow highlight word per line ("highlights")."""
import json,subprocess,glob
P=json.load(open('project.json'));HL=P['highlights'];SPL=P.get('splits',{})
LEAD,GAP,TAIL=P.get('lead',.2),P.get('gap',.08),P.get('tail',1.9)
t=LEAD;lines=[];files=sorted(glob.glob('vo/L*.mp3'))
for n,f in enumerate(files,1):
    j=json.load(open(f[:-4]+'.json'));a=j['alignment'];ch=a['characters'];st=a['character_start_times_seconds']
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    text=''.join(ch);words=[];idx=0
    for w in text.split(' '):
        if w:words.append((w,idx));idx+=len(w)+1
        else:idx+=1
    m=[]
    for w,k in words:
        if w.startswith('ๆ') and m:m[-1]=(m[-1][0]+' '+w,m[-1][1])
        else:m.append((w,k))
    chunks=[];cur=None
    for w,k in m:
        if cur and len(cur[0])+len(w)<=12 and not cur[0].endswith(('!','?','…')):cur=(cur[0]+' '+w,cur[1])
        else:
            if cur:chunks.append(cur)
            cur=(w,k)
    chunks.append(cur);nc=[]
    for c,k in chunks:
        if c in SPL:jx=c.index(SPL[c]);nc+=[(c[:jx],k),(c[jx:],k+jx)]
        else:nc.append((c,k))
    cs=[{'text':c,'t':round(t+st[min(k,len(st)-1)],3)} for c,k in nc]
    lines.append({'i':n,'start':round(t,3),'dur':round(dur,3),'end':round(t+dur,3),'hl':HL[n-1] if n-1<len(HL) else '','chunks':cs,'text':text})
    t+=dur+GAP
END=round(t-GAP+TAIL,3)
json.dump({'lines':lines,'end':END,'lead':LEAD,'gap':GAP},open('engine/timeline.json','w'),ensure_ascii=False,indent=1)
print('END',END)
for l in lines:print(f"L{l['i']:02d} {l['start']:6.2f} | "+' | '.join(f"C{l['i']}.{k} {c['t']:.2f} {c['text']}" for k,c in enumerate(l['chunks'])))
