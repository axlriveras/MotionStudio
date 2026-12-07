import {createHash} from 'node:crypto';
import {existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const prefix='public/brands/axl-rivera/projects/panem-sistema-de-poder/';
export const ZIP_NAME='Panem-recursos-direccion-hibrida.zip';
export const manifest=Object.fromEntries(Object.entries({
  'artwork/capital-detail.jpg':'4218f911b211b672c334fe7bf2626eff056bd59a6d7ebc700347320f303cae65',
  'artwork/capitol.jpg':'4de8ac43b0de56092866e516b58beb98da7a390c566bdb613803bb79c3f1b1ce',
  'artwork/district-collage.jpg':'cf21d2401219fe9843c6d351346ba72919b3c1fc931d7ba6d959f4652af4d6ba',
  'artwork/industrial-wide.jpg':'1383cfc02e85c8ef5f3601fe13b80eb3a946067d361cec7caa2b210dc46b0be4',
  'artwork/industry.jpg':'46be968c5448828ffbc5503ffddd7a3dc7072005df70bfbc9436f3230f3c478e',
  'artwork/paper.jpg':'5ef1f8c680fe9869806b639b0a6cc67bcf59d1e80579a4c3c8a237639ba7a581',
  'artwork/workers.jpg':'d5d6004f9a7f2c424d3f57033b832f02fa4bf192097de33ed6453eda32c48e74',
  'narration.mp3':'738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748',
  'artwork/provenance.json':'032930c0dfde1d332a095530106ae2007e406327f2c2b6bafc730bdd756d41dc'
}).map(([name,sha])=>[prefix+name,sha]));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function dest(directory,path){
  const base=resolve(directory),target=resolve(base,path);
  if(!target.startsWith(base+sep))throw Error('Ruta fuera del proyecto: '+path);
  for(let p=target;p!==base;p=dirname(p)){
    let info;try{info=lstatSync(p);}catch(e){if(e.code==='ENOENT')continue;throw e;}
    if(info.isSymbolicLink()||(p===target?!info.isFile():!info.isDirectory()))throw Error('Ruta no segura: '+p);
  }
  return target;
}
function unzip(args){
  const p=spawnSync('unzip',args,{maxBuffer:4*1024*1024,timeout:15000});
  if(p.error?.code==='ENOENT')throw Error('Falta unzip. Instalar unzip y volver a ejecutar.');
  if(p.error||p.status!==0)throw Error('No se pudo leer el ZIP. Verifica que sea el paquete original de Panem.');
  return p.stdout;
}
export function checkAssets(directory=root,files=manifest){
  for(const [path,sha] of Object.entries(files)){
    const target=dest(directory,path);
    if(!existsSync(target))throw Error('Recurso ausente: '+path+'. Importa '+ZIP_NAME+'.');
    if(hash(readFileSync(target))!==sha)throw Error('Recurso distinto al aprobado: '+path+'. Conserva una copia antes de sustituirlo.');
  }
  return Object.keys(files).length;
}
export function importAssets(zip,directory=root,files=manifest){
  const archive=resolve(zip),names=unzip(['-Z1',archive]).toString('utf8').trimEnd().split('\n');
  const allowed=new Set([...Object.keys(files),'PANEM-IMPORTACION.txt']);
  if(names.some(n=>!allowed.has(n))||new Set(names).size!==names.length)throw Error('ZIP con entradas desconocidas o duplicadas. No se importo nada.');
  const staged=Object.entries(files).map(([path,sha])=>{
    if(!names.includes(path))throw Error('Falta recurso en el ZIP: '+path);
    const data=unzip(['-p',archive,path]),target=dest(directory,path);
    if(hash(data)!==sha)throw Error('Huella incorrecta: '+path);
    if(existsSync(target)&&hash(readFileSync(target))!==sha)throw Error('Existe un archivo distinto: '+path+'. Mueve ese archivo antes de importar.');
    return {data,target};
  });
  for(const {target,data} of staged){
    if(existsSync(target))continue;
    mkdirSync(dirname(target),{recursive:true});writeFileSync(target,data,{flag:'wx'});
  }
  return checkAssets(directory,files);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const [mode='check',file]=process.argv.slice(2);
    if(!['check','import','studio'].includes(mode))throw Error('Usa check, import o studio.');
    const zip=file?resolve(file):resolve(root,ZIP_NAME);
    if(mode==='import'||(mode==='studio'&&existsSync(zip)))console.log('Recursos importados y verificados:',importAssets(zip));
    else console.log('Recursos verificados:',checkAssets());
    if(mode==='studio'){
      if(!existsSync(resolve(root,'node_modules/.bin/remotion')))throw Error('Ejecuta npm ci antes de abrir Studio.');
      console.log('Abre el puerto 3000 en Ports de Codespaces. Composicion: ARPanemApertura.');
      const result=spawnSync('npm',['run','dev','--','--port=3000','--no-open'],{cwd:root,stdio:'inherit'});
      process.exitCode=result.status??(result.signal==='SIGINT'?130:1);
      if(result.error)throw result.error;
    }
  }catch(e){console.error(e.message);process.exitCode=1;}
}
