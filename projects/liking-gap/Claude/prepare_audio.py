from pathlib import Path
import json,re,subprocess,shutil,math,csv
import numpy as np
P=Path(__file__).resolve().parents[1]; R=P/'Raw'; ROOT=P.parents[1]
words=json.loads((R/'recognized.json').read_text())
for i,w in enumerate(words):
    if w['w'].lower().rstrip('.')=='teastall':
        a,b=w['s'],w['e']; words[i:i+1]=[dict(w='tea',s=a,e=round(a+(b-a)*.45,3)),dict(w='stall.',s=round(a+(b-a)*.45,3),e=b)]; break
script=(P/'script.txt').read_text().split()
clean=lambda v:re.sub(r"[^a-z0-9']", "",v.lower()).strip("'")
assert len(words)==len(script),(len(words),len(script))
for w,t in zip(words,script):
    assert clean(w['w'])==clean(t) or (clean(w['w']),clean(t))==('replied','replayed'),(w,t)
    w['w']=t
# Retain original phrase timing for the animation; reconcile ASR word bounds with silence boundaries
phr=json.loads((R/'phrases.json').read_text())
i=0
for p in phr['phrases']:
    n=len(p['text'].split()); group=words[i:i+n]
    a,b=group[0]['s'],group[-1]['e']; start,end=p['s'],p['e']
    # ASR intra-phrase relative durations, actual audible onset/offset detected from narration
    for w in group:
        w['s']=round(start+(w['s']-a)*(end-start)/(b-a),3)
        w['e']=round(start+(w['e']-a)*(end-start)/(b-a),3)
    i+=n
assert i==len(words) and all(a['s']<=a['e']<=b['s'] for a,b in zip(words,words[1:]))
(R/'words.json').write_text(json.dumps(words,indent=2),encoding='utf8')
subprocess.run(['python',str(ROOT/'tools'/'captions.py'),str(R/'words.json'),str(R/'captions.ass')],check=True)
def srt(t):
    ms=round(t*1000); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
(R/'captions.srt').write_text('\n\n'.join(f"{i+1}\n{srt(w['s'])} --> {srt(w['e'])}\n{w['w']}" for i,w in enumerate(words))+'\n',encoding='utf8')
RATE=48000; DUR=51.911938; N=round(RATE*DUR)
run=lambda *args,**kwargs:subprocess.run(args,check=True,**kwargs)
def read(path,*opts):
    return np.frombuffer(run('ffmpeg','-v','error','-i',str(path),*opts,'-f','f32le','-ac','2','-ar',str(RATE),'-',capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def rms(a): return max(1e-9,float(np.sqrt(np.mean(a*a))))
def write(path,a):
    run('ffmpeg','-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','2','-i','-','-c:a','pcm_s16le',str(path),input=a.astype(np.float32).tobytes())
voice=read(R/'tight.wav','-af','highpass=f=72,acompressor=threshold=0.13:ratio=3:attack=10:release=90:makeup=1.25')
vrms=rms(voice)
mix=np.zeros((N,2),np.float32); mix[:len(voice)]=voice
music=np.zeros_like(mix); rng=np.random.default_rng(132)
# Original composition: campus curiosity, soft plucked bass/chords, marimba-like melody, gentle triangle brush
def note(at,midi,dur,amp,pan,kind):
    pos=round(at*RATE); count=min(round(dur*RATE),N-pos)
    if count<1:return
    x=np.arange(count)/RATE; f=440*2**((midi-69)/12)
    if kind=='bass':
        y=(np.sin(2*np.pi*f*x)+.19*np.sin(2*np.pi*f*2*x))*np.exp(-5*x)
    elif kind=='mallet':
        y=(np.sin(2*np.pi*f*x)+.24*np.sin(2*np.pi*f*2*x)*np.exp(-16*x)+.07*np.sin(2*np.pi*f*3.01*x)*np.exp(-25*x))*np.exp(-6*x)
    elif kind=='brush':
        y=rng.uniform(-1,1,count)*np.exp(-28*x)*.45
    else:
        y=(np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*2*x)+.11*np.sin(2*np.pi*f*3*x))*np.exp(-8*x)
    env=np.minimum(x/.012,1)*np.minimum((count/RATE-x)/.05,1)
    music[pos:pos+count]+= (amp*y*env)[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])
