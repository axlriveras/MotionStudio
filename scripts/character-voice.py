#!/usr/bin/env python3
"""Local-only voice design, reusable synthetic references and track assembly.
Requires numpy, soundfile and FFmpeg; MLX-Audio only for design/synthesize.
No network or paid API calls from this script. Use existing local model paths.
"""
import argparse
import json
import os
import platform
import importlib.util
import shutil
import wave
from pathlib import Path
import subprocess
import sys
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
PROJECT = "brands/axl-rivera/projects/character-studio-pilot"
DEFAULT_DIALOGUE = ROOT / "src" / PROJECT / "dialogue.json"
RATE = 48000
SPEAKERS = ("Luma", "Nox")

def takes_for(plan):
    for cue in plan["cues"]:
        for who in SPEAKERS if cue["speaker"] == "Both" else (cue["speaker"],):
            yield cue, who, f'{cue["id"]}-{who}.wav'

def load_local_model(directory):
    path = Path(directory).expanduser().resolve()
    if not path.is_dir() or not (path / "config.json").is_file():
        raise SystemExit("Provide an existing downloaded model directory with config.json.")
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    from mlx_audio.tts.utils import load_model
    return load_model(str(path))

def write_generated(path, results, model):
    if path.exists():
        raise FileExistsError(path)
    chunks = [np.asarray(result.audio, dtype=np.float32).reshape(-1) for result in results]
    if not chunks:
        raise RuntimeError("No generated audio")
    samples = np.concatenate(chunks)
    if not len(samples) or not np.isfinite(samples).all():
        raise RuntimeError("Invalid generated samples")
    sf.write(path, samples, model.sample_rate, subtype="PCM_16")

def design(args, plan):
    args.takes.mkdir(parents=True, exist_ok=True)
    model = load_local_model(args.model_dir)
    for who in SPEAKERS:
        profile = plan["voices"][who]
        target = args.takes / f"reference-{who}.wav"
        if target.exists():
            raise FileExistsError(target)
        write_generated(target, model.generate_voice_design(
            text=profile["reference"], language="Spanish",
            instruct=profile["direction"]), model)
    print("Listen to both references and approve their exact transcript before synthesis.")

def synthesize(args, plan):
    if not args.approve_synthetic_references:
        raise SystemExit("Listen to the original synthetic references first; approval is required.")
    for who in SPEAKERS:
        if not (args.takes / f"reference-{who}.wav").is_file():
            raise FileNotFoundError(f"reference-{who}.wav")
    model = load_local_model(args.model_dir)
    for cue, who, name in takes_for(plan):
        target = args.takes / name
        if target.exists():
            raise FileExistsError(target)
        write_generated(target, model.generate(text=cue["text"], language="Spanish",
            ref_audio=str(args.takes / f"reference-{who}.wav"),
            ref_text=plan["voices"][who]["reference"]), model)
    print("Listen to all takes and verify language, expression and script before assembly.")

def probe(args, plan):
    """Read-only check: no package installation, network, or model loading."""
    def available(name):
        return importlib.util.find_spec(name) is not None
    def model_ready(path):
        if not path:
            return False
        p = Path(path).expanduser()
        return p.is_file() and p.with_suffix(p.suffix + ".json").is_file()
    print(json.dumps({
        "platform": platform.system(), "arch": platform.machine(),
        "python": platform.python_version(),
        "mlxAudioInstalled": available("mlx_audio"),
        "piperInstalled": available("piper_tts") or available("piper"),
        "ffmpeg": shutil.which(args.ffmpeg),
        "piperLocalModelsReady": {
            "Luma": model_ready(args.luma_model), "Nox": model_ready(args.nox_model)
        },
        "expectedTakes": [name for _, _, name in takes_for(plan)]
    }, indent=2))

