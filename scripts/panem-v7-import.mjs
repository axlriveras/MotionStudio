import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {importAssets,checkAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const photo=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/v7-photo-import.json',import.meta.url),'utf8'));
const manifest=Object.fromEntries(photo.assets.map(a=>[a.path,a.sha256]));
try{
 const file=process.argv[2];
 if(file==='--check')console.log('Placas verificadas:',checkAssets(root,manifest));
 else{
  if(!file)throw Error('Uso: npm run panem:v7:import -- /ruta/'+photo.archive);
  console.log('Placas importadas y verificadas:',importAssets(resolve(file),root,manifest));
 }
}catch(e){console.error(e.message);process.exitCode=1;}
