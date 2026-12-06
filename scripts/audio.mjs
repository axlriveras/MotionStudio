import {readFileSync,writeFileSync,existsSync,statSync,mkdirSync,realpathSync} from 'node:fs';
import {basename,dirname,resolve,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateVoice,generateSfx,transcribe} from './audio-providers.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
function output(path,extension) {
  if(!path||extname(path)!==extension)throw Error('Salida debe terminar en '+extension);
  const full=resolve(path),publicRoot=realpathSync(resolve(root,'public'));
  const rel=relative(publicRoot,full).replaceAll('\\','/');
  if(isAbsolute(rel)||!/^brands\/[a-z0-9-]+\/projects\/[a-z0-9-]+\/.+/.test(rel))throw Error('Salida debe pertenecer a public/brands/<marca>/projects/<proyecto>/.');
  if(existsSync(full))throw Error('No se sobrescriben recursos existentes: '+path);
  const parent=dirname(full);let ancestor=parent;
  while(!existsSync(ancestor))ancestor=dirname(ancestor);
  const actual=realpathSync(ancestor);
  const actualRel=relative(publicRoot,actual).replaceAll('\\','/');
  if(actualRel!==relative(publicRoot,ancestor).replaceAll('\\','/'))throw Error('No se permiten rutas de salida mediante enlaces simbólicos.');
  mkdirSync(parent,{recursive:true});
  return full;
}
const write=(path,data)=>writeFileSync(path,data,{flag:'wx'});
const json=data=>JSON.stringify(data,null,2)+'\n';
function textFile(path) {
  if(!path||statSync(path).size>200000)throw Error('Archivo de texto ausente o demasiado grande.');
  const text=readFileSync(path,'utf8').trim();
  if(!text)throw Error('Texto vacío.');return text;
}
try {
  const [command,...args]=process.argv.slice(2);
  if(!args.includes('--allow-paid'))throw Error('Las API externas pueden generar cargos y enviar datos a terceros. Añade --allow-paid tras autorizarlos.');
  const positional=args.filter(a=>a!=='--allow-paid');
  if(command==='voice'&&positional.length===3){
    const [input,mp3,captions]=positional;
    const text=textFile(input),audioPath=output(mp3,'.mp3'),wordsPath=output(captions,'.json');
    const result=await generateVoice({text,voiceId:process.env.ELEVENLABS_VOICE_ID,key:process.env.ELEVENLABS_API_KEY,model:process.env.ELEVENLABS_MODEL_ID||undefined});
    write(audioPath,result.audio);write(wordsPath,json(result.words));
    console.log('Narración y tiempos guardados:',audioPath,wordsPath);
  }else if(command==='transcribe'&&(positional.length===2||positional.length===3)){
    const [input,captions,language='es']=positional;
    if(statSync(input).size>25*1024*1024)throw Error('Divide el audio: máximo 25 MiB.');
    const wordsPath=output(captions,'.json');
    const words=await transcribe({audio:readFileSync(input),filename:basename(input),key:process.env.OPENAI_API_KEY,language});
    write(wordsPath,json(words));console.log('Transcripción guardada:',wordsPath);
  }else if(command==='sfx'&&positional.length===3){
    const [input,mp3,seconds]=positional;
    const audioPath=output(mp3,'.mp3');
    write(audioPath,await generateSfx({text:textFile(input),duration:Number(seconds),key:process.env.ELEVENLABS_API_KEY}));
    console.log('Efecto guardado:',audioPath);
  }else throw Error('Uso: voice guion.txt salida.mp3 palabras.json | transcribe audio.mp3 palabras.json [es] | sfx prompt.txt salida.mp3 segundos; añadir --allow-paid.');
}catch(error){console.error(error.message);process.exitCode=1;}
