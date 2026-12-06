import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve,dirname} from 'node:path';
const plan=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/production-plan.json',import.meta.url),'utf8'));
const modelId=plan.voice.model,voiceId=plan.voice.id;
export function evaluate(models,voice,subscription,characters=plan.voice.newScriptCharacters,standardVoices=null){
 const model=Array.isArray(models)?models.find(m=>m.model_id===modelId):null;
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const rateList=[model?.token_cost_factor,model?.model_rates?.character_cost_multiplier].filter(x=>finite(x)&&x>0);
 const cost=rateList.length?Math.ceil(characters*Math.max(1,...rateList)):null;
 const remaining=finite(subscription?.character_limit)&&finite(subscription?.character_count)?subscription.character_limit-subscription.character_count:null;
 const standardRateConfirmed=Array.isArray(standardVoices?.voices)&&standardVoices.voices.some(v=>v.voice_id===voiceId&&!(typeof v.sharing?.rate==='number'&&v.sharing.rate>0));
 const checks={modelAvailable:model?.can_do_text_to_speech===true,voiceConfirmed:voice?.voice_id===voiceId&&/^George\b/i.test(voice?.name??''),voiceNoCustomRate:standardRateConfirmed||voice?.sharing?.rate===0||((voice?.category==='premade'||voice?.is_owner===true)&&voice?.sharing==null),subscriptionActive:subscription?.status==='active',overageDisabled:subscription?.max_credit_limit_extension===0,requestLengthConfirmed:Number.isInteger(model?.maximum_text_length_per_request)&&plan.chapters.every(c=>c.textCharacters<=model.maximum_text_length_per_request),budgetConfirmed:Number.isInteger(characters)&&characters>0&&characters<=10000&&cost!==null&&cost<=15000,includedCreditsSufficient:remaining!==null&&cost!==null&&remaining>=cost};
 return {operation:'read-only-preflight',readyForSeparateBoundedSynthesis:Object.values(checks).every(Boolean),checks,requestedCharacters:characters,estimatedCredits:cost,voiceRateEvidence:{standardRateConfirmed,category:typeof voice?.category==='string'?voice.category:null,sharingRate:finite(voice?.sharing?.rate)?voice.sharing.rate:null}};
}
const recovery=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/recovery-request.json',import.meta.url),'utf8'));
const normText=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
export async function checkApprovedTakeCost(key,fetcher=fetch){
 const q=new URLSearchParams({voice_id:voiceId,source:'TTS',date_after_unix:String(Math.floor(Date.parse(recovery.from)/1000)),date_before_unix:String(Math.ceil(Date.parse(recovery.to)/1000)),page_size:'30'});
 const get=path=>fetcher('https://api.elevenlabs.io'+path,{method:'GET',headers:{'xi-api-key':key},signal:AbortSignal.timeout(30000),redirect:'error'});
 const list=await get('/v1/history?'+q);
 if(!list.ok)return {status:'history-unavailable',httpStatus:list.status};
 const data=await list.json();
 const matches=(data.history??[]).filter(i=>i.voice_id===voiceId&&normText(i.text)===normText(recovery.text)&&typeof i.history_item_id==='string').slice(0,4);
 for(const item of matches){
  const audio=await get('/v1/history/'+encodeURIComponent(item.history_item_id)+'/audio');
  if(!audio.ok)continue;
  const hash=createHash('sha256').update(Buffer.from(await audio.arrayBuffer())).digest('hex');
  if(hash!==recovery.sha256)continue;
  const from=item.character_count_change_from,to=item.character_count_change_to;
  const actual=Number.isInteger(from)&&Number.isInteger(to)&&to>from?to-from:null;
  const characters=Array.from(String(item.text).trim()).length;
  const spokenCharacters=Array.from(String(item.text).replace(/\[[^\]]*\]/gu,'').trim()).length;
  return {status:actual===null?'matched-audio-cost-unknown':'matched-audio-cost-observed',actualCredits:actual,characters,spokenCharacters,observedRatio:actual===null?null:Math.round(actual/characters*10000)/10000,modelMatchesV4:typeof item.model_id==='string'&&item.model_id.startsWith('eleven_v4')};
 }
 return {status:'approved-audio-not-found',matchedTextCount:matches.length};
}
export async function preflight(key,fetcher=fetch){
 if(!key)throw Error('Credencial ausente');
 const paths=['/v1/models','/v1/voices/'+encodeURIComponent(voiceId),'/v1/user/subscription','/v2/voices?'+new URLSearchParams({voice_ids:voiceId,include_custom_rates:'false',page_size:'10',include_total_count:'false'})];
 const responses=await Promise.all(paths.map(async path=>{
   const res=await fetcher('https://api.elevenlabs.io'+path,{method:'GET',headers:{'xi-api-key':key},signal:AbortSignal.timeout(30000),redirect:'error'});
   return {status:res.status,data:res.ok?await res.json():null};
 }));
 const result=evaluate(responses[0].data,responses[1].data,responses[2].data,plan.voice.newScriptCharacters,responses[3].data);
 const historicalCost=await checkApprovedTakeCost(key,fetcher);
 return {...result,historicalCost,endpointStatus:responses.map(r=>r.status)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const result=await preflight(process.env.ELEVENLABS_API_KEY);
 const dest=process.env.PANEM_PREFLIGHT_RESULT;
 if(!dest)throw Error('Falta ruta de salida');
 mkdirSync(dirname(dest),{recursive:true});
 writeFileSync(dest,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
}
