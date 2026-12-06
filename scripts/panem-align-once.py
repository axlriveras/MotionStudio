import hashlib,json,os,re,unicodedata,difflib
from pathlib import Path
from faster_whisper import WhisperModel

folder=Path(os.environ["RUNNER_TEMP"])/"panem-approved-v4"
audio=folder/"narration.mp3"
assert hashlib.sha256(audio.read_bytes()).hexdigest()=="738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748", "Audio distinto del aprobado"
script="En Los juegos del hambre hay una contradicción que resulta fascinante. El Capitolio necesita a los distritos para alimentarse, generar energía y fabricar prácticamente todo lo que utiliza. Sin embargo, son esos mismos distritos los que viven sometidos a su autoridad.\n\n[curious] Entonces, ¿cómo consigue una sola ciudad dominar a quienes producen todo lo que necesita para sobrevivir?\n\nLa respuesta está en la propia estructura de Panem: su economía, sus instituciones y su capacidad para controlar lo que las personas creen."
def norm(s):
    s=unicodedata.normalize("NFKD", s.lower())
    return re.findall(r"[^\W_]+", "".join(c for c in s if not unicodedata.combining(c)),re.UNICODE)
expected=re.sub(r"\[[^\]]*\]","",script).split()
model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
segments,_=model.transcribe(str(audio),language="es",word_timestamps=True,beam_size=5,initial_prompt="Los juegos del hambre. Capitolio. Panem.",vad_filter=False,condition_on_previous_text=False)
raw=[]
for segment in segments:
    for w in segment.words or []:
        token=w.word.strip()
        if not norm(token): continue
        raw.append({"text":token,"startMs":round(w.start*1000),"endMs":round(w.end*1000),"probability":w.probability})
actual=[tuple(norm(w["text"])) for w in raw]
target=[tuple(norm(w)) for w in expected]
meta=json.loads((folder/"metadata.json").read_text())
if actual==target and all(w["endMs"]>w["startMs"]>=0 and w["endMs"]<=31243 and (i==0 or w["startMs"]>=raw[i-1]["startMs"]) for i,w in enumerate(raw)):
    aligned=[{"text":expected[i],"startMs":w["startMs"],"endMs":w["endMs"]} for i,w in enumerate(raw)]
    (folder/"words.json").write_text(json.dumps(aligned,ensure_ascii=False,indent=2)+"\n")
    meta.update({"alignmentStatus":"matched","alignmentMethod":"faster-whisper small CPU, word timestamps; transcript exact after normalization; requires audiovisual review","wordCount":len(aligned),"lastWordEndMs":aligned[-1]["endMs"]})
    print("Alineación automática: texto coincide; palabras:",len(aligned))
else:
    matcher=difflib.SequenceMatcher(a=target,b=actual,autojunk=False)
    print("Revisión requerida. Palabras previstas:",len(target),"detectadas:",len(actual),"coincidencia:",round(matcher.ratio(),3))
    for tag,i,j,k,l in matcher.get_opcodes():
        if tag!="equal": print("Diferencia:",tag,expected[i:j],[w["text"] for w in raw[k:l]])
    meta.update({"alignmentStatus":"needs_review","alignmentMethod":"faster-whisper small CPU; discrepancias con guion; no se incorporan tiempos sin revisar","wordCount":0,"lastWordEndMs":None})
(folder/"metadata.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
(folder/"alignment-review.json").write_text(json.dumps(raw,ensure_ascii=False,indent=2)+"\n")
