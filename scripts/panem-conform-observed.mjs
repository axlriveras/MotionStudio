import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {norm,tokens} from './panem-conform.mjs';
const src=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url),media=new URL('../public/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const sha=b=>createHash('sha256').update(b).digest('hex');
const numbers={uno:'1',dos:'2',tres:'3',cuatro:'4',cinco:'5',doce:'12',trece:'13',dieciseis:'16',dieciocho:'18',veinte:'20',veinticuatro:'24'};
const corrections={
 origen:[{e:['decimotercero'],a:['decimo','tercero'],reason:'segmentación del ordinal',review:false}],
 economia:[{e:['undecimo'],a:['hundecimo'],reason:'ortografía fonética del ordinal',review:false},{e:['duodecimo'],a:['duo','decimo'],reason:'segmentación del ordinal; revisar pronunciación',review:true},{e:['red','productiva'],a:['reproductiva'],reason:'grupo ambiguo; revisar contra audio',review:true}],
 teselas:[{e:['katniss'],a:['katmiss'],reason:'nombre propio; revisar pronunciación',review:true}],
 juegos:[{e:['circenses'],a:['cirsences'],reason:'locución latina; revisar pronunciación',review:true}],
 informacion:[{e:['suzanne'],a:['susanne'],reason:'ortografía de nombre propio',review:false},{e:['inevitables'],a:['inevitable'],reason:'plural no confirmado',review:true},{e:[],a:['a'],prev:'renueva',next:'la',reason:'inserción detectada entre renueva y la; escuchar',review:true},{e:[],a:['suscribete'],end:true,reason:'detección final inesperada de 60 ms; escuchar antes de decidir si es alucinación ASR',review:true}]
};
function same(xs,ys){return xs.length===ys.length&&xs.every((x,i)=>x===ys[i]);}
export function observedGroups(script,evidence,slug){
 const expected=tokens(script),actual=evidence.words;
 if(!Array.isArray(actual)||!actual.length||!Number.isFinite(evidence.durationMs)||evidence.durationMs<=0)throw Error('Evidencia incompleta '+slug);
 for(let i=0;i<actual.length;i++){const w=actual[i];if(!Number.isFinite(w.startMs)||!Number.isFinite(w.endMs)||w.startMs<0||w.endMs<=w.startMs||w.endMs>evidence.durationMs||(i&&w.startMs<actual[i-1].endMs))throw Error('Marca inválida '+slug+' '+i);}
 const e=expected.map(norm),a=actual.map(w=>norm(w.text)),groups=[],issues=[];let i=0,j=0;
 const add=(ne,na,reason,review)=>{
  if(!na)throw Error('No asignar tiempos a texto ausente');
  const startMs=actual[j].startMs,endMs=actual[j+na-1].endMs;
  if(ne)groups.push({text:expected.slice(i,i+ne).join(' '),tokenFrom:i,tokenTo:i+ne,startMs,endMs,detectedFrom:j,detectedTo:j+na});
  if(reason)issues.push({expected:expected.slice(i,i+ne),detected:actual.slice(j,j+na).map(w=>w.text),startMs,endMs,reason,requiresListening:review});
  i+=ne;j+=na;
 };
 while(i<e.length||j<a.length){
  if(i<e.length&&j<a.length&&e[i]===a[j]){add(1,1,null,false);continue;}
  if(i<e.length&&j<a.length&&numbers[e[i]]===a[j]){add(1,1,'normalización de cifra escrita',false);continue;}
  const rule=(corrections[slug]??[]).find(x=>same(e.slice(i,i+x.e.length),x.e)&&same(a.slice(j,j+x.a.length),x.a)&&(!x.prev||e[i-1]===x.prev)&&(!x.next||e[i]===x.next)&&(!x.end||i===e.length&&j+x.a.length===a.length));
  if(!rule)throw Error('Discrepancia sin resolver '+slug+' en '+i+'/'+j+' '+(e[i]??'FIN')+' / '+(a[j]??'FIN'));
  add(rule.e.length,rule.a.length,rule.reason,rule.review);
 }
 return {expected,groups,issues};
}
export function cuesFromGroups(groups){
 const cues=[];let q=[];
 const flush=()=>{if(!q.length)return;cues.push({text:q.map(x=>x.text).join(' '),startMs:q[0].startMs,endMs:q.at(-1).endMs});q=[];};
 for(const g of groups){
  const text=[...q.map(x=>x.text),g.text].join(' ');
  if(q.length&&(text.length>48||q.length>=8||g.startMs-q.at(-1).endMs>350||g.endMs-q[0].startMs>2700))flush();
  q.push(g);if(/[.!?;]$/u.test(g.text))flush();
 }
 flush();return cues;
}
export function conformObserved(shots,script,evidence,slug,fps=30){
 const {expected,groups,issues}=observedGroups(script,evidence,slug);
 const boundaries=[0];let index=0;
 for(let i=0;i<shots.length;i++){
  const part=tokens(shots[i].narration);
  if(!part.length||part.some((t,j)=>norm(t)!==norm(expected[index+j]??'')))throw Error('Plano no coincide '+shots[i].id);
  if(i){const g=groups.find(x=>x.tokenFrom===index);if(!g)throw Error('Corte dentro de grupo observado '+shots[i].id);boundaries.push(Math.round(g.startMs*fps/1000));}
  index+=part.length;
 }
 if(index!==expected.length)throw Error('Cobertura incompleta '+slug);
 const duration=Math.ceil(evidence.durationMs*fps/1000);boundaries.push(duration);
 if(boundaries.some((x,i)=>i>0&&x<=boundaries[i-1]))throw Error('Cortes no crecientes '+slug);
 const timing=issues.some(x=>x.requiresListening)?'observed-needs-listening':issues.length?'observed-text-normalized':'aligned-audio';
 return {duration,shots:shots.map((s,i)=>({...s,chapterFrom:boundaries[i],duration:boundaries[i+1]-boundaries[i]})),captions:cuesFromGroups(groups),issues,timing};
}
export function run(inputDir){
 const read=p=>JSON.parse(readFileSync(p,'utf8'));
 const timelinePath=new URL('documentary-timeline.json',src),timeline=read(timelinePath),planPath=new URL('production-plan.json',src),plan=read(planPath),manifest=read(new URL('voice/manifest.json',media));
 const evidenceDir=new URL('alignment/',src);mkdirSync(evidenceDir,{recursive:true});
 const chapters=[],shots=[],audit=[];let cursor=timeline.openingFrames;
 for(const c of timeline.chapters){
  const p=plan.chapters.find(x=>x.number===c.number),rec=manifest.chapters.find(x=>x.slug===c.slug);
  const input=join(inputDir,c.slug+'.json'),ev=read(input),script=readFileSync(new URL(p.voiceFile,src)),audio=readFileSync(new URL('voice/'+c.slug+'.mp3',media));
  if(!rec||ev.chapter!==c.slug||sha(script)!==rec.scriptSha256||ev.scriptSha256!==rec.scriptSha256||sha(audio)!==rec.sha256||ev.audioSha256!==rec.sha256)throw Error('Procedencia inválida '+c.slug);
  const result=conformObserved(timeline.shots.filter(s=>s.chapter===c.number),script.toString('utf8'),ev,c.slug,timeline.fps);
  chapters.push({...c,from:cursor,duration:result.duration,audio:'voice/'+c.slug+'.mp3',captions:result.captions,timing:result.timing,observedDurationMs:ev.durationMs});
  shots.push(...result.shots.map(s=>({...s,from:cursor+s.chapterFrom})));
  audit.push({slug:c.slug,status:result.timing,durationMs:ev.durationMs,frames:result.duration,captionCount:result.captions.length,rawStatus:ev.status,matchRatio:ev.matchRatio,issues:result.issues});
  copyFileSync(input,new URL(c.slug+'.json',evidenceDir));
  cursor+=result.duration;p.status=result.timing==='aligned-audio'?'voice-timed-awaiting-artwork':'voice-timed-awaiting-listening-and-artwork';
 }
 const output={...timeline,chapters,shots,durationInFrames:cursor,status:'observed-review-not-release'};
 const report={version:1,sourceRun:47717968183,sourceArtifact:16015838853,status:'timed-needs-audiovisual-review',openingFrames:timeline.openingFrames,durationInFrames:cursor,chapters:audit};
 writeFileSync(timelinePath,JSON.stringify(output,null,2)+'\n');
 writeFileSync(new URL('alignment-review.json',src),JSON.stringify(report,null,2)+'\n');
 plan.status='voice-timed-review-artwork-pending';writeFileSync(planPath,JSON.stringify(plan,null,2)+'\n');
 console.log(JSON.stringify({frames:cursor,seconds:cursor/timeline.fps,chapters:audit.map(c=>({slug:c.slug,status:c.status,captions:c.captionCount,issues:c.issues.length,listen:c.issues.filter(x=>x.requiresListening).length}))}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv[2])throw Error('Ruta de evidencia requerida');run(resolve(process.argv[2]));}
