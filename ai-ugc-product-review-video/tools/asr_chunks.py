#!/usr/bin/env python3
"""Rough Thai word timing: split VO at pauses (>= --gap s apart) and transcribe each chunk with sherpa-onnx whisper-turbo.
usage: asr_chunks.py vo-tight.wav [--gap 0.7] [--model ~/asr/sherpa-onnx-whisper-turbo]
Whisper truncates long chunks, so keep --gap small (0.7) and read the START times: they are what you need for the EDL.
Model: https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 (HuggingFace may be blocked)."""
import sherpa_onnx,wave,numpy as np,subprocess,re,argparse,os,tempfile
ap=argparse.ArgumentParser();ap.add_argument('vo');ap.add_argument('--gap',type=float,default=0.7)
ap.add_argument('--model',default=os.path.expanduser('~/asr/sherpa-onnx-whisper-turbo'));a=ap.parse_args()
d=a.model+'/';r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'turbo-encoder.int8.onnx',decoder=d+'turbo-decoder.int8.onnx',tokens=d+'turbo-tokens.txt',language='th',task='transcribe',num_threads=4)
w16=os.path.join(tempfile.mkdtemp(),'a.wav');subprocess.run(['ffmpeg','-v','error','-y','-i',a.vo,'-ac','1','-ar','16000',w16],check=True)
log=subprocess.run(['ffmpeg','-nostats','-i',w16,'-af','silencedetect=n=-35dB:d=0.04','-f','null','-'],capture_output=True,text=True).stderr
c=[float(v) for v in re.findall(r'silence_start: ([\d.]+)',log)]
w=wave.open(w16);x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;T=len(x)/16000
b=[0.0]
for v in c:
  if v-b[-1]>a.gap: b.append(v)
b.append(T)
for s,e in zip(b,b[1:]):
  st=r.create_stream();st.accept_waveform(16000,x[int(s*16000):int(e*16000)]);r.decode_stream(st);print(f'{s:6.2f}-{e:6.2f}  {st.result.text}')
# build tq1fn4wfmz
