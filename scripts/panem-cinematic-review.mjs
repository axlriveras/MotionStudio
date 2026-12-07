import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const cues = JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/cinematic-review-v4-cues.json', import.meta.url), 'utf8'));
const prefix = 'public/brands/axl-rivera/projects/panem-sistema-de-poder/cinematic-review-v4/';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const MAX = 16 * 1024 * 1024;

try {
  const [op, path] = process.argv.slice(2);
  if (op !== 'import' || !path) throw Error('Uso: node scripts/panem-cinematic-review.mjs import Panem-cuarto-corte-remotion.zip');
  const zip = resolve(path);
  const archive = readFileSync(zip);
  if (archive.length !== cues.package.bytes || hash(archive) !== cues.package.sha256) throw Error('El ZIP no coincide con la revisión verificada.');
  const list = execFileSync('unzip', ['-Z1', zip], {encoding:'utf8',maxBuffer:MAX}).trim().split('\n');
  const expected = [...cues.clips.map(c=>c.file), cues.audio.file, prefix+'manifest.json'];
  if (list.length !== expected.length || new Set(list).size !== list.length || list.some(name=>!expected.includes(name))) throw Error('Entradas inesperadas o repetidas.');
  const extract = name => execFileSync('unzip', ['-p', zip, name], {maxBuffer:MAX});
  const manifestBytes = extract(prefix+'manifest.json');
  if (hash(manifestBytes) !== cues.package.manifestSha256) throw Error('Manifiesto alterado.');
  const manifest = JSON.parse(manifestBytes);
  if (manifest.frames!==cues.frames || manifest.fps!==cues.fps || manifest.status!=='review-only' || manifest.clips.length!==cues.clips.length || manifest.audio.file!==cues.audio.file || manifest.audio.packetSha256!==cues.audio.packetSha256) throw Error('Manifiesto incompatible.');
  const records = manifest.clips.map((record,i)=>{
    const cue=cues.clips[i];
    for(const key of ['id','from','to','frames','mode','file']) if(record[key]!==cue[key]) throw Error('Tiempo o archivo inesperado: '+cue.id);
    return record;
  }).concat(manifest.audio);
  const staged = records.map(record=>{
    const bytes = extract(record.file);
    if(bytes.length!==record.bytes || hash(bytes)!==record.sha256) throw Error('Recurso alterado: '+record.file);
    return {file:record.file,bytes};
  }).concat({file:prefix+'manifest.json',bytes:manifestBytes});
  for(const item of staged){
    const target=resolve(root,item.file);
    if(existsSync(target)&&hash(readFileSync(target))!==hash(item.bytes)) throw Error('No se sobrescribe recurso distinto: '+item.file);
  }
  for(const item of staged){
    const target=resolve(root,item.file);
    mkdirSync(dirname(target),{recursive:true});
    if(!existsSync(target)) writeFileSync(target,item.bytes,{flag:'wx'});
  }
  console.log('Importados y verificados 38 clips, audio y manifiesto. Composición: ARPanemCorte4Revision. Solo revisión local.');
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
