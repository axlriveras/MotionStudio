import {readFileSync,copyFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const EXPECTED_SHA='738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748';
const EXPECTED_PACKETS='5a9362456411ff2370c93ccac41e327d4a411fd19948791f2a96f3da7f61bcc2';
const normalized=s=>String(s).normalize('NFC').replace(/\[[^\]]*\]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase().split(/\s+/u).filter(Boolean);
export function openingProps(words,script){
  if(!Array.isArray(words))throw Error('words.json inválido.');
  if(!words.length)return {narration:true,words:[],cuts:[116,336,686],resourceCues:[101,137,158],thesisCues:[96,127,168]};
  if(words.some((w,i)=>typeof w.text!=='string'||!w.text.trim()||/\[|\]/.test(w.text)||!Number.isFinite(w.startMs)||!Number.isFinite(w.endMs)||w.startMs<0||w.endMs<=w.startMs||w.endMs>31243||(i>0&&w.startMs<words[i-1].startMs)))throw Error('Marcas inválidas o fuera del audio.');
  const tokens=words.flatMap(w=>normalized(w.text).map(t=>({t,startMs:w.startMs})));
  if(tokens.map(w=>w.t).join(' ')!==normalized(script).join(' '))throw Error('Las palabras no coinciden con el guion aprobado.');
  function at(s){
    const target=normalized(s);
    const idx=tokens.findIndex((_,i)=>target.every((x,j)=>tokens[i+j]?.t===x));
    if(idx<0)throw Error('Falta la frase de sincronización: '+s);
    return Math.round(tokens[idx].startMs*30/1000);
  }
  const cuts=[at('El Capitolio necesita'),at('Sin embargo'),at('La respuesta está')];
  if(!(cuts[0]>30&&cuts[1]>cuts[0]+60&&cuts[2]>cuts[1]+60&&960>cuts[2]+60))throw Error('Cortes fuera de rango.');
  const relative=(phrases,start,end)=>phrases.map(s=>{const f=at(s)-start;if(f<0||f>=end-start)throw Error('Señal fuera de escena: '+s);return f;});
  return {narration:true,words,cuts,resourceCues:relative(['alimentarse','generar energía','fabricar'],cuts[0],cuts[1]),thesisCues:relative(['economía','instituciones','capacidad'],cuts[2],960)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [source,output]=process.argv.slice(2);
  if(!source||!output)throw Error('Uso: node prepare-opening.mjs <carpeta con narration.mp3 y words.json opcional> <props.json>');
  const mp3=join(source,'narration.mp3'),audio=readFileSync(mp3);
  if(createHash('sha256').update(audio).digest('hex')!==EXPECTED_SHA){
    const result=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-'],{input:audio,encoding:'utf8',timeout:30000,maxBuffer:1048576});
    if(result.status!==0||!result.stdout?.includes('SHA256='+EXPECTED_PACKETS))throw Error('La narración no coincide con la toma aprobada.');
  }
  const wordsFile=join(source,'words.json');
  const words=existsSync(wordsFile)?JSON.parse(readFileSync(wordsFile,'utf8')):[];
  const script=readFileSync(fileURLToPath(new URL('./opening-voice-v4.txt',import.meta.url)),'utf8');
  const props=openingProps(words,script);
  const dir=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder');
  mkdirSync(dir,{recursive:true});
  copyFileSync(mp3,join(dir,'narration.mp3'));
  writeFileSync(output,JSON.stringify(props,null,2));
  console.log('Toma V4 aprobada verificada; '+(words.length?words.length+' palabras alineadas.':'sin marcas: solo montaje preliminar basado en pausas.'));
}
