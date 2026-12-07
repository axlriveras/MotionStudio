import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {importAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const prefix='public/brands/axl-rivera/projects/panem-sistema-de-poder/';
const manifestPath=prefix+'artwork/chapters/provenance-first-cut.json';
const manifestHash='476c442e56f65ea0f0dc49fe1c3f02ba565d9cf41f8aa2a25e650acaa7049790';
const packageHash='b091daf55fb1ad7d348bb9ccd83ddffb116e452fdfc203fdad92a4fefaa63cb1';
const sha=b=>createHash('sha256').update(b).digest('hex');
const plan=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/production-plan.json',import.meta.url),'utf8'));
try{
 const [operation,filename]=process.argv.slice(2);
 if(operation!=='import'||!filename)throw Error('Uso: node scripts/panem-first-cut-art.mjs import <ZIP>');
 const zip=resolve(filename);
 if(sha(readFileSync(zip))!==packageHash)throw Error('El ZIP no coincide con el paquete original de revisión.');
 const result=spawnSync('unzip',['-p',zip,manifestPath],{maxBuffer:1024*1024,timeout:15000});
 if(result.status!==0||result.error||sha(result.stdout)!==manifestHash)throw Error('Manifiesto de procedencia inválido.');
 const manifest=JSON.parse(result.stdout.toString('utf8'));
 const expected=new Map(plan.assets.map(a=>[a.id,prefix+a.path]));
 if(manifest.count!==46||manifest.assets.length!==46||new Set(manifest.assets.map(a=>a.id)).size!==46||manifest.assets.some(a=>expected.get(a.id)!==a.path||!(/^[a-f0-9]{64}$/).test(a.sha256)||a.status!=='review-only'))throw Error('Inventario no coincide.');
 const files=Object.fromEntries(manifest.assets.map(a=>[a.path,a.sha256]));files[manifestPath]=manifestHash;
 console.log('Recursos de revisión importados y verificados:',importAssets(zip,root,files)-1);
 console.log('No constituye aprobación artística o permiso de publicación. Conserva el estado review-only.');
}catch(e){console.error(e.message);process.exitCode=1;}
