// Temporary, offline guide audio. No external API, no music samples, no secrets.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=dirname(fileURLToPath(import.meta.url));
const plan=JSON.parse(readFileSync(join(dir,'plan.json'),'utf8'));
const rel='brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview';
const output=join('public',rel),propsDir=join('out','nep-expediente-review');
mkdirSync(output,{recursive:true});mkdirSync(propsDir,{recursive:true});
const temp=mkdtempSync(join(tmpdir(),'nep-guide-'));
const SR=24000,total=Math.round(plan.durationFrames/plan.fps*SR);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function readWav(path){
 const b=readFileSync(path);let sr=0,channels=0,bits=0,format=0,data;
 if(b.toString('ascii',0,4)!=='RIFF')throw Error('WAV inválido');
 for(let i=12;i+8<=b.length;){
  const id=b.toString('ascii',i,i+4),len=b.readUInt32LE(i+4),start=i+8;
  if(id==='fmt '){format=b.readUInt16LE(start);channels=b.readUInt16LE(start+2);sr=b.readUInt32LE(start+4);bits=b.readUInt16LE(start+14);}
  if(id==='data')data=b.subarray(start,Math.min(start+len,b.length));
  i=start+len+(len%2);
 }
 if(!data||format!==1||bits!==16||channels!==1||!sr)throw Error('Se requiere PCM mono 16-bit');
 const samples=new Float32Array(Math.floor(data.length/2));
 for(let i=0;i<samples.length;i++)samples[i]=data.readInt16LE(i*2)/32768;
 return {samples,sr};
}
function saveWav(path,arr){
 const b=Buffer.alloc(44+arr.length*2);
 b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(arr.length*2,40);
 for(let i=0;i<arr.length;i++)b.writeInt16LE(Math.round(clamp(arr[i],-1,1)*32767),44+i*2);
 writeFileSync(path,b);
}
const engine=['espeak-ng','espeak'].find(e=>spawnSync(e,['--version'],{encoding:'utf8'}).status===0);
if(!engine)throw Error('Instalar espeak-ng o espeak para generar la voz guía offline.');
const voice=engine==='espeak-ng'?'es-419':'es-la';
const guide=new Float32Array(total),bed=new Float32Array(total);
const timings=[];
try{
 for(const shot of plan.shots){
  const start=Math.round(shot.from/plan.fps*SR),end=Math.round(shot.end/plan.fps*SR),slot=(end-start)/SR;
  const target=slot-.38;let speed=156,audio;
  const wav=join(temp,shot.id+'.wav');
  for(let retry=0;retry<6;retry++){
   const args=['-v',voice,'-s',String(speed),'-p','39','-a','100','-w',wav,'--stdin'];
   let res=spawnSync(engine,args,{input:shot.narration,encoding:'utf8'});
   if(res.status!==0){args[1]='es';res=spawnSync(engine,args,{input:shot.narration,encoding:'utf8'});}
   if(res.status!==0)throw Error('Error voz local '+shot.id+': '+res.stderr);
   audio=readWav(wav);
   if(audio.samples.length/audio.sr<=target)break;
   speed=Math.min(260,Math.max(speed+7,Math.ceil(speed*(audio.samples.length/audio.sr)/target)));
  }
  const duration=audio.samples.length/audio.sr;
  const rate=Math.max(1,duration/target);
  if(rate>1.2)throw Error('Locución guía demasiado rápida: '+shot.id);
  const count=Math.min(Math.round(target*SR),Math.floor(duration/rate*SR));
  const offset=start+Math.round(.16*SR);
  let activeSq=0,activeCount=0;for(const n of audio.samples){if(Math.abs(n)>.012){activeSq+=n*n;activeCount++;}}
  const activeRms=Math.sqrt(activeSq/Math.max(1,activeCount));
  const gain=Math.max(1,Math.min(6,.22/Math.max(.015,activeRms)));
  for(let j=0;j<count;j++){
   const k=j/SR*audio.sr*rate,i=Math.floor(k),v=audio.samples[i]??0,w=audio.samples[i+1]??v;
   const fade=Math.min(1,j/240,(count-j)/240);
   // Soft saturation preserves intelligibility and protects peaks in the guide mix.
   guide[offset+j]=.86*Math.tanh((v+(w-v)*(k-i))*gain*1.12)*fade;
  }
  timings.push({id:shot.id,slotSeconds:slot,guideSeconds:Number((count/SR).toFixed(3)),wordsPerMinute:speed,extraSpeed:rate});
 }
 // Original synthesized non-musical ambience; subtle swells at editorial beats.
 let rng=9173,lo=0,slower=0,speechEnv=0;
 let beatIndex=0;
 const starts=plan.shots.map(s=>s.from/plan.fps);
 const interior=new Set(['umbral','identidad','indicios','fiscalia','incognita','lineas','consulado','estado','cierre-umbral','cierre-pregunta']);
 const archiveCues=[25,31,34,37,39.7,42.4,49,53.6,63,66.45,74,77.2,81,92,98,101,104,107,113,118,125];
 let cueIndex=0;
 const envelope=(x,attack,release)=>x<0?0:Math.min(1,x/attack)*Math.exp(-x/release);
 const roomOf=id=>interior.has(id)?1:id==='silencio'||id==='vecinos'?.35:.10;
 const twopi=2*Math.PI;
 for(let i=0;i<total;i++){
  const t=i/SR;
  while(beatIndex+1<starts.length&&t>=starts[beatIndex+1])beatIndex++;
  rng=(Math.imul(rng,1664525)+1013904223)>>>0;
  const n=(rng/4294967296)*2-1;
  lo=.982*lo+.018*n;slower=.9991*slower+.0009*n;
  const f=Math.min(1,t/2,(total/SR-t)/2);
  const drift=.73+.27*Math.sin(twopi*t*.073);
  const pulse=Math.exp(-(t-starts[beatIndex])*2.3);
  const emphasis=['gancho','abrazo','causa','lineas','cierre'].includes(plan.shots[beatIndex].id)?1:.3;
  const low=(Math.sin(twopi*(43*t+.16*Math.sin(t*.23)))+.46*Math.sin(twopi*62.5*t))*.021;
  const air=lo*.095+slower*.11;
  const swell=emphasis*pulse*(Math.sin(twopi*53*t)*.036+lo*.04);
  // Original subtle lamp hum and filament tick; fade as the camera leaves the board.
  const lampGate=t<18?Math.min(1,t/.22,(18-t)/1.5):0;
  const lamp=lampGate*(.008*Math.sin(twopi*120*t)+.0028*Math.sin(twopi*240*t)+lo*.016);
  const tick=t<.19?Math.exp(-t*45)*n*.026:0;
  const id=plan.shots[beatIndex].id,age=t-starts[beatIndex];
  const archive=['fecha','identidad','fiscalia','consulado'].includes(id);
  const paper=archive&&age<.38?Math.sin(Math.PI*age/.38)**2*(n-lo)*.012:0;
  // Crossfade room tone at shot boundaries; no literal crime sound effects.
  const blend=clamp(age/.55,0,1),oldId=plan.shots[Math.max(0,beatIndex-1)].id;
  const room=roomOf(oldId)*(1-blend)+roomOf(id)*blend;
  const streetBlend=(oldId==='silencio'||oldId==='vecinos'?1:0)*(1-blend)+(id==='silencio'||id==='vecinos'?1:0)*blend;
  const street=streetBlend*lo*.052;
  while(cueIndex+1<archiveCues.length&&t>=archiveCues[cueIndex+1])cueIndex++;
  const cueAge=t-archiveCues[cueIndex];
  const cue=envelope(cueAge,.06,.20)*((n-lo)*.009+Math.sin(twopi*98*t)*.0045);
  const roomTone=room*(lo*.021+.003*Math.sin(twopi*83*t));
  speechEnv=.996*speechEnv+.004*Math.abs(guide[i]);
  const duck=1-.42*Math.min(1,speechEnv/.055);
  bed[i]=duck*(f*(drift*low+air+swell+roomTone+street+cue)+lamp+tick+paper);
 }
 saveWav(join(output,'guide.wav'),guide);saveWav(join(output,'ambience.wav'),bed);
 writeFileSync(join(propsDir,'guide-props.json'),JSON.stringify({narrationSrc:rel+'/guide.wav',ambienceSrc:rel+'/ambience.wav',guide:true,cinematicPlates:['exterior','ventana','pasillo','silencio','umbral'].every(name=>existsSync(join(output,'plates',name+'.png')))},null,2));
 writeFileSync(join(propsDir,'guide-timings.json'),JSON.stringify({notice:'Locución sintética temporal y banda original procedural. No publicar.',engine,voice,duration:total/SR,timings},null,2));
 console.log(JSON.stringify({seconds:total/SR,shots:timings.length,engine,output},null,2));
}finally{rmSync(temp,{recursive:true,force:true});}
