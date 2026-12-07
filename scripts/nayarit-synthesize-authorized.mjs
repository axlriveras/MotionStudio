// Ejecución de producción de una sola toma, autorizada expresamente por Axl.
// Nunca invocar desde CI, render ni tareas recurrentes. No reintentar POST.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const root=new URL('../src/brands/nayarit-en-punto/projects/coordinaciones-morena/',import.meta.url);
export const EXPECTED_TEXT="¿Por qué tantos políticos en Nayarit quieren ser coordinadores municipales de Morena? Aquí te explicamos qué hay detrás de este cargo y su relación con 2027.\n\nEn octubre, Morena abrió el registro. Tan solo en Tepic, al menos seis perfiles anunciaron su interés.\n\nSu función oficial es organizar militantes y simpatizantes, integrar comités y fortalecer al partido en colonias y comunidades.\n\nNo es un presidente municipal, ni un candidato. Es un cargo dentro del partido.\n\n¿Por qué tanto interés? Porque puede representar un primer paso para posicionarse rumbo a una candidatura.\n\nLa ley fija tiempos para precampañas y campañas, pero permite la organización interna de los partidos antes de esos periodos.\n\nAhí está la controversia: una coordinación puede dar reconocimiento y presencia política antes de que comiencen las campañas.\n\nEn 2023, una magistrada del Tribunal Electoral calificó un proceso similar como una simulación para evadir la ley.\n\nLa mayoría del Tribunal no suspendió ese proceso, pero confirmó medidas para impedir solicitudes de voto y presentación de plataformas electorales.\n\nClaudia Sheinbaum fue elegida coordinadora nacional de Morena en septiembre de 2023 y después se convirtió en candidata presidencial.\n\nEso explica el interés. Sin embargo, ganar una coordinación no garantiza una candidatura a la presidencia municipal.\n\n¿Dónde termina la organización partidista y dónde comienza una campaña anticipada? Esto es Nayarit en Punto.";
export const VOICE='vFfadXv092ei40kxCwlq',MODEL='eleven_v4',CAP=1461;
export const SETTINGS=Object.freeze({stability:.5,similarity_boost:.75,clone_strength:0});
export const AUTH='nayarit-20261206-single-1461';
const hash=b=>createHash('sha256').update(b).digest('hex');
const count=text=>Array.from(text).length;
export function evaluate(models,voice,sub,standard){
 const model=Array.isArray(models)?models.find(x=>x.model_id===MODEL):null;
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const rates=[model?.token_cost_factor,model?.model_rates?.character_cost_multiplier].filter(x=>finite(x)&&x>0);
 const cost=rates.length?Math.ceil(CAP*Math.max(1,...rates)):null;
 const remaining=finite(sub?.character_limit)&&finite(sub?.character_count)?sub.character_limit-sub.character_count:null;
 const standardRate=Array.isArray(standard?.voices)&&standard.voices.some(v=>v.voice_id===VOICE);
 const checks={modelAvailable:model?.can_do_text_to_speech===true,voiceConfirmed:voice?.voice_id===VOICE&&/^George\b/i.test(voice?.name??''),voiceStandardRate:standardRate,subscriptionActive:sub?.status==='active',overageDisabled:sub?.max_credit_limit_extension===0,requestLengthConfirmed:Number.isInteger(model?.maximum_text_length_per_request)&&model.maximum_text_length_per_request>=CAP,budgetConfirmed:cost!==null&&cost<=CAP,includedCreditsSufficient:remaining!==null&&cost!==null&&remaining>=cost};
 return {checks,estimatedCredits:cost,ready:Object.values(checks).every(Boolean)};
}
export async function preflight(key,fetcher=fetch){
 if(!key)throw Error('Credencial ausente');
 const paths=['/v1/models','/v1/voices/'+encodeURIComponent(VOICE),'/v1/user/subscription','/v2/voices?'+new URLSearchParams({voice_ids:VOICE,include_custom_rates:'false',page_size:'10',include_total_count:'false'})];
 const results=await Promise.all(paths.map(async path=>{const r=await fetcher('https://api.elevenlabs.io'+path,{method:'GET',headers:{'xi-api-key':key},signal:AbortSignal.timeout(30000),redirect:'error'});return {status:r.status,data:r.ok?await r.json():null};}));
 return {...evaluate(...results.map(r=>r.data)),endpointStatus:results.map(r=>r.status)};
}
export async function synthesize({key,output,authorized,firstAttempt,fetcher=fetch,check=preflight}){
 if(authorized!==AUTH||firstAttempt!==true||!key||!output)throw Error('Falta autorización explícita para esta única ejecución');
 const raw=readFileSync(new URL('narration.txt',root)),text=raw.toString('utf8').trim();
 const scenes=JSON.parse(readFileSync(new URL('scenes.json',root),'utf8'));
 if(text!==EXPECTED_TEXT||count(text)!==CAP||text!==scenes.map(s=>s.voice).join('\n\n'))throw Error('El guion no coincide con la toma autorizada');
 if(existsSync(output))throw Error('Ya existe el directorio; no volver a generar');
 mkdirSync(output,{recursive:false});
 const manifest={version:1,batch:AUTH,model:MODEL,voiceId:VOICE,settings:SETTINGS,plannedCharacters:CAP,maxCredits:CAP,scriptSha256:hash(raw),status:'preflight',actualCredits:null};
 const save=()=>writeFileSync(join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 save();
 try{
  const verified=await check(key,fetcher);
  manifest.preflight=verified;save();
  console.log(JSON.stringify({preflight:verified}));
  if(!verified.ready||verified.estimatedCredits!==CAP)throw Error('Preflight bloqueó la síntesis; no se realizó POST');
  manifest.status='submitted-no-result';save();
  const res=await fetcher('https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text,model_id:MODEL,voice_settings:SETTINGS}),signal:AbortSignal.timeout(180000),redirect:'error'});
  if(!res.ok)throw Error('Síntesis HTTP '+res.status+'; no reintentar sin auditoría');
  const audio=Buffer.from(await res.arrayBuffer());
  if(audio.length<1024||audio.length>25*1024*1024||!(audio.subarray(0,3).toString()==='ID3'||(audio[0]===0xff&&(audio[1]&0xe0)===0xe0)))throw Error('Respuesta no parece MP3; no reintentar');
  writeFileSync(join(output,'narration.mp3'),audio,{flag:'wx'});
  const rawCost=res.headers.get('character-cost');
  const actual=rawCost!==null&&/^\d+$/.test(rawCost)?Number(rawCost):null;
  Object.assign(manifest,{actualCredits:actual,bytes:audio.length,sha256:hash(audio),status:actual===null?'generated-cost-unknown':actual>CAP?'generated-unexpected-cost':'generated-needs-listening-review'});
  save();
  console.log(JSON.stringify({characters:CAP,actualCredits:actual,bytes:audio.length,sha256:manifest.sha256,status:manifest.status}));
  if(actual===null||actual>CAP)throw Error('Audio conservado; cargo no confirmado o superior al límite; revisar');
  return manifest;
 }catch(error){if(['preflight','submitted-no-result'].includes(manifest.status))manifest.status='stopped-review-required';save();throw error;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{await synthesize({key:process.env.ELEVENLABS_API_KEY,output:process.env.NAYARIT_VOICE_OUTPUT,authorized:process.env.NAYARIT_SYNTHESIS_AUTHORIZED,firstAttempt:process.env.GITHUB_RUN_ATTEMPT==='1'});}catch(error){console.error(error.message);process.exitCode=1;}
}
