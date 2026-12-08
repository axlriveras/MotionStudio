// Ejecución de producción de una sola toma, autorizada expresamente por Axl.
// Nunca invocar desde CI, render ni tareas recurrentes. No reintentar POST.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const root=new URL('../src/brands/nayarit-en-punto/projects/el-ultimo-abrazo/',import.meta.url);
export const EXPECTED_TEXT="En Tepic, Nayarit, una pareja de origen alemán fue encontrada muerta y abrazada dentro de su propia casa.\n\nNo había señales de robo. No había indicios de una entrada forzada. Y durante casi doce días, sus vecinos no habían vuelto a verlos.\n\nTodo salió a la luz el 4 de noviembre de 2026, en el fraccionamiento Lomas del Encanto,\n\ncuando un extraño olor proveniente de una vivienda comenzó a inquietar a los vecinos.\n\nLo que encontraron las autoridades al ingresar al domicilio abrió una investigación criminal.\n\nEn una habitación utilizada como bodega se encontraban los cuerpos de Jürgen y Brigitte, de 70 y 64 años.\n\nAmbos estaban sin vida… y abrazados.\n\nSus documentos y pertenencias permanecían dentro de la vivienda. No había señales evidentes de saqueo ni indicios de que alguien hubiera ingresado por la fuerza.\n\nPero ¿qué había ocurrido dentro de aquella casa?\n\nDías después, la Fiscalía de Nayarit reveló un dato que cambiaría el rumbo de la historia.\n\nAmbos habían fallecido por intoxicación.\n\nSin embargo, conocer la causa de su muerte no fue suficiente para esclarecer el misterio.\n\nLas autoridades investigaban dos posibilidades: suicidio… u homicidio.\n\n¿Qué ocurrió antes de aquel último abrazo? ¿Hubo una tercera persona involucrada?\n\nOtro detalle resultaba inquietante. Al 10 de noviembre, nadie había reclamado sus cuerpos.\n\nY a más de un mes del hallazgo, la información pública consultada no ofrece una respuesta definitiva sobre lo sucedido.\n\nDos personas. Una casa. Doce días de ausencia. Una misma causa de muerte.\n\nLas autoridades consiguieron abrir las puertas de aquella vivienda…\n\npero el misterio de lo que ocurrió entre sus paredes continúa sin una explicación pública definitiva.\n\nEsta es la historia del último abrazo. Un expediente de Nayarit en Punto.";
export const VOICE='vFfadXv092ei40kxCwlq',MODEL='eleven_v4',CAP=1783;
export const SETTINGS=Object.freeze({stability:.5,similarity_boost:.75,clone_strength:0});
export const AUTH='nep-abrazo-20261208-single-1783';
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
 const scenes=JSON.parse(readFileSync(new URL('plan.json',root),'utf8')).shots;
 if(text!==EXPECTED_TEXT||count(text)!==CAP||text!==scenes.map(s=>s.narration).join('\n\n'))throw Error('El guion no coincide con la toma autorizada');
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
 try{await synthesize({key:process.env.ELEVENLABS_API_KEY,output:process.env.NEP_ABRAZO_VOICE_OUTPUT,authorized:process.env.NEP_ABRAZO_SYNTHESIS_AUTHORIZED,firstAttempt:process.env.GITHUB_RUN_ATTEMPT==='1'});}catch(error){console.error(error.message);process.exitCode=1;}
}
