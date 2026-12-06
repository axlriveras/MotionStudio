import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {alignmentToWords} from './audio-providers.mjs';
import {audioPacketHash} from './elevenlabs-history.mjs';
const request={"voiceId":"vFfadXv092ei40kxCwlq","model":"eleven_v4","text":"En Los juegos del hambre hay una contradicción que resulta fascinante. El Capitolio necesita a los distritos para alimentarse, generar energía y fabricar prácticamente todo lo que utiliza. Sin embargo, son esos mismos distritos los que viven sometidos a su autoridad.\n\n[curious] Entonces, ¿cómo consigue una sola ciudad dominar a quienes producen todo lo que necesita para sobrevivir?\n\nLa respuesta está en la propia estructura de Panem: su economía, sus instituciones y su capacidad para controlar lo que las personas creen.","from":"2026-12-06T20:45:00Z","to":"2026-12-06T21:10:00Z","sha256":"738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748","packetSha256":"5a9362456411ff2370c93ccac41e327d4a411fd19948791f2a96f3da7f61bcc2"};
const key=process.env.ELEVENLABS_API_KEY;
if(!key)throw Error('Falta credencial de lectura');
const start=Math.floor(Date.parse('2026-12-06T20:54:00Z')/1000),end=Math.ceil(Date.parse('2026-12-06T21:00:00Z')/1000);
const norm=s=>String(s??'').normalize('NFC').replace(/\[[^\]]*\]/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const expected=norm(request.text);
const requestId=/^[a-zA-Z0-9_-]{1,128}$/;
const sha=b=>createHash('sha256').update(b).digest('hex');
async function get(path){
 const r=await fetch('https://api.elevenlabs.io'+path,{method:'GET',headers:{'xi-api-key':key},redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('Historial HTTP '+r.status);
 return r;
}
const q=new URLSearchParams({date_after_unix:String(start),date_before_unix:String(end),page_size:'100',source:'TTS'});
const list=await (await get('/v1/history?'+q)).json();
if(!Array.isArray(list.history)||list.has_more)throw Error('Historial no acotado.');
const bounded=list.history.filter(x=>x.date_unix>=start&&x.date_unix<end&&requestId.test(x.history_item_id??''));
const matchingText=x=>norm(x.text??(Array.isArray(x.dialogue)?x.dialogue.map(d=>d.text).join(' '):''))===expected;
const matches=bounded.filter(x=>matchingText(x));
console.log(JSON.stringify({entriesInSixMinuteWindow:bounded.length,textMatches:matches.length,expectedVoiceMatches:matches.filter(x=>x.voice_id===request.voiceId||x.dialogue?.some(d=>d.voice_id===request.voiceId)).length,expectedModelMatches:matches.filter(x=>x.model_id===request.model).length}));
if(matches.length>12)throw Error('Demasiadas coincidencias.');
for(const x of matches){
 const id=encodeURIComponent(x.history_item_id);
 const audio=Buffer.from(await (await get('/v1/history/'+id+'/audio')).arrayBuffer());
 if(!audio.length||audio.length>25*1024*1024)continue;
 const hash=sha(audio),packetHash=hash===request.sha256?null:audioPacketHash(audio);
 if(hash!==request.sha256&&packetHash!==request.packetSha256){console.log('Una toma del mismo texto no coincide con los bytes aprobados.');continue;}
 const d=await (await get('/v1/history/'+id)).json();
 if(d.history_item_id!==x.history_item_id||!matchingText(d))throw Error('Metadatos no coinciden.');
 let words=[];
 for(const a of [d.alignments?.normalized_alignment,d.alignments?.alignment]){
  try{
   const w=alignmentToWords(a,{skipTags:true});
   if(norm(w.map(v=>v.text).join(' '))===expected&&w.every((v,i)=>i===0||v.startMs>=w[i-1].startMs)){words=w;break;}
  }catch{}
 }
 const meta={historyItemId:d.history_item_id,voiceId:d.voice_id??d.dialogue?.[0]?.voice_id??null,model:d.model_id,audioSha256:hash,match:hash===request.sha256?'file':'mp3-packets',packetSha256:packetHash,wordCount:words.length,lastWordEndMs:words.at(-1)?.endMs??null,alignmentStatus:words.length?'matched':'unavailable'};
 const out=process.env.AUDIO_OUTPUT_DIR;mkdirSync(out,{recursive:false});
 writeFileSync(join(out,'narration.mp3'),audio);writeFileSync(join(out,'words.json'),JSON.stringify(words,null,2)+'\n');writeFileSync(join(out,'metadata.json'),JSON.stringify(meta,null,2)+'\n');
 console.log('Toma aprobada recuperada mediante verificación de huella; no se sintetizó audio.');
 process.exit(0);
}
throw Error('No se recuperó un archivo idéntico. Se conserva el original adjunto. No se sintetizó audio.');