def piper_synthesize(args, plan):
    """Use explicitly supplied, already downloaded Mexican Spanish voice models."""
    if not args.voice_licenses_reviewed:
        raise SystemExit("Review the individual model cards and listen to the voices first.")
    if not args.luma_model or not args.nox_model:
        raise SystemExit("Supply --luma-model and --nox-model, pointing to local ONNX files.")
    paths = {who: Path(path).expanduser().resolve() for who, path in
             (("Luma", args.luma_model), ("Nox", args.nox_model))}
    if paths["Luma"] == paths["Nox"]:
        raise ValueError("Select different voice models for the two characters.")
    for who, path in paths.items():
        cfg = path.with_suffix(path.suffix + ".json")
        if path.suffix != ".onnx" or not path.is_file() or not cfg.is_file():
            raise FileNotFoundError(f"Missing local ONNX/config for {who}: {path}")
        config = json.loads(cfg.read_text(encoding="utf-8"))
        if config.get("language", {}).get("code") != "es_MX":
            raise ValueError(f"Expected a Mexican Spanish voice for {who}")
    try:
        from piper_tts import PiperVoice, SynthesisConfig
    except ModuleNotFoundError as exc:
        if exc.name != "piper_tts":
            raise
        from piper import PiperVoice, SynthesisConfig
    args.takes.mkdir(parents=True, exist_ok=True)
    targets = [(cue, who, args.takes / name) for cue, who, name in takes_for(plan)]
    if len({target for _, _, target in targets}) != len(targets):
        raise ValueError("Duplicate output take names")
    for _, _, target in targets:
        if target.exists():
            raise FileExistsError(target)
    voices = {who: PiperVoice.load(str(path)) for who, path in paths.items()}
    for cue, who, target in targets:
        # Timbre comes from the selected voice, not artificial pitch shifting.
        cfg = SynthesisConfig(length_scale=.94 if who == "Luma" else .98,
                              noise_scale=.667, noise_w_scale=.8)
        with target.open("xb") as raw:
            with wave.open(raw, "wb") as wav:
                voices[who].synthesize_wav(cue["text"], wav, syn_config=cfg)
        print(f"Generated {target}")
    print("Listen to all six takes before assembling. No phoneme timestamps are inferred.")

def decode(path, ffmpeg):
    result = subprocess.run([ffmpeg, "-v", "error", "-i", str(path), "-af",
        "highpass=f=75,lowpass=f=12000", "-ar", str(RATE), "-ac", "1",
        "-f", "f32le", "-"], check=True, stdout=subprocess.PIPE)
    y = np.frombuffer(result.stdout, dtype="<f4").copy()
    if not len(y) or not np.isfinite(y).all():
        raise ValueError(f"Empty or invalid audio: {path}")
    return y

def trim(y):
    # Only remove leading/trailing silence; retain internal pauses.
    peak = float(np.max(np.abs(y)))
    if peak < .0005:
        raise ValueError("Silent voice take")
    active = np.flatnonzero(np.abs(y) > max(.001, peak*.012))
    return y[max(0, active[0]-int(.025*RATE)):
             min(len(y), active[-1]+int(.045*RATE))].copy()

