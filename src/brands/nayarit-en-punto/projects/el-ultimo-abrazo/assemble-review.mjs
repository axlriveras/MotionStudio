// Reuse verified review exports; render only the intervals changed since
// the user-approved V7/V12/V13/V14 cuts. No provider calls or media in Git.
// Usage: node assemble-review.mjs <inputsDir> <patchesDir> <outputDir>
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const [inputs,patches,output]=process.argv.slice(2);
if(!inputs||!patches||!output)throw Error('Usage: node assemble-review.mjs <inputsDir> <patchesDir> <outputDir>');
const pub='public/brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview';
const files=[
 {name:'v7',path:join(inputs,'v7','apertura-v7.mp4'),frames:750,run:47970543110,artifact:16128321691},
 {name:'v12',path:join(inputs,'v12','escenas-3d-v12.mp4'),frames:600,run:48077462486,artifact:16177015358},
 {name:'patch-a',path:join(patches,'patch-a.mp4'),frames:420},
 {name:'v13',path:join(inputs,'v13','investigacion-3d-v13.mp4'),frames:870,run:48082149739,artifact:16179765447},
 {name:'patch-b',path:join(patches,'patch-b.mp4'),frames:450},
 {name:'v14',path:join(inputs,'v14','cierre-3d-v14.mp4'),frames:1680,run:48089056337,artifact:16183332432},
 {name:'patch-c',path:join(patches,'patch-c.mp4'),frames:180}
];
// In/out use exact source frame numbers, not keyframe-based seeks.
const segments=[
 {input:0,start:0,end:750,globalFrom:0},
 {input:1,start:0,end:180,globalFrom:750},
 {input:2,start:0,end:420,globalFrom:930},
 {input:3,start:0,end:420,globalFrom:1350},
 {input:4,start:0,end:450,globalFrom:1770},
 {input:5,start:0,end:360,globalFrom:2220},
 {input:6,start:0,end:180,globalFrom:2580},
 {input:5,start:540,end:1680,globalFrom:2760},
];
let cursor=0;
for(const s of segments){
 if(s.globalFrom!==cursor||s.start<0||s.end<=s.start||s.end>files[s.input].frames)throw Error('Noncontiguous assembly plan');
 cursor+=s.end-s.start;
}
if(cursor!==3900)throw Error('Expected exactly 3900 frames');
const probe=path=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path],{encoding:'utf8'}));
const sha256=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const ffmpeg=args=>{const r=spawnSync('ffmpeg',['-hide_banner','-v','error','-xerror',...args],{stdio:'inherit'});if(r.status!==0)throw Error('ffmpeg failed '+(r.error?.message||r.status));};
const verifyVideo=(v,frames,name)=>{
 if(!v||v.width!==540||v.height!==960||v.codec_name!=='h264'||v.pix_fmt!=='yuv420p'||v.avg_frame_rate!=='30/1'||Number(v.nb_frames)!==frames||Math.abs(Number(v.duration)-frames/30)>.034)throw Error('Invalid review source '+name);
};
for(const f of files){
 if(!existsSync(f.path))throw Error('Missing '+f.path);
 verifyVideo(probe(f.path).streams.find(s=>s.codec_type==='video'),f.frames,f.name);
 f.sha256=sha256(f.path);
}
const guide=join(pub,'guide.wav'),ambience=join(pub,'ambience.wav');
for(const path of [guide,ambience]){
 const a=probe(path).streams.find(s=>s.codec_type==='audio');
 if(!a||Math.abs(Number(a.duration)-130)>.005)throw Error('Expected 130-second PCM track '+path);
}
mkdirSync(output,{recursive:true});
const out=join(output,'el-ultimo-abrazo-v15.mp4');
if(existsSync(out))throw Error('Refusing to overwrite existing review cut');
const filters=['[5:v]split=2[v14a][v14b]'];
segments.forEach((s,i)=>{
 const source=s.input===5?(i===5?'v14a':'v14b'):s.input+':v';
 filters.push('['+source+']trim=start_frame='+s.start+':end_frame='+s.end+',setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v'+i+']');
});
filters.push(segments.map((_,i)=>'[v'+i+']').join('')+'concat=n='+segments.length+':v=1:a=0[video]');
filters.push("[7:a][8:a]amix=inputs=2:duration=first:weights='1 0.8':normalize=0,atrim=duration=130,asetpts=PTS-STARTPTS,aresample=48000[audio]");
ffmpeg(['-nostdin',...files.flatMap(f=>['-i',f.path]),'-i',guide,'-i',ambience,'-filter_complex_threads','2','-filter_complex',filters.join(';'),'-map','[video]','-map','[audio]','-c:v','libx264','-crf','15','-preset','fast','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart',out]);
const p=probe(out);
verifyVideo(p.streams.find(s=>s.codec_type==='video'),3900,'assembled V15');
const a=p.streams.find(s=>s.codec_type==='audio');
if(a?.codec_name!=='aac'||Math.abs(Number(a.duration)-130)>.06)throw Error('Invalid audio duration/codec');
ffmpeg(['-nostdin','-i',out,'-f','null','-']);
writeFileSync(join(output,'probe.json'),JSON.stringify(p,null,2)+'\n');
writeFileSync(join(output,'assembly-manifest.json'),JSON.stringify({notice:'Review cut from approved encoded blocks and rerendered patches; one high-quality CRF 15 encode. Guide narration not for publication.',files,segments,frames:3900,seconds:130,rerenderedFrames:1050,rerenderedSeconds:35,guideSha256:sha256(guide),ambienceSha256:sha256(ambience),outputSha256:sha256(out)},null,2)+'\n');
console.log('Verified complete V15 review: 3900 frames, 130 seconds, 540x960, 30 fps, H.264/AAC; 2850 frames reused, 1050 updated.');
