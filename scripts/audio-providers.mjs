// Provider adapters run only in Node, never in the browser or render bundle.
export function alignmentToWords(alignment, {skipTags=false}={}) {
  const chars=alignment?.characters,starts=alignment?.character_start_times_seconds,ends=alignment?.character_end_times_seconds;
  if(!Array.isArray(chars)||!Array.isArray(starts)||!Array.isArray(ends)||chars.length!==starts.length||chars.length!==ends.length)throw Error('Alineación de caracteres inválida.');
  const result=[];let word='',start=0,end=0;
  const flush=()=>{if(word){if(end<=start)throw Error('Marca temporal sin duración.');result.push({text:word,startMs:Math.round(start*1000),endMs:Math.max(Math.round(start*1000)+1,Math.round(end*1000))});word='';}};
  const omitted=new Set();
  if(skipTags){
    let start=-1;
    for(let i=0;i<chars.length;i++){
      if(chars[i]==='[')start=i;
      else if(chars[i]===']'&&start>=0){for(let j=start;j<=i;j++)omitted.add(j);start=-1;}
    }
  }
  chars.forEach((ch,i)=>{
    if(omitted.has(i)){flush();return;}
    if(typeof ch!=='string'||!Number.isFinite(starts[i])||!Number.isFinite(ends[i])||starts[i]<0||ends[i]<starts[i])throw Error('Carácter o tiempo inválido.');
    if(/^\s+$/u.test(ch)){flush();return;}
    if(!word)start=starts[i];word+=ch;end=ends[i];
  });flush();if(!result.length)throw Error('No se recibieron palabras alineadas.');
  return result;
}
export function whisperToWords(data) {
  if(!Array.isArray(data?.words)||data.words.length===0)throw Error('Whisper no devolvió tiempos de palabra.');
  return data.words.map(w=>{
    if(typeof w.word!=='string'||!w.word.trim()||!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start<0||w.end<=w.start)throw Error('Palabra de Whisper inválida.');
    return {text:w.word.trim(),startMs:Math.round(w.start*1000),endMs:Math.max(Math.round(w.start*1000)+1,Math.round(w.end*1000))};
  }).sort((a,b)=>a.startMs-b.startMs);
}
async function request(url,options,fetcher=fetch) {
  const response=await fetcher(url,{...options,signal:AbortSignal.timeout(180000),redirect:'error'});
  if(!response.ok)throw Error('Proveedor HTTP '+response.status+'; consulta su panel. No se reintenta automáticamente.');
  return response;
}
export const V4_SETTINGS=Object.freeze({stability:0.5,similarity_boost:0.75,clone_strength:0});
export async function generateVoice({text,voiceId,key,model='eleven_multilingual_v2'},fetcher=fetch) {
  if(!key||!voiceId||!text.trim())throw Error('Falta texto, voz o credencial.');
  const response=await request('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(voiceId)+'/with-timestamps?output_format=mp3_44100_128',
    {method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text,model_id:model,...(model==='eleven_v4'?{voice_settings:V4_SETTINGS}:{})})},fetcher);
  const data=await response.json();
  if(typeof data.audio_base64!=='string'||!data.audio_base64)throw Error('Respuesta sin audio.');
  const audio=Buffer.from(data.audio_base64,'base64');
  if(!audio.length)throw Error('Respuesta de audio vacía.');
  let words=[];
  try{words=alignmentToWords(data.normalized_alignment??data.alignment,{skipTags:model==='eleven_v4'});}catch(error){if(model!=='eleven_v4')throw error;}
  return {audio,words};
}
export async function transcribe({audio,filename,key,language='es'},fetcher=fetch) {
  if(!key||!audio.length||audio.length>25*1024*1024)throw Error('Falta clave o audio; límite de 25 MiB.');
  const form=new FormData();
  form.append('file',new Blob([audio]),filename);
  form.append('model','whisper-1');
  form.append('response_format','verbose_json');
  form.append('timestamp_granularities[]','word');
  if(language)form.append('language',language);
  const response=await request('https://api.openai.com/v1/audio/transcriptions',
    {method:'POST',headers:{Authorization:'Bearer '+key},body:form},fetcher);
  return whisperToWords(await response.json());
}
export async function generateSfx({text,duration,key},fetcher=fetch) {
  if(!key||!text.trim()||!Number.isFinite(duration)||duration<0.5||duration>30)throw Error('Efecto inválido: duración de 0.5 a 30 segundos, texto y clave.');
  const response=await request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
    {method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text,duration_seconds:duration,model_id:'eleven_text_to_sound_v2'})},fetcher);
  const audio=Buffer.from(await response.arrayBuffer());
  if(!audio.length)throw Error('Respuesta de efecto vacía.');
  return audio;
}

/** Read-only voice discovery; omit samples, private metadata and raw responses. */
export async function listVoices({key,search=''},fetcher=fetch) {
  if(!key)throw Error('Falta ELEVENLABS_API_KEY.');
  if(typeof search!=='string'||search.length>100)throw Error('Búsqueda inválida (máximo 100 caracteres).');
  const seen=new Map(),tokens=new Set();
  let token;
  for(let page=0;page<10;page++){
    const url=new URL('https://api.elevenlabs.io/v2/voices');
    url.searchParams.set('page_size','100');
    url.searchParams.set('include_total_count','false');
    if(search.trim())url.searchParams.set('search',search.trim());
    if(token)url.searchParams.set('next_page_token',token);
    const result=await request(url.toString(),{method:'GET',headers:{'xi-api-key':key}},fetcher);
    const data=await result.json();
    if(!Array.isArray(data?.voices)||typeof data.has_more!=='boolean')throw Error('Respuesta de voces inválida.');
    for(const v of data.voices){
      if(typeof v.voice_id!=='string'||!v.voice_id||typeof v.name!=='string')throw Error('Voz inválida en la respuesta.');
      const labels={};
      for(const field of ['language','accent','gender','age','use_case'])if(typeof v.labels?.[field]==='string')labels[field]=v.labels[field];
      seen.set(v.voice_id,{voice_id:v.voice_id,name:v.name,category:typeof v.category==='string'?v.category:null,labels});
    }
    if(!data.has_more)return {voices:[...seen.values()],truncated:false};
    token=data.next_page_token;
    if(typeof token!=='string'||!token||tokens.has(token))throw Error('Paginación inválida de ElevenLabs.');
    tokens.add(token);
  }
  return {voices:[...seen.values()],truncated:true};
}
