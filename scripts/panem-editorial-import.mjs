import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,basename} from 'node:path';
import {importAssets,checkAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const manifests={'02A':'editorial-origen-a-assets.json','02B':'editorial-origen-b-assets.json','02C':'editorial-origen-c-assets.json','03A':'editorial-economia-a-assets.json','03B':'editorial-economia-b-assets.json','03C':'editorial-economia-c-assets.json','04A':'editorial-fragmentacion-a-assets.json'};
const arg=process.argv[2],part=process.argv[3]??(arg&&basename(arg).match(/^Panem-Parte(02[ABC]|03[ABC]|04A)(?:-Distrito2(?:-Hiperrealista)?)?-recursos\.zip$/)?.[1]||'02A');
try{
 if(!Object.hasOwn(manifests,part))throw Error('Parte desconocida: '+part);
 const m=JSON.parse(readFileSync(new URL(manifests[part],dir),'utf8'));
 if(arg==='--check')console.log(part,'verificados:',checkAssets(root,m.files));else{if(!arg)throw Error('Uso: npm run panem:editorial:import -- /ruta/'+m.archive);console.log(part,'importados y verificados:',importAssets(resolve(arg),root,m.files));}
}catch(e){console.error(e.message);process.exitCode=1;}
