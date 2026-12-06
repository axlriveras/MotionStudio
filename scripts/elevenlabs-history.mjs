import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {alignmentToWords} from './audio-providers.mjs';

const hashPattern=/^[0-9a-f]{64}$/;
const idPattern=/^[A-Za-z0-9_-]{1,128}$/;
const norm=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
const spoken=s=>norm(s).replace(/\[[^\]]*\]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase();
const sha=b=>createHash('sha256').update(b).digest('hex');

export function parseRecovery(raw){
  let x;
  try{x=JSON.parse(raw);}catch{throw Error('Introduce la solicitud JSON de recuperación.');}
  if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Solicitud inválida.');
  const {voiceId,model,text,from,to,sha256,packetSha256}=x;
  if(!idPattern.test(voiceId??'')||!['eleven_v4','eleven_multilingual_v2'].includes(model)||typeof text!=='string'||text.length<10||text.length>5000||!hashPattern.test(sha256??'')||!hashPattern.test(packetSha256??''))throw Error('Solicitud: voz, modelo, texto y ambas huellas SHA-256 son obligatorios.');
  const start=Date.parse(from),end=Date.parse(to);
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end-start>7*86400000)throw Error('Ventana de historial inválida: máximo siete días.');
  return {voiceId,model,text:norm(text),from:Math.floor(start/1000),to:Math.ceil(end/1000),sha256,packetSha256};
}
export function audioPacketHash(audio){
  const r=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-'],{input:audio,encoding:'utf8',timeout:30000,maxBuffer:1048576});
  if(r.status!==0)return null;
  const match=/SHA256=([a-f0-9]{64})/i.exec(r.stdout);
  return match?.[1]?.toLowerCase()??null;
}
async function get(path,key,fetcher){
  const response=await fetcher('https://api.elevenlabs.io'+path,{method:'GET',headers:{'xi-api-key':key},signal:AbortSignal.timeout(30000),redirect:'error'});
  if(!response.ok)throw Error('Historial ElevenLabs HTTP '+response.status+'. Comprueba Historial: Leído y la clave. No se reintenta.');
  return response;
}
function readAlignment(item,expected){
  for(const candidate of [item.alignments?.normalized_alignment,item.alignments?.alignment]){
    try{
      const words=alignmentToWords(candidate,{skipTags:true});
      if(spoken(words.map(w=>w.text).join(' '))!==spoken(expected)||words.some((w,i)=>i>0&&w.startMs<words[i-1].startMs))continue;
      return words;
    }catch{}
  }
  return [];
}
/** Only bounded, filtered GETs. Never regenerate; only return a hash-matched take. */
export async function recoverHistory({key,request},fetcher=fetch,packetHash=audioPacketHash){
  const q=new URLSearchParams({voice_id:request.voiceId,model_id:request.model,source:'TTS',date_after_unix:String(request.from),date_before_unix:String(request.to),page_size:'100',sort_direction:'desc'});
  const result=await (await get('/v1/history?'+q,key,fetcher)).json();
  if(!Array.isArray(result.history))throw Error('Respuesta de historial inválida.');
  const matches=result.history.filter(x=>x.voice_id===request.voiceId&&x.model_id===request.model&&norm(x.text)===request.text&&idPattern.test(x.history_item_id??'')&&Number.isFinite(x.date_unix)&&x.date_unix>=request.from&&x.date_unix<request.to);
  if(matches.length>12||result.has_more)throw Error('Demasiadas coincidencias o historial incompleto. Reduce la ventana temporal.');
  for(const item of matches){
    const id=encodeURIComponent(item.history_item_id);
    const r=await get('/v1/history/'+id+'/audio',key,fetcher);
    const audio=Buffer.from(await r.arrayBuffer());
    if(audio.length===0||audio.length>25*1024*1024)continue;
    const actualSha=sha(audio),packets=actualSha===request.sha256?null:packetHash(audio);
    if(actualSha!==request.sha256&&packets!==request.packetSha256)continue;
    const detail=await (await get('/v1/history/'+id,key,fetcher)).json();
    if(detail.history_item_id!==item.history_item_id||detail.voice_id!==request.voiceId||detail.model_id!==request.model||norm(detail.text)!==request.text)throw Error('Metadatos inconsistentes en la toma recuperada.');
    const words=readAlignment(detail,request.text);
    const metadata={model:request.model,voiceId:request.voiceId,historyItemId:item.history_item_id,audioSha256:actualSha,match:actualSha===request.sha256?'file':'mp3-packets',packetSha256:packets,wordCount:words.length,lastWordEndMs:words.at(-1)?.endMs??null,alignmentStatus:words.length?'matched':'unavailable'};
    return {audio,words,metadata};
  }
  throw Error('No se encontró una toma que coincida con la huella del archivo aprobado. No se generó audio.');
}
