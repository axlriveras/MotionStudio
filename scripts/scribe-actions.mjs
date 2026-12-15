// Manual-only job: never write source, key or transcript to the repository/log.
import {mkdtempSync,writeFileSync,readFileSync,statSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {transcribeScribe,encryptTranscript,validateRecipient,checkSubscription} from './scribe.mjs';

const MAX_SOURCE=25*1024*1024, MAX_SECONDS=120;
function safeURL(raw) {
  const u=new URL(raw);
  if (u.protocol!=='https:' || u.username || u.password || u.port || !['drive.google.com','drive.usercontent.google.com','storage.googleapis.com'].includes(u.hostname) && !u.hostname.endsWith('.googleusercontent.com')) throw Error('Fuente HTTPS directa no autorizada.');
  return u;
}
async function fetchMedia(rawUrl) {
  let url=safeURL(rawUrl);
  for(let i=0;i<=3;i++){
    const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(45000)});
    if([301,302,303,307,308].includes(r.status)){
      const next=r.headers.get('location');await r.body?.cancel();
      if(!next||i===3)throw Error('Redireccion no admitida.');
      url=safeURL(new URL(next,url));continue;
    }
    if(!r.ok||!r.body)throw Error('Fuente inaccesible.');
    if(Number(r.headers.get('content-length'))>MAX_SOURCE||/text\/html/i.test(r.headers.get('content-type')??'')){await r.body.cancel();throw Error('Fuente no directa o demasiado grande.');}
    const chunks=[];let bytes=0;
    for await(const chunk of r.body){bytes+=chunk.length;if(bytes>MAX_SOURCE)throw Error('Fuente supera 25 MiB.');chunks.push(Buffer.from(chunk));}
    if(!bytes)throw Error('Fuente vacia.');
    return Buffer.concat(chunks);
  }
  throw Error('Fuente no disponible.');
}
function mediaCommand(command,args){
  const r=spawnSync(command,args,{encoding:'utf8',timeout:45000,maxBuffer:1024*1024});
  if(r.error||r.status!==0)throw Error('No se pudo verificar o convertir el medio.');
  return r.stdout;
}
async function main(){
  const env=process.env,key=env.ELEVENLABS_API_KEY?.trim();
  if(!key)throw Error('Falta la clave existente de ElevenLabs.');
  if(env.SCRIBE_OPERATION==='check'){
    await checkSubscription(key);console.log('Consulta de solo lectura: reserva suficiente y excedentes desactivados segun la API. Auto Top Up requiere comprobacion separada.');return;
  }
  if(env.SCRIBE_OPERATION!=='transcribe'||env.GITHUB_RUN_ATTEMPT!=='1'||env.SCRIBE_ALLOW_PAID!=='true'||env.SCRIBE_TOP_UP_OFF!=='true'||env.SCRIBE_NEW_AUDIO!=='true')throw Error('Faltan autorizaciones o se intento reejecutar una transcripcion.');
  if(!env.SCRIBE_OUTPUT||existsSync(env.SCRIBE_OUTPUT)||!/^[a-f0-9]{64}$/.test(env.SCRIBE_SOURCE_SHA256||''))throw Error('Salida o huella de fuente invalida.');
  const recipient=validateRecipient(env.SCRIBE_RECIPIENT_PUBLIC_KEY||'');
  const encoded=(env.SCRIBE_AUDIO_B64||'').trim(),url=(env.SCRIBE_SOURCE_URL||'').trim();
  if(Boolean(encoded)===Boolean(url))throw Error('Configurar exactamente una fuente secreta.');
  const work=mkdtempSync(join(tmpdir(),'motionstudio-scribe-'));
  try{
    let bytes;
    if(encoded){
      if(encoded.length>48*1024||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw Error('Audio base64 invalido.');
      bytes=Buffer.from(encoded,'base64');
      if(bytes.toString('base64')!==encoded)throw Error('Audio base64 no canonico.');
    }else bytes=await fetchMedia(url);
    if(!bytes.length||bytes.length>MAX_SOURCE||createHash('sha256').update(bytes).digest('hex')!==env.SCRIBE_SOURCE_SHA256)throw Error('El archivo no coincide con la huella autorizada.');
    const source=join(work,'input.media'),wav=join(work,'speech.wav');
    writeFileSync(source,bytes,{flag:'wx',mode:0o600});
    const probe=JSON.parse(mediaCommand('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-show_entries','format=duration:stream=codec_type','-of','json',source]));
    const seconds=Number(probe.format?.duration);
    if(!Number.isFinite(seconds)||seconds<=0||seconds>MAX_SECONDS||!probe.streams?.some(s=>s.codec_type==='audio'))throw Error('Se requiere audio de hasta 120 segundos.');
    mediaCommand('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file,pipe','-i',source,'-map','0:a:0','-vn','-ac','1','-ar','16000','-c:a','pcm_s16le','-t',String(MAX_SECONDS),wav]);
    if(statSync(wav).size>MAX_SOURCE)throw Error('Audio demasiado grande.');
    await checkSubscription(key);
    const words=await transcribeScribe({audio:readFileSync(wav),filename:'speech.wav',key,language:env.SCRIBE_LANGUAGE||'es',model:'scribe_v3'});
    if(words.some(w=>w.endMs>(seconds+0.5)*1000))throw Error('Marcas fuera de la duracion del medio.');
    const envelope=encryptTranscript({sourceSha256:env.SCRIBE_SOURCE_SHA256,model:'scribe_v3',words},recipient);
    writeFileSync(env.SCRIBE_OUTPUT,JSON.stringify(envelope,null,2)+'\n',{flag:'wx',mode:0o600});
    console.log('Transcripcion cifrada disponible. Verificar las palabras y los tiempos antes de publicar.');
  }finally{rmSync(work,{recursive:true,force:true});}
}
main().catch(()=>{console.error('Operacion bloqueada o fallida. Revisa permisos de lectura de suscripcion y Speech to Text, saldo, excedentes, fuente y confirmaciones. No reintentar sin consultar consumo.');process.exitCode=1;});
