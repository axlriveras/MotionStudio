import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const tau=Math.PI*2;
const hz=m=>440*2**((m-69)/12);
const chords=[[38,45,53],[38,45,53],[34,41,50],[43,50,58],[40,47,55],[36,43,51],[38,45,52],[38,45,57]].map(c=>c.map(hz));
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const sha=b=>createHash('sha256').update(b).digest('hex');

function bed(t,notes){
 return notes.reduce((sum,h,i)=>sum+Math.sin(tau*h*t+0.09*Math.sin(tau*(.11+i*.029)*t))*[.039,.026,.016][i]+Math.sin(tau*h*2*t)*[.006,.004,.002][i],0);
}
export function renderScore(timeline,{sampleRate=24000}={}){
 const duration=timeline.durationInFrames/timeline.fps;
 if(!Number.isFinite(duration)||duration<=0||duration>1200)throw Error('Duración de partitura inválida');
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>48000)throw Error('Frecuencia inválida');
 const n=Math.ceil(duration*sampleRate),wave=Buffer.alloc(44+n*2);
 wave.write('RIFF',0);wave.writeUInt32LE(wave.length-8,4);wave.write('WAVE',8);wave.write('fmt ',12);wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22);wave.writeUInt32LE(sampleRate,24);wave.writeUInt32LE(sampleRate*2,28);wave.writeUInt16LE(2,32);wave.writeUInt16LE(16,34);wave.write('data',36);wave.writeUInt32LE(n*2,40);
 const starts=[0,...timeline.chapters.map(c=>c.from/timeline.fps)];
 if(starts.some((s,i)=>!Number.isFinite(s)||s<0||s>=duration||(i&&s<=starts[i-1])))throw Error('Capítulos de partitura inválidos');
 let state=0x4fa1d203,low=0,slow=0,peak=0,squares=0,ch=0;
 const begin=timeline.openingFrames/timeline.fps;
 for(let i=0;i<n;i++){
   const t=i/sampleRate;
   while(ch+1<starts.length&&t>=starts[ch+1])ch++;
   // Transición lenta de armonía. No melodías ni samples de la franquicia.
   const u=ch===0?1:smooth((t-starts[ch])/3.5);
   const current=bed(t,chords[Math.min(ch,chords.length-1)]);
   const prev=ch>0&&u<1?bed(t,chords[Math.min(ch-1,chords.length-1)]):0;
   state^=state<<13;state^=state>>>17;state^=state<<5;
   const noise=(state>>>0)/2147483648-1;
   low+=.028*(noise-low);slow+=.0012*(noise-slow);
   const breath=(low-slow)*.055;
   const pulseRate=[.27,.31,.4,.36,.5,.49,.33,.22][Math.min(ch,7)];
   const pulse=Math.pow((1+Math.cos(tau*pulseRate*t))/2,11);
   const lowPulse=Math.sin(tau*hz(26)*t)*pulse*(ch>=3&&ch<=5?.021:.012);
   const drift=.77+.23*Math.sin(tau*.037*t+1);
   const envelope=smooth((t-begin)/3.2)*smooth((duration-t)/4.5);
   const sample=clamp(((current*u+prev*(1-u))*drift+breath+lowPulse)*envelope,-.92,.92);
   peak=Math.max(peak,Math.abs(sample));squares+=sample*sample;
   wave.writeInt16LE(Math.round(sample*32767),44+i*2);
 }
 return {wave,metadata:{version:1,kind:'original-procedural-ambient-review',sampleRate,channels:1,durationSeconds:n/sampleRate,silentOpeningSeconds:begin,peak:Math.round(peak*10000)/10000,rms:Math.round(Math.sqrt(squares/n)*10000)/10000,sha256:sha(wave),note:'Original deterministic synthesis. Not the film soundtrack. Provisional until listening and mix review.'}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const base=fileURLToPath(new URL('../',import.meta.url));
 const timelinePath=resolve(base,'src/brands/axl-rivera/projects/panem-sistema-de-poder/documentary-timeline.json');
 const timelineBytes=readFileSync(timelinePath);
 const {wave,metadata}=renderScore(JSON.parse(timelineBytes));
 const output=resolve(process.argv[2]??resolve(base,'public/brands/axl-rivera/projects/panem-sistema-de-poder/audio/score.wav'));
 mkdirSync(dirname(output),{recursive:true});
 writeFileSync(output,wave);
 writeFileSync(output+'.json',JSON.stringify({...metadata,timelineSha256:sha(timelineBytes)},null,2)+'\n');
 console.log(JSON.stringify({...metadata,timelineSha256:sha(timelineBytes)}));
}
