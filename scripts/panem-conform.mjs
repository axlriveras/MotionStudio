import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const src=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const media=new URL('../public/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const strip=s=>s.replace(/\[[^\]]*\]/gu,'');
export const norm=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').match(/[\p{L}\p{N}]+/gu)?.join(' ')??'';
export const tokens=s=>strip(s).trim().split(/\s+/u).filter(w=>norm(w));
export function makeCues(expected,words){
 const cues=[];let group=[];
 const flush=()=>{if(!group.length)return;const text=group.map(i=>expected[i]).join(' ');cues.push({text,startMs:words[group[0]].startMs,endMs:words[group.at(-1)].endMs});group=[];};
 for(let i=0;i<words.length;i++){
  const prev=group.at(-1),text=[...group.map(j=>expected[j]),expected[i]].join(' ');
  if(group.length&&(text.length>48||group.length>=8||words[i].startMs-words[prev].endMs>350||words[i].endMs-words[group[0]].startMs>2700))flush();
  group.push(i);if(/[.!?;]$/u.test(expected[i]))flush();
 }
 flush();return cues;
}
export function conformChapter(shots,script,evidence,fps=30){
 if(evidence.status!=='matched')throw Error('La transcripción requiere revisión; no inventar marcas');
 const expected=tokens(script),words=evidence.words;
 if(!Array.isArray(words)||words.length!==expected.length||!Number.isFinite(evidence.durationMs)||evidence.durationMs<=0)throw Error('Alineación inválida');
 for(let i=0;i<words.length;i++){
  const w=words[i];if(norm(w.text)!==norm(expected[i])||!Number.isFinite(w.startMs)||!Number.isFinite(w.endMs)||w.startMs<0||w.endMs<=w.startMs||w.endMs>evidence.durationMs||(i&&w.startMs<words[i-1].startMs))throw Error('Palabra o marca discordante: '+i);
 }
 const boundaries=[0];let index=0;
 for(let i=0;i<shots.length;i++){
  const part=tokens(shots[i].narration);
  if(!part.length||part.some((t,j)=>norm(t)!==norm(expected[index+j]??'')))throw Error('Plano no coincide con el guion: '+shots[i].id);
  if(i)boundaries.push(Math.round(words[index].startMs*fps/1000));
  index+=part.length;
 }
 if(index!==expected.length)throw Error('El montaje no cubre todo el guion');
 const duration=Math.ceil(evidence.durationMs*fps/1000);boundaries.push(duration);
 if(boundaries.some((v,i)=>i&&v<=boundaries[i-1]))throw Error('Cortes no crecientes; requiere revisión');
 return {duration,shots:shots.map((s,i)=>({...s,chapterFrom:boundaries[i],duration:boundaries[i+1]-boundaries[i]})),captions:makeCues(expected,words)};
}
export function conformAll(timeline,plan,evidenceFor){
 let cursor=timeline.openingFrames;const chapters=[],shots=[];
 for(const ch of timeline.chapters){
   const p=plan.chapters.find(x=>x.number===ch.number),current=timeline.shots.filter(s=>s.chapter===ch.number),input=evidenceFor(p);
   if(input){
     const conformed=conformChapter(current,input.script,input.evidence,timeline.fps);
     chapters.push({...ch,from:cursor,duration:conformed.duration,audio:'voice/'+ch.slug+'.mp3',captions:conformed.captions,timing:'aligned-audio'});
     shots.push(...conformed.shots.map(s=>({...s,from:cursor+s.chapterFrom})));cursor+=conformed.duration;
   }else{
     if(ch.audio)throw Error('Falta evidencia de una toma ya alineada: '+ch.slug);
     chapters.push({...ch,from:cursor});
     shots.push(...current.map(s=>({...s,from:cursor+s.chapterFrom})));cursor+=ch.duration;
   }
 }
 return {...timeline,chapters,shots,durationInFrames:cursor,status:chapters.every(c=>c.timing==='aligned-audio')?'aligned-review':'preproduction-not-aligned'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const read=p=>JSON.parse(readFileSync(p,'utf8'));
 const plan=read(new URL('production-plan.json',src)),target=new URL('documentary-timeline.json',src),timeline=read(target);
 const voiceManifest=new URL('voice/manifest.json',media);
 if(!existsSync(voiceManifest))throw Error('Falta manifest de tomas aceptadas');
 const manifest=read(voiceManifest);
 const result=conformAll(timeline,plan,p=>{
  const file=new URL('alignment/'+p.slug+'.json',src),audio=new URL('voice/'+p.slug+'.mp3',media);
  if(!existsSync(file)&&!existsSync(audio))return null;
  if(!existsSync(file)||!existsSync(audio))throw Error('Falta audio o evidencia: '+p.slug);
  const e=read(file),script=readFileSync(new URL(p.voiceFile,src));
  const record=manifest.chapters.find(x=>x.slug===p.slug);
  if(!['accepted-source','generated-needs-listening-review'].includes(record?.status)||record.sha256!==sha(readFileSync(audio))||e.audioSha256!==record.sha256||e.scriptSha256!==sha(script)||e.chapter!==p.slug)throw Error('No coincide la procedencia: '+p.slug);
  return {script:script.toString('utf8'),evidence:e};
 });
 writeFileSync(target,JSON.stringify(result,null,2)+'\n');
 console.log('Conformado:',result.chapters.filter(c=>c.audio).length,'de',result.chapters.length,'capítulos; frames',result.durationInFrames);
}