beat=.495
early=[(50,[57,60,65]),(55,[59,62,65]),(48,[55,60,64]),(57,[60,64,67])]
late=[(48,[55,60,64]),(52,[55,59,64]),(53,[57,60,65]),(55,[59,62,67])]
for bar in range(math.ceil(DUR/(beat*4))):
    t=bar*beat*4
    root,ch=(late if t>=35 else early)[bar%4]
    note(t,root,.63,.22,-.12,'bass'); note(t+2*beat,root+7,.58,.16,-.12,'bass')
    for k in (1,3):
        for j,p in enumerate(ch):
            note(t+k*beat+j*.023,p,.46,.053,(-1+j)*.65,'pluck')
    melody=[ch[1]+12,ch[0]+12,ch[2]+12,ch[0]+12]
    for k,p in enumerate(melody):
        if (bar+k)%3!=0:
            note(t+(k+.46)*beat,p,.37,.072 if t<35 else .093,.22,'mallet')
    for k in (0.5,1.5,2.5,3.5):note(t+k*beat,40,.14,.025,.3,'brush')
env=np.ones(N); env[:round(.3*RATE)]=np.linspace(0,1,round(.3*RATE)); env[-round(.6*RATE):]=np.linspace(1,0,round(.6*RATE))
music*=env[:,None]; music*=vrms*.1/rms(music)
write(R/'music-original.wav',music); mix+=music
# Cue starts track phrases/words, not arbitrary beat tempo. Reuse licensed Mixkit assets only.
cues=[
(.05,'whoosh','opening push'),(.68,'creak','saved seat'),(2.03,'whoosh','walk past'),(3.2,'tick','missed seat'),
(4.09,'whoosh','flashback'),(5.55,'bell','tea stall'),(7.19,'tick','Dev asks'),(8.93,'whoosh','book lifts'),(9.62,'hit','book presentation'),(10.35,'bell','upside-down reveal'),
(11.51,'whoosh','walking home'),(12.65,'tick','memory replay'),(13.50,'drop','embarrassment'),(14.30,'whoosh','switch to Dev'),(15.45,'tick','different memory'),
(16.03,'bell','remembered name'),(17.63,'hit','panic'),(19.15,'tick','spell it'),(19.96,'bell','own name joke'),(20.99,'whoosh','comparison'),
(22.56,'drop','Maya worry'),(23.77,'tick','awkward'),(24.75,'whoosh','Dev worry'),(26.25,'drop','ridiculous'),(27.13,'bell','liking gap reveal'),
(29.35,'whoosh','research'),(31.20,'tick','study'),(32.35,'tick','underestimate'),(34.35,'bell','liked them'),(35.04,'whoosh','return to stall'),
(36.19,'creak','approaching chair'),(37.7,'tick','spots object'),(39.10,'bell','Dev book'),(40.26,'bell','upside down callback'),(41.41,'tick','this time'),
(42.30,'bell','on purpose'),(43.39,'whoosh','book club invitation'),(45.94,'creak','Maya sits'),(47.43,'tick','first rule'),(49.42,'bell','callback line'),(50.70,'laugh','shared laugh')]
A=ROOT/'projects'/'lantern-bridge'/'Raw'/'audio'; effects={name:read(A/(name+'.wav'),'-t','1.25') for _,name,_ in cues}
ref_peak=np.percentile(np.abs(voice),98)
for t,name,action in cues:
    s=round(t*RATE); a=effects[name][:N-s].copy()
    a*=ref_peak*.251/max(1e-7,np.max(np.abs(a)))
    fade=min(2400,len(a)); a[-fade:]*=np.linspace(1,0,fade)[:,None]
    mix[s:s+len(a)]+=a
with (R/'audio-cues.csv').open('w',newline='',encoding='utf8') as f:
    writer=csv.writer(f); writer.writerow(['time_sec','asset','action','level_reference']); writer.writerows((t,name+'.wav',act,'-12 dB peak vs voice p98') for t,name,act in cues)
norm='loudnorm=I=-14:TP=-2:LRA=7'
ff=('ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(RATE),'-ac','2','-i','-')
m=run(*ff,'-af',norm+':print_format=json','-f','null','-',input=mix.tobytes(),capture_output=True)
stats=json.loads(re.search(r'\{[^{}]+\}',m.stderr.decode(errors='replace'),re.S)[0])
for output,name in (('I','i'),('TP','tp'),('LRA','lra'),('thresh','thresh')):
    norm+=f":measured_{output}={stats['input_'+name]}"
norm+=f":offset={stats['target_offset']}:linear=true"
run(*ff,'-loglevel','error','-y','-af',norm,'-ar',str(RATE),'-c:a','pcm_s16le',str(R/'mix.wav'),input=mix.tobytes())
copy=P/'Voiceovers';copy.mkdir(exist_ok=True);shutil.copyfile(R/'tight.wav',copy/'liking-gap-narration.wav')
print(f'{len(words)} aligned words, {len(cues)} sound cues, {N/RATE:.6f}s mix, music/voice RMS {20*math.log10(rms(music)/vrms):.2f} dB')
