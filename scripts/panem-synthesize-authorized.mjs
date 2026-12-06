// Lote de producción explícitamente autorizado por Axl. Nunca invocar en CI.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {preflight} from './panem-voice-preflight.mjs';
const root=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const plan=JSON.parse(readFileSync(new URL('production-plan.json',root),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const SETTINGS={stability:0.5,similarity_boost:0.75,clone_strength:0};
const MODEL='eleven_v4',VOICE='vFfadXv092ei40kxCwlq',CAP=15000,EXPECTED=7033;
export function prepareBatch(){
 const chapters=plan.chapters.map(c=>{const raw=readFileSync(new URL(c.voiceFile,root));const text=raw.toString('utf8').trim();return {slug:c.slug,text,characters:Array.from(text).length,scriptSha256:sha(raw)};});
 if(plan.voice.id!==VOICE||plan.voice.model!==MODEL||chapters.length!==7||chapters.reduce((n,c)=>n+c.characters,0)!==EXPECTED||chapters.some(c=>c.characters<=0||c.characters>5000))throw Error('Guion/modelo no coincide con lote autorizado');
 return chapters;
}
export async function generateOne(chapter,key,{fetcher=fetch,check=preflight}={}){
 const result=await check(key,fetcher,chapter.characters);
 if(!result.readyForSeparateBoundedSynthesis||result.estimatedCredits!==chapter.characters)throw Error('Preflight bloqueó la síntesis; no se realizó POST');
 const res=await fetcher('https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text:chapter.text,model_id:MODEL,voice_settings:SETTINGS}),signal:AbortSignal.timeout(180000),redirect:'error'});
 if(!res.ok)throw Error('Síntesis HTTP '+res.status+'; revisar antes de cualquier nuevo intento');
 const audio=Buffer.from(await res.arrayBuffer());
 if(audio.length<1024||audio.length>25*1024*1024||!(audio.subarray(0,3).toString()==='ID3'||(audio[0]===0xff&&(audio[1]&0xe0)===0xe0)))throw Error('Respuesta no parece MP3; no reintentar');
 const raw=res.headers.get('character-cost'),actual=raw!==null&&/^\d+$/.test(raw)?Number(raw):null;
 return {audio,actual,requestId:res.headers.get('request-id')??null};
}
export async function runBatch({key,output,authorized,firstAttempt,fetcher=fetch,check=preflight}){
 if(authorized!=='panem-20261206-7033-credits' || firstAttempt!==true || !key)throw Error('Falta autorización explícita o primera ejecución');
 const list=prepareBatch();if(existsSync(output))throw Error('Directorio ya existe, no regenerar');
 mkdirSync(output,{recursive:false});
 const manifest={version:1,batch:'panem-20261206',model:MODEL,voiceId:VOICE,settings:SETTINGS,maxCredits:CAP,plannedCharacters:EXPECTED,actualCredits:0,status:'in-progress',chapters:[]};
 const save=()=>writeFileSync(join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 save();
 try{
  const initial=await check(key,fetcher,EXPECTED);
  if(!initial.readyForSeparateBoundedSynthesis||initial.estimatedCredits!==EXPECTED)throw Error('El lote no supera la verificación inicial');
  for(const c of list){
   if(manifest.actualCredits+c.characters>CAP)throw Error('Límite de crédito del lote');
   const rec={slug:c.slug,status:'submitted-no-result',scriptSha256:c.scriptSha256,characters:c.characters,estimatedCredits:c.characters};manifest.chapters.push(rec);save();
   const got=await generateOne(c,key,{fetcher,check});
   const file=c.slug+'.mp3';writeFileSync(join(output,file),got.audio,{flag:'wx'});
   Object.assign(rec,{file:'voice/'+file,bytes:got.audio.length,sha256:sha(got.audio),actualCredits:got.actual,status:'generated-needs-listening-review',requestId:got.requestId});
   if(got.actual===null){rec.status='generated-cost-unknown';manifest.status='stopped-cost-unknown';save();throw Error('Falta cargo confirmado; se conservó audio y se detuvo el lote');}
   manifest.actualCredits+=got.actual;save();
   console.log(JSON.stringify({chapter:c.slug,characters:c.characters,actualCredits:got.actual,bytes:got.audio.length,sha256:rec.sha256}));
   if(got.actual>c.characters||manifest.actualCredits>CAP){manifest.status='stopped-unexpected-cost';save();throw Error('Cargo superior al esperado; no se realizarán más solicitudes');}
  }
  manifest.status='generated-needs-audiovisual-review';save();
  console.log(JSON.stringify({generated:manifest.chapters.length,actualCredits:manifest.actualCredits,status:manifest.status}));
 }catch(e){if(manifest.status==='in-progress')manifest.status='stopped-review-required';save();throw e;}
 return manifest;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{await runBatch({key:process.env.ELEVENLABS_API_KEY,output:process.env.PANEM_VOICE_OUTPUT,authorized:process.env.PANEM_SYNTHESIS_AUTHORIZED,firstAttempt:process.env.GITHUB_RUN_ATTEMPT==='1'});}
 catch(e){console.error(e.message);process.exitCode=1;}
}