def fit(y, samples, ffmpeg):
    ratio = len(y)/samples
    if ratio > 1.12:
        raise ValueError(f"Take needs {ratio:.2f}x speed; re-record instead of distorting dialogue")
    if ratio > 1:
        # Small tempo change only, preserving pitch. Recheck actual output length.
        result = subprocess.run([ffmpeg,"-v","error","-f","f32le","-ar",str(RATE),
            "-ac","1","-i","-","-af",f"atempo={ratio:.8f}","-f","f32le","-"],
            input=y.astype("<f4").tobytes(),stdout=subprocess.PIPE,check=True)
        y = np.frombuffer(result.stdout,dtype="<f4").copy()
    if len(y) > samples:
        if len(y)-samples > RATE*.03:
            raise ValueError("Tempo fitting did not fit the cue")
        y = y[:samples].copy()
    fade = min(len(y)//2, int(.018*RATE))
    if fade:
        y[:fade] *= np.linspace(0,1,fade)
        y[-fade:] *= np.linspace(1,0,fade)
    rms = float(np.sqrt(np.mean(y*y)))
    y *= min(.12/max(rms,1e-7), .72/max(float(np.max(np.abs(y))),1e-7))
    return y

def assemble(args, plan):
    fps, frames = plan["fps"], plan["frames"]
    if not isinstance(fps,int) or fps<=0 or RATE%fps or not isinstance(frames,int) or frames<=0:
        raise ValueError("Invalid timeline")
    spf = RATE//fps
    mix = np.zeros((frames*spf, 2), dtype=np.float32)
    envelope = {who:[0.0]*frames for who in SPEAKERS}
    last_end = {who:0 for who in SPEAKERS}
    reports = []
    for cue, who, name in takes_for(plan):
        start, end = cue["from"], cue["end"]
        if not (last_end[who]<=start<end<=frames):
            raise ValueError("Invalid or overlapping cue")
        last_end[who] = end
        raw = trim(decode(args.takes / name,args.ffmpeg))
        y = fit(raw,(end-start)*spf-int(.025*RATE),args.ffmpeg)
        offset = start*spf
        pan = -.18 if who=="Luma" else .18
        mix[offset:offset+len(y),0] += y*np.sqrt((1-pan)/2)
        mix[offset:offset+len(y),1] += y*np.sqrt((1+pan)/2)
        for frame in range(start,end):
            pos=(frame-start)*spf
            block=y[pos:pos+spf]
            level=float(np.sqrt(np.mean(block*block))) if len(block) else 0
            envelope[who][frame]=round(min(1,level/.14),4)
        reports.append({"file":name,"durationSeconds":round(len(y)/RATE,4),"startFrame":start})
    if args.ambience:
        bed, rate=sf.read(args.ambience,dtype="float32",always_2d=True)
        if rate!=RATE or bed.shape[0]!=len(mix) or bed.shape[1] not in (1,2) or not np.isfinite(bed).all():
            raise ValueError("Ambience must be finite, full timeline length, mono/stereo WAV at 48 kHz.")
        mix += bed*.18
    mix *= min(1,.80/max(float(np.max(np.abs(mix))),1e-7))
    dest = ROOT/"public"/PROJECT/"voice-local"/f"{args.name}.wav"
    props = ROOT/"out"/"character-studio"/f"{args.name}.json"
    if dest.exists() or props.exists():
        raise FileExistsError("Choose a new --name; no overwrite.")
    manifest={"track":str(dest.relative_to(ROOT/"public").as_posix()),"fps":fps,"frames":frames,"envelope":envelope}
    if args.visemes:
        visemes=json.loads(args.visemes.read_text(encoding="utf-8"))
        for who, rows in visemes.items():
            if who not in SPEAKERS: raise ValueError("Unknown viseme speaker")
            previous=0
            for row in rows:
                a,b=row["from"],row["end"]
                if type(a) is not int or type(b) is not int or not previous<=a<b<=frames or row["shape"] not in ("rest","A","E","I","O","U","MBP","FV"):
                    raise ValueError("Invalid aligned viseme cue")
                previous=b
        manifest["visemes"]=visemes
    dest.parent.mkdir(parents=True,exist_ok=True)
    props.parent.mkdir(parents=True,exist_ok=True)
    sf.write(dest,mix,RATE,subtype="PCM_16")
    props.write_text(json.dumps({"voice":manifest},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"track":str(dest),"props":str(props),"takes":reports,"durationSeconds":frames/fps,"phonemeAlignment":bool(args.visemes)},ensure_ascii=False,indent=2))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode",choices=["probe","design","synthesize","piper","assemble"])
    parser.add_argument("--dialogue",type=Path,default=DEFAULT_DIALOGUE)
    parser.add_argument("--takes",type=Path,required=True)
    parser.add_argument("--model-dir")
    parser.add_argument("--luma-model")
    parser.add_argument("--nox-model")
    parser.add_argument("--voice-licenses-reviewed",action="store_true")
    parser.add_argument("--approve-synthetic-references",action="store_true")
    parser.add_argument("--ffmpeg",default="ffmpeg")
    parser.add_argument("--ambience",type=Path)
    parser.add_argument("--visemes",type=Path)
    parser.add_argument("--name",default="v3")
    args=parser.parse_args()
    import re
    if not re.fullmatch(r"[a-zA-Z0-9_-]+",args.name):
        parser.error("Invalid --name")
    if args.mode in ("design","synthesize") and not args.model_dir:
        parser.error("--model-dir must point to an existing local model")
    plan=json.loads(args.dialogue.read_text(encoding="utf-8"))
    # Do not allow input-provided cue IDs to escape the takes directory.
    if any(not re.fullmatch(r"[a-zA-Z0-9_-]+",c["id"]) or c["speaker"] not in (*SPEAKERS,"Both") for c in plan["cues"]):
        parser.error("Invalid cue ID or speaker")
    {"probe":probe,"design":design,"synthesize":synthesize,"piper":piper_synthesize,"assemble":assemble}[args.mode](args,plan)

if __name__=="__main__":
    main()
