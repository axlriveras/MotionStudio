import {readFileSync, realpathSync, statSync} from 'node:fs';
import {resolve, relative, isAbsolute, dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';

const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const kinds=new Set(['wide','medium','detail','macro','map','diagram','document','typography','footage','collage','3d','hold']);
const moves=new Set(['static','push','pull','pan-left','pan-right','tilt','orbit','parallax','graphic','handheld','cut']);
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const safeAsset=v=>typeof v==='string'&&/^[\p{L}\p{N}_ .-]+(?:\/[\p{L}\p{N}_ .-]+)*$/u.test(v)&&v.split('/').every(s=>s.trim()&&!s.startsWith('.'));

export function reviewPlan(p,{assetHash}={}){
  const errors=[],warnings=[],notes=[];
  const error=(id,message)=>errors.push({id,message});
  const warn=(id,message)=>warnings.push({id,message});
  if(!p||typeof p!=='object'||p.version!==1||!slug.test(p.brand??'')||!slug.test(p.project??'')||!Number.isInteger(p.fps)||p.fps<1||p.fps>60||!Number.isInteger(p.durationFrames)||p.durationFrames<1||!Array.isArray(p.shots)||p.shots.length===0){
    error('plan','Se requieren version 1, brand/project, fps 1..60, durationFrames y shots no vacíos.');
    return {ok:false,errors,warnings,notes};
  }
  const ids=new Set(),seenPaths=new Map(),seenHashes=new Map(),hashCache=new Map();
  let previous,covered=0,run=0;
  for(const s of p.shots){
    if(!s||typeof s!=='object'){error('shot','Plano inválido.');continue;}
    const id=String(s.id??'shot');
    if(!slug.test(id)||ids.has(id))error(id,'ID inválido o duplicado.');
    ids.add(id);
    if(!Number.isInteger(s.from)||!Number.isInteger(s.end)||s.from<0||s.end<=s.from||s.end>p.durationFrames){error(id,'Intervalo de frames inválido.');continue;}
    if(s.from!==covered)error(id,'La pista editorial debe ser continua y no solaparse; documentar transiciones aparte.');
    covered=s.end;
    if(!nonempty(s.purpose)||!nonempty(s.visual)||!kinds.has(s.kind)||!moves.has(s.move))error(id,'Faltan propósito, visual, tipo o movimiento válidos.');
    if(!Array.isArray(s.assets))error(id,'assets debe ser un arreglo (vacío para gráficos originales).');
    if(previous&&previous.kind===s.kind&&previous.move===s.move)run++;else run=1;
    if(run===3&&!nonempty(s.intentionalRepeat))warn(id,'Tres planos consecutivos con la misma escala/tipo y movimiento; revisar monotonía.');
    if(s.end-s.from>p.fps*8&&!nonempty(s.holdReason))warn(id,'Plano mayor a 8 s sin motivo registrado; revisar ritmo, no recortar automáticamente.');
    if(Array.isArray(s.assets))for(const a of s.assets){
      if(!a||!safeAsset(a.path)||!nonempty(a.source)||!nonempty(a.rights)){error(id,'Asset requiere ruta local segura, source y rights.');continue;}
      const first=seenPaths.get(a.path);
      if(first&&first!==id&&!nonempty(s.intentionalRepeat))warn(id,'Asset repetido de '+first+': '+a.path);
      if(!first)seenPaths.set(a.path,id);
      if(assetHash)try{
        if(!hashCache.has(a.path))hashCache.set(a.path,assetHash(a.path));
        const hash=hashCache.get(a.path),prior=seenHashes.get(hash);
        if(prior&&prior.id!==id&&prior.path!==a.path&&!nonempty(s.intentionalRepeat))warn(id,'Contenido idéntico a '+prior.path+' ('+prior.id+').');
        if(!prior)seenHashes.set(hash,{id,path:a.path});
      }catch(e){error(id,'No se pudo comprobar '+a.path+': '+e.message);}
    }
    previous=s;
  }
  if(covered!==p.durationFrames)error('plan','La última toma debe terminar en durationFrames.');
  if(!assetHash)notes.push('Archivos y huellas no comprobados; ejecutar --check-assets.');
  notes.push('Advertencias heurísticas; revisar similitud visual, evidencia, ritmo y montaje real.');
  return {ok:errors.length===0,errors,warnings,notes,summary:{shots:p.shots.length,seconds:p.durationFrames/p.fps,uniqueAssets:seenPaths.size}};
}
export function hashProjectAsset(root,asset){
  if(!safeAsset(asset))throw Error('Ruta inválida');
  const base=realpathSync(root),target=realpathSync(resolve(base,asset)),rel=relative(base,target);
  if(rel==='..'||rel.startsWith('..'+(process.platform==='win32'?'\\':'/'))||isAbsolute(rel)||!statSync(target).isFile())throw Error('Archivo fuera del proyecto o no regular');
  const h=createHash('sha256');
  // Limit read size to avoid memory exhaustion; large footage requires a separate inspection.
  if(statSync(target).size>256*1024*1024)throw Error('Archivo mayor de 256 MiB; revisar fuera de este comprobador');
  return h.update(readFileSync(target)).digest('hex');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  try{
    const [file,...flags]=process.argv.slice(2);
    if(!file||flags.some(f=>f!=='--check-assets'))throw Error('Uso: npm run film:plan -- plan.json [--check-assets]');
    const plan=JSON.parse(readFileSync(file,'utf8'));
    const repo=dirname(dirname(fileURLToPath(import.meta.url)));
    let assetHash;
    if(flags.includes('--check-assets')&&slug.test(plan.brand??'')&&slug.test(plan.project??'')){
      const root=resolve(repo,'public','brands',plan.brand,'projects',plan.project);
      assetHash=asset=>hashProjectAsset(root,asset);
    }
    const report=reviewPlan(plan,{assetHash});
    console.log(JSON.stringify(report,null,2));
    if(!report.ok)process.exitCode=1;
  }catch(e){console.error(e.message);process.exitCode=1;}
}
