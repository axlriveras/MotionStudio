import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {generateVoice,listVoices} from './audio-providers.mjs';

export const MAX_NARRATION_CHARS=5000;
export function parseInputs(env) {
  const operation=env.AUDIO_OPERATION||'list';
  if(operation!=='list'&&operation!=='voice')throw Error('Operación desconocida.');
  const key=env.ELEVENLABS_API_KEY?.trim();
  if(!key)throw Error('Configura ELEVENLABS_API_KEY en GitHub Secrets.');
  const search=(env.AUDIO_SEARCH||'').trim();
  if(search.length>100)throw Error('Búsqueda demasiado larga.');
  if(operation==='list')return {operation,key,search};
  if(env.AUDIO_ALLOW_PAID!=='true')throw Error('Autoriza expresamente el consumo de créditos antes de generar.');
  const text=(env.AUDIO_TEXT||'').trim(),voiceId=(env.AUDIO_VOICE_ID||'').trim();
  if(!text||text.length>MAX_NARRATION_CHARS)throw Error('La narración debe contener entre 1 y '+MAX_NARRATION_CHARS+' caracteres.');
  if(!/^[A-Za-z0-9_-]{1,128}$/.test(voiceId))throw Error('Introduce un Voice ID válido, obtenido de tu biblioteca.');
  return {operation,key,text,voiceId};
}
export async function execute(inputs,fetcher=fetch) {
  if(inputs.operation==='list'){
    const data=await listVoices({key:inputs.key,search:inputs.search},fetcher);
    return {files:{'voices.json':JSON.stringify(data,null,2)+'\n'},message:'Consulta de voces completada. '+data.voices.length+' voces disponibles'+(data.truncated?' (lista parcial; utiliza búsqueda).':'.')};
  }
  const result=await generateVoice({text:inputs.text,voiceId:inputs.voiceId,key:inputs.key,model:'eleven_multilingual_v2'},fetcher);
  const last=result.words.at(-1);
  if(!last||result.words.some((w,i)=>i>0&&w.startMs<result.words[i-1].startMs))throw Error('Marcas temporales desordenadas o ausentes.');
  return {files:{'narration.mp3':result.audio,'words.json':JSON.stringify(result.words,null,2)+'\n','metadata.json':JSON.stringify({model:'eleven_multilingual_v2',voiceId:inputs.voiceId,inputCharacters:inputs.text.length,wordCount:result.words.length,lastWordEndMs:last.endMs},null,2)+'\n'},message:'Narración generada con '+result.words.length+' marcas de palabra. Verifica los créditos en ElevenLabs y escucha el MP3.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const inputs=parseInputs(process.env);
    if(!process.env.AUDIO_OUTPUT_DIR)throw Error('Falta el directorio de salida.');
    const dir=resolve(process.env.AUDIO_OUTPUT_DIR);
    mkdirSync(dir,{recursive:false});
    const result=await execute(inputs);
    for(const [name,content] of Object.entries(result.files))writeFileSync(join(dir,name),content,{flag:'wx'});
    console.log(result.message);
  }catch(error){console.error(error.message);process.exitCode=1;}
}
