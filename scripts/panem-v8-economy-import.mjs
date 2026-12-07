import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {importAssets,checkAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const plan=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/v8-economy-assets.json',import.meta.url),'utf8'));
const manifest=Object.fromEntries(plan.assets.map(a=>[a.path,a.sha256]));
try{const input=process.argv[2];if(input==='--check')console.log('Recursos verificados:',checkAssets(root,manifest));else{if(!input)throw Error('Uso: npm run panem:v8:economia:import -- /ruta/'+plan.archive);console.log('Recursos importados y verificados:',importAssets(resolve(input),root,manifest));}}catch(e){console.error(e.message);process.exitCode=1;}
