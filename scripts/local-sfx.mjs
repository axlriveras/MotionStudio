import {writeFileSync,existsSync,mkdirSync,realpathSync} from 'node:fs';
import {resolve,dirname,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

export const effects=['click','whoosh','impact','pulse','ambient'];
export function synthesize(effect,seconds){
  if(!effects.includes(effect)||!Number.isFinite(seconds)||seconds<0.05||seconds>30)throw Error('Efecto inválido; duración entre 0.05 y 30 s.');
  const rate=44100,n=Math.round(seconds*rate),b=Buffer.alloc(44+n*2);
  b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  let state=217619,low=0;
  for(let i=0;i<n;i++){
    const t=i/rate,p=i/(n-1);
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const noise=state/4294967296*2-1;low=low*.96+noise*.04;
    const sine=hz=>Math.sin(2*Math.PI*hz*t);
    let sample=0;
    if(effect==='click')sample=(sine(1400)*.65+noise*.35)*Math.exp(-p*14);
    if(effect==='whoosh')sample=(noise-low)*.75*Math.sin(Math.PI*p)**2;
    if(effect==='impact')sample=(Math.sin(2*Math.PI*(100*t-35*t*t/seconds))*.65+low*.35)*Math.exp(-p*7);
    if(effect==='pulse')sample=sine(180)*Math.sin(Math.PI*p)**2*(.6+.4*sine(3));
    if(effect==='ambient')sample=(sine(55)*.35+sine(82.5)*.15+low*.5)*Math.sin(Math.PI*p);
    const ramp=Math.max(0,Math.min(1,i/Math.max(1,rate*.005),(n-1-i)/Math.max(1,rate*.005)));
    b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,sample*ramp*.65))*32767),44+i*2);
  }
  return b;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const [kind,seconds,file,...rest]=process.argv.slice(2);
    if(!file||rest.length||extname(file)!=='.wav')throw Error('Uso: npm run audio:local -- click|whoosh|impact|pulse|ambient segundos salida.wav');
    const root=realpathSync(fileURLToPath(new URL('../public/',import.meta.url))),target=resolve(file);
    const rel=relative(root,target).replaceAll('\\','/');
    if(isAbsolute(rel)||!/^brands\/[a-z0-9-]+\/projects\/[a-z0-9-]+\/.+\.wav$/.test(rel)||existsSync(target))throw Error('Salida WAV nueva dentro de la carpeta pública del proyecto.');
    let ancestor=dirname(target);while(!existsSync(ancestor))ancestor=dirname(ancestor);
    if(realpathSync(ancestor)!==ancestor)throw Error('No usar enlaces simbólicos.');
    const data=synthesize(kind,Number(seconds));mkdirSync(dirname(target),{recursive:true});writeFileSync(target,data,{flag:'wx'});console.log('Efecto local generado:',target);
  }catch(error){console.error(error.message);process.exitCode=1;}
}
