// No llama a proveedores. Usa exclusivamente una toma ya generada y aprobada.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const normalize=text=>String(text).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/\b2023\b/g,'dos mil veintitres').replace(/\b2027\b/g,'dos mil veintisiete')
 .match(/[\p{L}\p{N}]+/gu)||[];

export function prepareAlignedProps(scenes,words,durationSeconds,fps=30){
 if(!Array.isArray(scenes)||!scenes.length||!Array.isArray(words)||!words.length||!Number.isFinite(durationSeconds)||durationSeconds<=0||!Number.isInteger(fps)||fps<=0)throw Error('Toma o parámetros inválidos.');
 const flattened=[],owner=[];
 words.forEach((w,i)=>{
  if(typeof w.text!=='string'||!w.text.trim()||/\s/.test(w.text.trim())||!Number.isFinite(w.startMs)||!Number.isFinite(w.endMs)||w.startMs<0||w.endMs<=w.startMs||(i>0&&w.startMs<words[i-1].startMs))throw Error('Marca de palabra inválida: '+i);
  for(const token of normalize(w.text)){flattened.push(token);owner.push(i);}
 });
 if(words.at(-1).endMs>durationSeconds*1000+100)throw Error('Las marcas exceden la duración del audio.');
 const expected=scenes.map(s=>normalize(s.voice));
 if(expected.some(t=>!t.length))throw Error('Hay una escena sin locución.');
 const target=expected.flat();
 const mismatch=target.findIndex((t,i)=>t!==flattened[i]);
 if(mismatch>=0||target.length!==flattened.length)throw Error('La toma no coincide con el guion V3. Diferencia en token '+(mismatch>=0?mismatch:Math.min(target.length,flattened.length))+'. Revisar la toma y las marcas antes del render; no se genera otra voz automáticamente.');
 const starts=[0];let tokens=0;
 for(let i=0;i<expected.length-1;i++){tokens+=expected[i].length;starts.push(owner[tokens]);if(owner[tokens]===owner[tokens-1])throw Error('Una palabra cruza el límite de dos escenas.');}
 const alignedWords=starts.map((start,i)=>words.slice(start,starts[i+1]??words.length).map(w=>({text:w.text.trim(),startMs:w.startMs,endMs:w.endMs})));
 const boundaries=[0];
 for(let i=1;i<starts.length;i++){
  const previous=words[starts[i]-1],next=words[starts[i]];
  const ms=(previous.endMs+next.startMs)/2;
  boundaries.push(Math.round(ms*fps/1000));
 }
 boundaries.push(Math.ceil(durationSeconds*fps)+Math.round(.3*fps));
 const timings=boundaries.slice(1).map((n,i)=>n-boundaries[i]);
 if(timings.some(n=>n<fps))throw Error('Una escena quedó por debajo de un segundo.');
 return {timings,voice:false,finalVoice:true,alignedWords};
}

export function prepareFinalVoice(inputDir){
 const input=resolve(inputDir);
 const scenes=JSON.parse(readFileSync(new URL('./scenes.json',import.meta.url),'utf8'));
 const words=JSON.parse(readFileSync(join(input,'words.json'),'utf8'));
 const source=join(input,'narration.mp3');
 const seconds=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',source],{encoding:'utf8'}).trim());
 const props=prepareAlignedProps(scenes,words,seconds);
 const output=resolve('public/brands/nayarit-en-punto/projects/coordinaciones-morena/audio');
 mkdirSync(output,{recursive:true});mkdirSync('out',{recursive:true});
 copyFileSync(source,join(output,'narration.mp3'));
 writeFileSync('out/coordinaciones-final-props.json',JSON.stringify(props,null,2));
 console.log('Audio validado: '+seconds.toFixed(2)+' s; '+props.timings.length+' escenas; '+props.alignedWords.flat().length+' palabras alineadas.');
 return props;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if(!process.argv[2])throw Error('Uso: node prepare-final-voice.mjs directorio-de-toma');
 prepareFinalVoice(process.argv[2]);
}
