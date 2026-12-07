import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {importAssets} from './panem-assets.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const cues=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/motion-review-cues.json',import.meta.url),'utf8'));
const report=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/third-cut-local-review.json',import.meta.url),'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
try {
 const [op,file]=process.argv.slice(2);
 if(op!=='import'||!file)throw Error('Uso: node scripts/panem-motion-review.mjs import Panem-motion-remotion.zip');
 const zip=resolve(file);
 if(hash(readFileSync(zip))!==report.packages.import.sha256)throw Error('ZIP distinto del paquete de revisión verificado.');
 if(cues.status!=='review-only'||cues.clips.length!==15||cues.durationInFrames!==6809)throw Error('Manifiesto inesperado.');
 const files=Object.fromEntries(cues.clips.map(c=>[c.file,c.sha256]));
 files['public/brands/axl-rivera/projects/panem-sistema-de-poder/motion-review/manifest.json']=report.packages.import.manifestSha256;
 console.log('Insertos importados y verificados:',importAssets(zip,root,files)-1);
 console.log('Solo revisión; no constituye un render integral ni autoriza publicación.');
}catch(e){console.error(e.message);process.exitCode=1;}
