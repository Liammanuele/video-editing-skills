import whisper,json,sys
m=whisper.load_model('medium')
r=m.transcribe(sys.argv[1],language='th',word_timestamps=True,initial_prompt='Haier ไฮเออร์ ตู้เย็น เครื่องซักผ้า')
out=[]
for s in r['segments']:
  print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['text']}")
  out.append({'start':s['start'],'end':s['end'],'text':s['text'],'words':[{'w':w['word'],'s':w['start'],'e':w['end']} for w in s.get('words',[])]})
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
