// Provider adapters run only in Node, never in the browser or render bundle.
export function alignmentToWords(alignment) {
  const chars=alignment?.characters,starts=alignment?.character_start_times_seconds,ends=alignment?.character_end_times_seconds;
  if(!Array.isArray(chars)||!Array.isArray(starts)||!Array.isArray(ends)||chars.length!==starts.length||chars.length!==ends.length)throw Error('Alineación de caracteres inválida.');
  const result=[];let word='',start=0,end=0;
  const flush=()=>{if(word){if(end<=start)throw Error('Marca temporal sin duración.');result.push({text:word,startMs:Math.round(start*1000),endMs:Math.max(Math.round(start*1000)+1,Math.round(end*1000))});word='';}};
  chars.forEach((ch,i)=>{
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
export async function generateVoice({text,voiceId,key,model='eleven_multilingual_v2'},fetcher=fetch) {
  if(!key||!voiceId||!text.trim())throw Error('Falta texto, voz o credencial.');
  const response=await request('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(voiceId)+'/with-timestamps?output_format=mp3_44100_128',
    {method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text,model_id:model})},fetcher);
  const data=await response.json();
  if(typeof data.audio_base64!=='string'||!data.audio_base64)throw Error('Respuesta sin audio.');
  const words=alignmentToWords(data.alignment??data.normalized_alignment);
  const audio=Buffer.from(data.audio_base64,'base64');
  if(!audio.length)throw Error('Respuesta de audio vacía.');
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
