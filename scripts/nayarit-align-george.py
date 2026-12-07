"""Local CPU alignment from the verified George V4 take. No paid API."""
from pathlib import Path
import sys,json,re,unicodedata,hashlib,difflib,math,shutil
import av
from faster_whisper import WhisperModel
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/"src/brands/nayarit-en-punto/projects/coordinaciones-morena"
OUT=ROOT/"out"
MEDIA=ROOT/"public/brands/nayarit-en-punto/projects/coordinaciones-morena/audio"
SOURCE=Path(sys.argv[1]).resolve()
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p,data): p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def norm(s):
    s="".join(c for c in unicodedata.normalize("NFKD",s.lower()) if not unicodedata.combining(c))
    s=re.sub(r"\b2023\b","dos mil veintitres",s)
    s=re.sub(r"\b2027\b","dos mil veintisiete",s)
    return re.findall(r"[^\W_]+",s,re.UNICODE)
OUT.mkdir(exist_ok=True)
manifest=read(SOURCE/"manifest.json")
audio=SOURCE/"narration.mp3"
if manifest.get("batch")!="nayarit-20261206-single-1461" or manifest.get("model")!="eleven_v4" or manifest.get("voiceId")!="vFfadXv092ei40kxCwlq" or manifest.get("status")!="generated-needs-listening-review":
    raise ValueError("Toma no aprobada para revisión")
if manifest.get("scriptSha256")!=digest(SRC/"narration.txt") or manifest.get("sha256")!=digest(audio) or manifest.get("bytes")!=audio.stat().st_size:
    raise ValueError("Huella de audio o guion distinta")
credits=manifest.get("actualCredits")
if type(credits) is not int or not 0<=credits<=1461: raise ValueError("Cargo no validado")
with av.open(str(audio)) as media:
    if not media.streams.audio or not media.duration: raise ValueError("Audio sin duración")
    duration=round(media.duration/1000)
scenes=read(SRC/"scenes.json")
if "\n\n".join(s["voice"] for s in scenes)!=(SRC/"narration.txt").read_text(encoding="utf-8").strip():
    raise ValueError("Guion no coincide con storyboard")
model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
segments,_=model.transcribe(str(audio),language="es",word_timestamps=True,beam_size=5,initial_prompt="Nayarit. Tepic. Morena. Tribunal Electoral. Claudia Sheinbaum. Coordinaciones municipales.",vad_filter=False,condition_on_previous_text=False)
words=[]; invalid=[]
for seg in segments:
    for w in seg.words or []:
        token=w.word.strip()
        if not norm(token): continue
        row={"text":token,"startMs":round(w.start*1000),"endMs":round(w.end*1000),"probability":w.probability}
        if not 0<=row["startMs"]<row["endMs"]<=duration+100 or (words and row["startMs"]<words[-1]["startMs"]):
            invalid.append(row);continue
        words.append(row)
expected=[];scene_for=[]
for i,s in enumerate(scenes):
    for token in norm(s["voice"]): expected.append(token);scene_for.append(i)
observed=[];word_for=[]
for i,w in enumerate(words):
    for token in norm(w["text"]): observed.append(token);word_for.append(i)
matcher=difflib.SequenceMatcher(a=expected,b=observed,autojunk=False)
matched=[[] for s in scenes]
for a,b,n in matcher.get_matching_blocks():
    for k in range(n): matched[scene_for[a+k]].append(word_for[b+k])
coverage=[len(matched[i])/scene_for.count(i) for i in range(len(scenes))]
diffs=[{"kind":tag,"expected":expected[a:b],"detected":observed[c:d]} for tag,a,b,c,d in matcher.get_opcodes() if tag!="equal"]
evidence={"version":1,"method":"faster-whisper small CPU int8; marcas observadas","audioSha256":digest(audio),"scriptSha256":digest(SRC/"narration.txt"),"durationMs":duration,"expectedTokens":len(expected),"detectedTokens":len(observed),"matchRatio":round(matcher.ratio(),6),"sceneCoverage":coverage,"differences":diffs,"invalidWords":invalid,"words":words,"status":"matched" if not diffs and not invalid else "needs-listening-review"}
write(OUT/"nayarit-alignment-evidence.json",evidence)
print(json.dumps({k:evidence[k] for k in ("status","durationMs","expectedTokens","detectedTokens","matchRatio","sceneCoverage","differences")},ensure_ascii=False))
if not words or matcher.ratio()<.95 or min(coverage)<.82 or len(invalid)>2:
    raise ValueError("Alineación insuficiente: conservar evidencia, revisar audio; no regenerar")
# Los cortes se anclan a tiempos realmente observados, sin interpolar palabras omitidas.
# Si el ASR tiene diferencias menores, los captions de revisión reflejan sus palabras observadas.
starts=[0]
for i in range(1,len(scenes)):
    last=max(matched[i-1]); first=min(matched[i])
    if first<=last or first-last>3: raise ValueError("Límite de escena ambiguo: "+str(i))
    starts.append(first)
starts.append(len(words))
if any(b<=a for a,b in zip(starts,starts[1:])): raise ValueError("Escenas vacías")
bounds=[0]
for i in starts[1:-1]:
    bounds.append(round((words[i-1]["endMs"]+words[i]["startMs"])*.5*30/1000))
bounds.append(math.ceil(duration*30/1000)+9)
timings=[b-a for a,b in zip(bounds,bounds[1:])]
if any(t<30 for t in timings): raise ValueError("Escena demasiado breve")
aligned=[[{k:w[k] for k in ("text","startMs","endMs")} for w in words[a:b]] for a,b in zip(starts,starts[1:])]
# Corrección editorial única, acotada al guion y evidencia de la toma original.
# No altera los tiempos observados ni declara aprobada la pronunciación.
corrections=[]
if manifest.get("sha256")=="cf912aca7db0cdf7844ff5dbec4a1aaae87607182604d922847c397eb1e133f3" and diffs==[{"kind":"replace","expected":["cargo"],"detected":["calgo"]}]:
    for w in aligned[0]:
        if norm(w["text"])==["calgo"]:
            original=w["text"]
            w["text"]=re.sub(r"calgo","cargo",original,flags=re.IGNORECASE)
            corrections.append({"observed":original,"display":w["text"],"startMs":w["startMs"],"endMs":w["endMs"],"requiresListening":True})
    if len(corrections)!=1: raise ValueError("Corrección editorial ambigua")
props={"timings":timings,"voice":False,"finalVoice":True,"alignedWords":aligned}
write(OUT/"coordinaciones-final-props.json",props)
write(OUT/"nayarit-voice-qa.json",{"actualCredits":credits,"durationMs":duration,"renderFrames":sum(timings),"alignmentStatus":evidence["status"],"matchRatio":evidence["matchRatio"],"differences":diffs,"captionCorrections":corrections,"sourceAudioSha256":manifest["sha256"],"model":manifest["model"],"voiceId":manifest["voiceId"]})
MEDIA.mkdir(parents=True,exist_ok=True)
shutil.copyfile(audio,MEDIA/"narration.mp3")
print("Escenas:",len(timings),"Duración total:",sum(timings)/30,"segundos")
