import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {importAssets,checkAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/origin-art-import.json',import.meta.url),'utf8'));
const files=Object.fromEntries([...data.assets,data.provenance].map(a=>[a.path,a.sha256]));
const [command,arg]=process.argv.slice(2);
try{
 if(command==='check')console.log('Placas Origen verificadas:',checkAssets(root,files));
 else if(command==='import'&&arg)console.log('Placas Origen importadas:',importAssets(resolve(arg),root,files));
 else throw Error('Uso: node scripts/panem-origin-art.mjs import <ZIP> | check');
}catch(e){console.error(e.message);process.exitCode=1;}
