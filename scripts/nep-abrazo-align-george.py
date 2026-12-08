"""Align a single authorized George take locally, preserving all source evidence.
Never call TTS or paid transcription here. Do not silently force a mismatched take.
"""
import json, re, sys, unicodedata, difflib, hashlib, math, subprocess, wave
from pathlib import Path
from faster_whisper import WhisperModel
root=Path(__file__).resolve().parents[1]
project=root/"src/brands/nayarit-en-punto/projects/el-ultimo-abrazo"
source=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=True)
audio=source/"narration.mp3"
read=lambda p:json.loads(p.read_text(encoding="utf-8"))
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def save(name,obj):
    (out/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
manifest=read(source/"manifest.json")
if manifest.get("batch")!="nep-abrazo-20261208-single-1783" or manifest.get("voiceId")!="vFfadXv092ei40kxCwlq" or manifest.get("model")!="eleven_v4" or manifest.get("status")!="generated-needs-listening-review":
    raise ValueError("Unverified synthesis")
if not isinstance(manifest.get("actualCredits"),int) or not 0<=manifest["actualCredits"]<=1783 or digest(audio)!=manifest.get("sha256") or digest(project/"narration.txt")!=manifest.get("scriptSha256"):
    raise ValueError("Audio, script or charge unverified")
plan=read(project/"plan.json")
shots=plan["shots"]
if "\n\n".join(s["narration"] for s in shots)!=(project/"narration.txt").read_text(encoding="utf-8").strip():raise ValueError("Script mismatch")
def norm(s):
    s="".join(c for c in unicodedata.normalize("NFKD",s.lower()) if not unicodedata.combining(c))
    for a,b in {"2026":"dos mil veintiseis","70":"setenta","64":"sesenta y cuatro","12":"doce","10":"diez","4":"cuatro"}.items():
        s=re.sub(r"\b"+a+r"\b",b,s)
    return re.findall(r"[^\W_]+",s,re.UNICODE)
duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(audio)],text=True).strip())
model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
segments,_=model.transcribe(str(audio),language="es",word_timestamps=True,beam_size=5,initial_prompt="Tepic, Nayarit. Lomas del Encanto. Jürgen y Brigitte. Fiscalía de Nayarit. Nayarit en Punto.",vad_filter=False,condition_on_previous_text=False)
words=[];invalid=[]
for seg in segments:
    for w in seg.words or []:
        token=w.word.strip()
        if not norm(token):continue
        row={"text":token,"startMs":round(w.start*1000),"endMs":round(w.end*1000),"probability":w.probability}
        if not 0<=row["startMs"]<row["endMs"]<=duration*1000+100 or (words and row["startMs"]<words[-1]["startMs"]):
            invalid.append(row);continue
        words.append(row)
expected=[];scene_for=[]
for i,s in enumerate(shots):
    for t in norm(s["narration"]):expected.append(t);scene_for.append(i)
observed=[];word_for=[]
for i,w in enumerate(words):
    for t in norm(w["text"]):observed.append(t);word_for.append(i)
matcher=difflib.SequenceMatcher(a=expected,b=observed,autojunk=False)
matched=[[] for _ in shots]
for a,b,n in matcher.get_matching_blocks():
    for k in range(n):matched[scene_for[a+k]].append(word_for[b+k])
coverage=[len(matched[i])/scene_for.count(i) for i in range(len(shots))]
diffs=[{"kind":tag,"expected":expected[a:b],"detected":observed[c:d]} for tag,a,b,c,d in matcher.get_opcodes() if tag!="equal"]
evidence={"version":1,"method":"faster-whisper small CPU int8; observed word timestamps","audioSha256":digest(audio),"durationMs":round(duration*1000),"expectedTokens":len(expected),"observedTokens":len(observed),"matchRatio":matcher.ratio(),"sceneCoverage":coverage,"differences":diffs,"invalidWords":invalid,"words":words,"actualCredits":manifest["actualCredits"]}
save("alignment-evidence.json",evidence)
print(json.dumps({k:evidence[k] for k in ["durationMs","matchRatio","sceneCoverage","differences"]},ensure_ascii=False))
if not words or matcher.ratio()<.95 or min(coverage)<.80 or len(invalid)>2:
    raise ValueError("Alignment needs listening review; no regeneration")
# Use midpoints in observed gaps; never cut across an observed word.
bounds=[0.0]
for i in range(1,len(shots)):
    last=max(matched[i-1]);first=min(matched[i])
    if first!=last+1:raise ValueError("Ambiguous scene boundary "+str(i))
    lo=words[last]["endMs"]/1000;hi=words[first]["startMs"]/1000
    if hi<lo:raise ValueError("Overlapping observed words at scene boundary "+str(i))
    bounds.append((lo+hi)/2)
bounds.append(duration)
if any(b<=a for a,b in zip(bounds,bounds[1:])):raise ValueError("Nonmonotonic boundaries")
# Fit into the fixed approved visual timeline. Preserve pitch; only speed up
# when necessary, and reject stretches beyond a conservative 20%.
sr=48000
timing=[];pcm=bytearray();aligned=[]
for i,s in enumerate(shots):
    a,b=bounds[i:i+2];slot=(s["end"]-s["from"])/plan["fps"]
    # Use small margins rather than clipping source tails; original gap retained.
    available=slot-.16
    rate=max(1,(b-a)/available)
    timing.append({"id":s["id"],"from":s["from"],"end":s["end"],"sourceStart":a,"sourceEnd":b,"slotSeconds":slot,"tempo":rate})
    if rate>1.20:
        save("timing-review.json",{"status":"requires-timeline-adjustment","scenes":timing})
        raise ValueError("Natural speech needs a longer slot; do not regenerate or cut words: "+s["id"])
    # FFmpeg processes the whole source with atrim to avoid imprecise MP3 seeks.
    cmd=["ffmpeg","-v","error","-nostdin","-i",str(audio),"-af",f"atrim=start={a:.6f}:end={b:.6f},asetpts=PTS-STARTPTS,atempo={rate:.8f},aresample={sr}","-ac","1","-f","s16le","-"]
    block=subprocess.check_output(cmd)
    capacity=round(slot*sr)*2
    lead=round(.05*sr)*2
    if len(block)+lead>capacity:raise ValueError("Tempo filter output exceeds slot; no truncation")
    pcm.extend(bytes(lead));pcm.extend(block);pcm.extend(bytes(capacity-lead-len(block)))
    for w in words:
        if w["startMs"]/1000>=a and w["endMs"]/1000<=b+.001:
            start=s["from"]/plan["fps"]+.05+(w["startMs"]/1000-a)/rate
            end=s["from"]/plan["fps"]+.05+(w["endMs"]/1000-a)/rate
            aligned.append({"text":w["text"],"startMs":round(start*1000),"endMs":round(end*1000),"scene":s["id"]})
if len(pcm)!=130*sr*2:raise ValueError("Unexpected fixed timeline length")
wav=out/"locucion-george-130s.wav"
with wave.open(str(wav),"wb") as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes(pcm)
save("words-conformed.json",aligned)
save("timing-review.json",{"status":"conformed-needs-listening-review","scenes":timing,"durationSeconds":130,"sourceAudioSha256":digest(audio),"conformedSha256":digest(wav),"matchRatio":matcher.ratio(),"actualCredits":manifest["actualCredits"]})
print("Fixed 130-second voice track assembled; listen before publication.")
