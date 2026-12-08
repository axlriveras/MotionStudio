// Original procedural soundtrack; no third-party audio.
import {writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
function makeWave() {
 const sr=16000, count=sr*30, bytes=new Uint8Array(44+count*2), view=new DataView(bytes.buffer);
 const str=(off,s)=>{for(let i=0;i<s.length;i++)bytes[off+i]=s.charCodeAt(i);};
 str(0,"RIFF");view.setUint32(4,36+count*2,true);str(8,"WAVE");str(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sr,true);view.setUint32(28,sr*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,"data");view.setUint32(40,count*2,true);
 const cues=[0.3,0.72,1.2,2.5,3.1,5,5.4,6.57,7.73,8.9,10,15,20,21.25,22,22.75,25,27.23,27.6,28.17];
 const cuts=[2.5,5,10,15,20,25];
 const notes=[110,130.8128,146.8324,98,110,82.4069];
 let seed=9217,lp=0,peak=0;
 for(let i=0;i<count;i++){
  const t=i/sr, sc=Math.min(5,Math.floor(t/5)), local=t-sc*5, f=notes[sc], fade=Math.min(1,t/.12,(30-t)/.55);
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;lp+=.08*(noise-lp);
  const env=Math.min(1,local/.45,(5-local)/.5);
  let sample=env*(.055*Math.sin(2*Math.PI*f*t)+.023*Math.sin(2*Math.PI*f*1.5*t)+.018*Math.sin(2*Math.PI*f*2.002*t))*(.75+.25*Math.sin(2*Math.PI*.35*t));
  const beat=t%0.625;sample+=.09*Math.exp(-beat*17)*Math.sin(2*Math.PI*(62*beat+3*(1-Math.exp(-beat*22))));
  for(const c of cues){const d=t-c;if(d>=0&&d<.4)sample+=.11*Math.exp(-d*22)*(Math.sin(2*Math.PI*(620*d+18*(1-Math.exp(-d*9))))*.55+noise*.18);}
  for(const c of cuts){const d=t-c;if(d>=-.30&&d<.30){const a=Math.max(0,1-Math.abs(d)/.30);sample+=.085*a*a*(noise-lp)+.055*a*Math.sin(2*Math.PI*(93*d+70*d*d));}}
  sample*=fade;peak=Math.max(peak,Math.abs(sample));view.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,sample))*32767),true);
 }
 return {bytes,peak,sr,count};
}
const target=process.argv[2]??'public/brands/axl-rivera/projects/motionstudio-showcase/showcase.wav';
const {bytes,peak,sr,count}=makeWave();mkdirSync(dirname(target),{recursive:true});writeFileSync(target,bytes);console.log(JSON.stringify({target,peak,sr,seconds:count/sr}));
