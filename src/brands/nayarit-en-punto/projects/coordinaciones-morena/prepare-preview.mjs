// Narración guía de prueba local. No consume créditos ni usa API.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
const scenes=JSON.parse(readFileSync(new URL('./scenes.json',import.meta.url),'utf8'));
const audio='public/brands/nayarit-en-punto/projects/coordinaciones-morena/audio';
mkdirSync(audio,{recursive:true});mkdirSync('out',{recursive:true});
const timings=scenes.map((s,i)=>{
  const output=join(audio,String(i).padStart(2,'0')+'.wav');
  execFileSync('espeak-ng',['-v','es-mx','-s','166','-w',output,s.voice],{stdio:'inherit'});
  const seconds=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',output],{encoding:'utf8'}).trim());
  if(!Number.isFinite(seconds)||seconds<=0)throw new Error('Duración inválida '+output);
  return Math.ceil(seconds*30)+9;
});
writeFileSync('out/coordinaciones-preview-props.json',JSON.stringify({timings,voice:true},null,2));
console.log('Duración de la guía:',timings.reduce((a,b)=>a+b,0)/30,'s');
