#!/usr/bin/env python3
"""Native-resolution master of the approved George V4 cut.
No paid services; retain the original approved voice at natural speed.
Render source timeline without guide watermark, conform picture to observed
word-gap cuts, rebuild the approved procedural bed and master audio.
"""
from pathlib import Path
import hashlib,json,subprocess,re,sys,tempfile,wave
import numpy as np
from scipy.signal import lfilter

ROOT=Path(__file__).resolve().parents[1]
PROJECT=ROOT/"src/brands/nayarit-en-punto/projects/el-ultimo-abrazo"
C=json.loads((PROJECT/"master-cue.json").read_text(encoding="utf-8"))
P=json.loads((PROJECT/"plan.json").read_text(encoding="utf-8"))
SR=48000
N=130*SR

def save_json(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def sha(path):
    with path.open("rb") as f:return hashlib.file_digest(f,"sha256").hexdigest()
def run(args):
    p=subprocess.run([str(a) for a in args],text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if p.returncode:raise RuntimeError("Command failed: "+str(args[0])+"\n"+p.stderr[-6000:])
    return p
def probe(path):return json.loads(run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",path]).stdout)
def stream(path,kind):return next(s for s in probe(path)["streams"] if s["codec_type"]==kind)
def ff(args):return run(["ffmpeg","-v","error","-xerror","-nostdin",*args])
def video_check(path,count):
    v=stream(path,"video")
    if not (v["codec_name"]=="h264" and v["width"]==1080 and v["height"]==1920 and v["pix_fmt"]=="yuv420p" and v["avg_frame_rate"]=="30/1" and int(v["nb_frames"])==count and abs(float(v["duration"])-count/30)<=.034):
        raise ValueError("Unexpected native video stream "+str(path))
    return v
def check_plan():
    assert C["fps"]==P["fps"]==30 and C["frames"]==P["durationFrames"]==3900
    assert C["width"]==1080 and C["height"]==1920 and len(C["shots"])==len(P["shots"])==20
    assert hashlib.sha256(("\n\n".join(s["narration"] for s in P["shots"])+"\n").encode()).hexdigest()==C["voice"]["scriptSha256"]
    for key,end in [("from","end"),("targetFrom","targetEnd")]:
        cursor=0
        for s in C["shots"]:
            assert s[key]==cursor and s[end]>cursor
            cursor=s[end]
        assert cursor==3900
    cursor=0
    for b in C["chunks"]:
        assert b["from"]==cursor and b["end"]>cursor
        cursor=b["end"]
    assert cursor==3900
    for s,p in zip(C["shots"],P["shots"]):
        assert (s["id"],s["from"],s["end"])==(p["id"],p["from"],p["end"])
        b=next(x for x in C["chunks"] if x["id"]==s["chunk"])
        assert b["from"]<=s["from"]<s["end"]<=b["end"] and 0<=s["hold"]<s["targetEnd"]-s["targetFrom"]
def prepare_audio(source,out):
    m=json.loads((source/"manifest.json").read_text())
    original=source/"narration.mp3"
    v=C["voice"]
    if m.get("status")!="generated-needs-listening-review" or m.get("voiceId")!=v["voiceId"] or m.get("model")!=v["model"] or m.get("actualCredits")!=785 or m.get("scriptSha256")!=v["scriptSha256"] or m.get("sha256")!=v["sha256"] or sha(original)!=v["sha256"]:
        raise ValueError("Original voice provenance mismatch; do not generate another take")
    if abs(float(stream(original,"audio")["duration"])-127.6)>.06:raise ValueError("Unexpected original duration")
    voice=out/"voice-130s.wav";bedfile=out/"ambience-130s.wav";master=out/"master.wav"
    ff(["-i",original,"-af","aformat=channel_layouts=mono,aresample=48000,adelay=200:all=1,apad,atrim=end_sample=6240000","-ac","1","-c:a","pcm_s16le",voice])
    # Rebuild the very same approved original room tone and cues. No sampled music.
    t=np.arange(N)/SR;r=np.random.default_rng(9173);n=r.uniform(-1,1,N).astype(np.float32)
    lo=lfilter([.009],[1,-.991],n).astype(np.float32);slow=lfilter([.00045],[1,-.99955],n).astype(np.float32)
    fade=np.clip(np.minimum(t/2,(130-t)/2),0,1)
    bed=(.73+.27*np.sin(2*np.pi*t*.073))*(np.sin(2*np.pi*(43*t+.16*np.sin(t*.23)))+.46*np.sin(2*np.pi*62.5*t))*.021+lo*.095+slow*.11
    interiors={"umbral","identidad","indicios","fiscalia","incognita","lineas","consulado","estado","cierre-umbral","cierre-pregunta"}
    street={"vecinos","silencio"}
    def room(k):return 1 if k in interiors else .35 if k in street else .1
    prev=C["shots"][0]["id"]
    for s in C["shots"]:
        start=s["targetFrom"]/30;end=s["targetEnd"]/30;a=round(start*SR);b=round(end*SR);k=s["id"];age=t[a:b]-start;blend=np.clip(age/.55,0,1)
        rm=room(prev)*(1-blend)+room(k)*blend;st=(prev in street)*(1-blend)+(k in street)*blend
        pulse=np.exp(-age*2.3)*(1 if k in {"gancho","abrazo","causa","lineas","cierre"} else .3)
        bed[a:b]+=pulse*(np.sin(2*np.pi*53*t[a:b])*.036+lo[a:b]*.04)+rm*(lo[a:b]*.021+.003*np.sin(2*np.pi*83*t[a:b]))+st*lo[a:b]*.052
        if k in {"fecha","identidad","fiscalia","consulado"}:
            c=min(b,a+round(.38*SR));u=t[a:c]-start;bed[a:c]+=np.sin(np.pi*u/.38)**2*(n[a:c]-lo[a:c])*.012
        prev=k
    bed+=np.clip(np.minimum(t/.22,(C["shots"][2]["targetFrom"]/30-t)/1.5),0,1)*(.008*np.sin(2*np.pi*120*t)+.0028*np.sin(2*np.pi*240*t)+lo*.016)
    for q in [25,31,34,37,39.7,42.4,49,53.6,63,66.45,74,77.2,81,92,98,101,104,107,113,118,125]:
        a=round(q*SR);b=min(N,a+SR);age=t[a:b]-q
        bed[a:b]+=np.minimum(1,age/.06)*np.exp(-age/.2)*((n[a:b]-lo[a:b])*.009+np.sin(2*np.pi*98*t[a:b])*.0045)
    with wave.open(str(bedfile),"wb") as w:
        w.setparams((1,2,SR,0,"NONE","not compressed"));w.writeframes(np.rint(np.clip(bed*fade,-1,1)*32767).astype("<i2").tobytes())
    def measure(path):
        p=run(["ffmpeg","-hide_banner","-nostats","-i",path,"-vn","-af","loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json","-f","null","-"])
        return json.loads(re.findall(r"\{[^{}]+\}",p.stderr,re.S)[-1])
    graph="[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=65,acompressor=threshold=0.14:ratio=2:attack=15:release=130[voice];[voice]asplit=2[v][key];[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.80[bed];[bed][key]sidechaincompress=threshold=0.045:ratio=2.8:attack=25:release=240:knee=2.5[duck];[v][duck]amix=inputs=2:duration=first:normalize=0,atrim=duration=130,asetpts=PTS-STARTPTS[mix]"
    with tempfile.TemporaryDirectory() as tmp:
        mix=Path(tmp)/"mix.wav"
        ff(["-i",voice,"-i",bedfile,"-filter_complex",graph,"-map","[mix]","-c:a","pcm_f32le",mix])
        a=measure(mix)
        f="loudnorm=I=-16:TP=-1.5:LRA=7:measured_I="+a["input_i"]+":measured_TP="+a["input_tp"]+":measured_LRA="+a["input_lra"]+":measured_thresh="+a["input_thresh"]+":offset="+a["target_offset"]+":linear=true,aresample=48000,apad,atrim=end_sample=6240000"
        ff(["-i",mix,"-af",f,"-ac","2","-c:a","pcm_s24le",master])
    q=stream(master,"audio");m=measure(master)
    if int(q["sample_rate"])!=48000 or q["channels"]!=2 or abs(float(q["duration"])-130)>.0001 or abs(float(m["input_i"])+16)>1 or float(m["input_tp"])>-1:raise ValueError("Audio master QC failed")
    save_json(out/"audio-qa.json",{"durationSeconds":130,"voiceSourceSha256":v["sha256"],"credits":785,"noNewSynthesis":True,"naturalVoiceSpeed":1,"leadMs":200,"masterSha256":sha(master),"measurements":m,"notice":"Original approved take; recreated same mixing algorithm. ASR differences remain for editorial listening review."})
    return master

def assemble(blocks,source,out):
    check_plan()
    out.mkdir(parents=True,exist_ok=False)
    master=prepare_audio(source,out)
    parts=out/"parts";parts.mkdir()
    sources={}
    for b in C["chunks"]:
        path=blocks/("nep-hd-block-"+b["id"])/("block-"+b["id"]+".mp4")
        video_check(path,b["end"]-b["from"]);sources[b["id"]]=path
    for i,s in enumerate(C["shots"]):
        b=next(x for x in C["chunks"] if x["id"]==s["chunk"])
        src=sources[s["chunk"]];start=s["from"]-b["from"];count=s["end"]-s["from"];target=s["targetEnd"]-s["targetFrom"];active=target-s["hold"]
        vf=f"trim=end_frame={count},setpts=(PTS-STARTPTS)*{active/count:.12f},fps=30,tpad=stop_mode=clone:stop_duration={(target-active)/30+.1:.6f},trim=end_frame={target},setpts=N/(30*TB),format=yuv420p"
        part=parts/f"{i:02d}.mp4"
        ff(["-ss",f"{start/30:.9f}","-i",src,"-map","0:v:0","-an","-vf",vf,"-frames:v",str(target),"-c:v","libx264","-preset","fast","-crf","15","-threads","2","-pix_fmt","yuv420p","-r","30","-video_track_timescale","90000",part])
        video_check(part,target)
        print("Conformed",s["id"],target,"frames",flush=True)
    listing=parts/"concat.txt";listing.write_text("".join(f"file '{i:02d}.mp4'\n" for i in range(20)))
    final=out/"el-ultimo-abrazo-master-hd.mp4"
    ff(["-f","concat","-safe","0","-i",listing,"-i",master,"-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-b:a","256k","-movflags","+faststart",final])
    video_check(final,3900)
    a=stream(final,"audio")
    if a["codec_name"]!="aac" or int(a["sample_rate"])!=48000 or a["channels"]!=2 or abs(float(a["duration"])-130)>.06:raise ValueError("Final audio format/duration mismatch")
    ff(["-i",final,"-f","null","-"])
    save_json(out/"probe.json",probe(final))
    save_json(out/"master-manifest.json",{"sourceCommit":C["sourceCommit"],"voice":C["voice"],"sources":{k:sha(v) for k,v in sources.items()},"cueSha256":sha(PROJECT/"master-cue.json"),"outputSha256":sha(final),"frames":3900,"durationSeconds":130,"resolution":[1080,1920],"fps":30,"guide":False,"notice":"Native HD master generated; visual/audio review still required before publication."})
    print("Native HD master validated.",flush=True)

if __name__=="__main__":
    check_plan()
    if sys.argv[1:]==["--check-only"]:print("20 contiguous shots, 6 native blocks, 3900 frames; exact source script verified.")
    else:
        if len(sys.argv)!=4:raise SystemExit("Usage: nep-abrazo-master.py <block artifacts> <original voice folder> <new output dir>")
        assemble(*[Path(x).resolve() for x in sys.argv[1:]])
