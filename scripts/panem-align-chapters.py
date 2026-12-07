"""Alineación local de tomas reales. Sin generación, sin API de pago."""
import hashlib, json, os, re, unicodedata, difflib
from pathlib import Path
import av
from faster_whisper import WhisperModel
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/"src/brands/axl-rivera/projects/panem-sistema-de-poder"
PUBLIC=ROOT/"public/brands/axl-rivera/projects/panem-sistema-de-poder"
VOICE=PUBLIC/"voice"
OUT=Path(os.environ.get("PANEM_ALIGNMENT_OUT","out/panem-alignment"))
OUT.mkdir(parents=True,exist_ok=True)
plan=json.loads((SRC/"production-plan.json").read_text(encoding="utf-8"))
manifest=json.loads((VOICE/"manifest.json").read_text(encoding="utf-8"))
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def norm(s):
    return tuple(re.findall(r"[^\W_]+","".join(c for c in unicodedata.normalize("NFKD",s.lower()) if not unicodedata.combining(c)),re.UNICODE))
def script_words(s): return [w for w in re.sub(r"\[[^\]]*\]","",s).split() if norm(w)]
model=None
for c in plan["chapters"]:
    name=c["slug"]
    audio=VOICE/(name+".mp3")
    if not audio.exists(): continue
    record=next((r for r in manifest["chapters"] if r["slug"]==name),None)
    if record is None or record["sha256"]!=digest(audio) or record.get("status") not in ("accepted-source","generated-needs-listening-review"):
        raise ValueError("Toma sin registro de origen aceptado: "+name)
    script_path=SRC/c["voiceFile"]
    if record.get("scriptSha256")!=digest(script_path): raise ValueError("Guion distinto de la toma: "+name)
    script=script_path.read_text(encoding="utf-8")
    expected=script_words(script)
    with av.open(str(audio)) as media:
        if not media.streams.audio or not media.duration: raise ValueError("Audio sin duración: "+name)
        duration=round(media.duration/1000)
    if model is None: model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
    segments,_=model.transcribe(str(audio),language="es",word_timestamps=True,beam_size=5,initial_prompt="Los juegos del hambre. Capitolio. Panem. Teselas. David Hume.",vad_filter=False,condition_on_previous_text=False)
    raw=[]
    for seg in segments:
        for w in seg.words or []:
            token=w.word.strip()
            if norm(token):
                raw.append({"text":token,"startMs":round(w.start*1000),"endMs":round(w.end*1000),"probability":w.probability})
    target=[norm(w) for w in expected]; actual=[norm(w["text"]) for w in raw]
    valid=all(0<=w["startMs"]<w["endMs"]<=duration and (i==0 or w["startMs"]>=raw[i-1]["startMs"]) for i,w in enumerate(raw))
    matcher=difflib.SequenceMatcher(a=target,b=actual,autojunk=False)
    result={"version":1,"chapter":name,"audioSha256":digest(audio),"scriptSha256":digest(script_path),"durationMs":duration,"method":"faster-whisper small CPU, word timestamps","status":"matched" if target==actual and valid else "needs-review","expectedWords":len(expected),"detectedWords":len(raw),"matchRatio":round(matcher.ratio(),6),"words":raw,"differences":[{"kind":tag,"expected":expected[i:j],"detected":[w["text"] for w in raw[k:l]]} for tag,i,j,k,l in matcher.get_opcodes() if tag!="equal"]}
    (OUT/(name+".json")).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("PANEM_ALIGNMENT_STATUS",name,result["status"],duration,result["expectedWords"],result["detectedWords"])
if not list(OUT.glob("*.json")): raise ValueError("No hay tomas aceptadas para alinear")
