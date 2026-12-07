import {createHash, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, isAbsolute, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const assert = (condition, message) => { if (!condition) throw Error(message); };
const isInt = value => Number.isSafeInteger(value);
const digest = value => createHash('sha256').update(value).digest('hex');
const shaPattern = /^[a-f0-9]{64}$/;
const slug = /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/i;
const states = ['pending', 'running', 'failed', 'done'];

function assetPath(value) {
  assert(typeof value === 'string' && value.length > 0 && value.length <= 500 &&
    !value.includes('\\') && !value.includes(':') && !value.includes('\0') &&
    !value.split('/').some(s => !s.trim() || s.startsWith('.')),
    'Ruta de recurso inválida: ' + value);
  return value;
}

export function normalizeTimeline(input) {
  assert(input && typeof input === 'object', 'Falta línea de tiempo.');
  let scenes, total, assets = [], kind;
  if (Array.isArray(input.shots)) {
    kind = 'documentary';
    total = input.durationInFrames;
    assert(isInt(input.openingFrames ?? 0) && (input.openingFrames ?? 0) >= 0, 'Apertura inválida.');
    scenes = [
      ...((input.openingFrames ?? 0) > 0 ? [{id: 'opening', from: 0, end: input.openingFrames, layout: 'opening', assets: []}] : []),
      ...input.shots.map(s => ({id: s.id, from: s.from, end: s.from + s.duration,
        layout: s.layout ?? 'unspecified', assets: s.path ? [assetPath(s.path)] : []}))
    ];
    for (let i = 1; i < scenes.length; i++) assert(scenes[i].from === scenes[i-1].end, 'Hueco o solapamiento documental: ' + scenes[i].id);
  } else {
    kind = 'editorial';
    assert(Array.isArray(input.scenes), 'Se requiere manifiesto editorial o documental con shots.');
    let end = 0;
    scenes = input.scenes.map((s, i) => {
      const overlap = s.transitionFrames ?? 0;
      assert(isInt(s.frames) && s.frames > 0 && isInt(overlap) && overlap >= 0 &&
        (i === 0 ? overlap === 0 : overlap < Math.min(s.frames, input.scenes[i-1].frames)), 'Transición inválida: ' + s.id);
      const from = end - overlap;
      end = from + s.frames;
      return {id: s.id, from, end, layout: s.kind ?? 'unspecified', assets: s.src ? [assetPath(s.src)] : []};
    });
    total = end;
    assets = [...(input.audio ?? []).map(a => assetPath(a.src)),
      ...(input.brandMark ? [assetPath(input.brandMark)] : []),
      ...(input.sources ?? []).flatMap(s => s.asset ? [assetPath(s.asset)] : [])];
  }
  assert(isInt(input.fps) && input.fps > 0 && input.fps <= 120, 'FPS inválidos.');
  assert(isInt(total) && total > 0 && scenes.length > 0 && scenes.length <= 1000, 'Duración o cantidad de escenas inválida.');
  const ids = new Set();
  scenes.forEach((s,i) => {
    assert(typeof s.id === 'string' && slug.test(s.id) && !ids.has(s.id), 'ID de escena inválido o duplicado: ' + s.id);
    ids.add(s.id);
    assert(isInt(s.from) && isInt(s.end) && s.from >= 0 && s.end > s.from && s.end <= total, 'Rango inválido: ' + s.id);
    assert(i === 0 ? s.from === 0 : s.from >= scenes[i-1].from && s.end > scenes[i-1].end && s.from <= scenes[i-1].end, 'Orden o cobertura inválidos: ' + s.id);
  });
  assert(scenes.at(-1).end === total, 'La línea de tiempo no cubre la duración declarada.');
  return {kind, fps: input.fps, total, scenes, assets: [...new Set([...assets, ...scenes.flatMap(s=>s.assets)])]};
}

export function reviewFrames(plan, mode = 'quick') {
  assert(['quick','cuts'].includes(mode), 'Modo esperado: quick o cuts.');
  const frames = new Set([0, plan.total - 1]);
  for (const s of plan.scenes) {
    frames.add(s.from + Math.floor((s.end - s.from - 1) / 2));
    if (mode === 'cuts') {
      frames.add(s.from);
      frames.add(s.end - 1);
      if (s.from > 0) frames.add(s.from - 1);
      if (s.end < plan.total) frames.add(s.end);
    }
  }
  return [...frames].sort((a,b)=>a-b);
}

export function visualWarnings(plan) {
  const warnings = [];
  const uses = new Map();
  let run = 0, prior;
  for (const s of plan.scenes) {
    run = s.layout === prior ? run + 1 : 1;
    if (run === 3) warnings.push({kind:'layout-repetition', scene:s.id, layout:s.layout});
    prior = s.layout;
    if ((s.end - s.from)/plan.fps > 8) warnings.push({kind:'long-shot-review',scene:s.id,seconds:(s.end-s.from)/plan.fps});
    for (const path of s.assets) {
      if (uses.has(path)) warnings.push({kind:'asset-reuse',scene:s.id,previous:uses.get(path),path});
      else uses.set(path,s.id);
    }
  }
  return warnings;
}

function task(id, deps = []) {
  return {id, deps, status:'pending', owner:null, attempts:0, evidence:null, history:[]};
}
export function makeLedger(plan, sourceSha256) {
  assert(shaPattern.test(sourceSha256), 'Huella de fuente inválida.');
  const tasks = [];
  const assetTasks = new Map();
  for (const path of plan.assets) {
    const id = 'asset:' + path;
    assetTasks.set(path,id);
    tasks.push(task(id));
  }
  tasks.push(task('audio'));
  for (const scene of plan.scenes) {
    const compose = 'compose:' + scene.id;
    tasks.push(task(compose,scene.assets.map(a=>assetTasks.get(a))));
    tasks.push(task('review:' + scene.id,[compose]));
  }
  tasks.push(task('assemble',['audio', ...assetTasks.values(), ...plan.scenes.map(s=>'review:'+s.id)]));
  tasks.push(task('release-review',['assemble']));
  return {version:1, sourceSha256, tasks};
}
export function validateLedger(ledger) {
  assert(ledger?.version === 1 && shaPattern.test(ledger.sourceSha256) && Array.isArray(ledger.tasks), 'Registro inválido.');
  const byId = new Map();
  for (const t of ledger.tasks) {
    assert(typeof t.id === 'string' && t.id.length > 0 && !byId.has(t.id) &&
      Array.isArray(t.deps) && states.includes(t.status) && isInt(t.attempts) && t.attempts >= 0 &&
      Array.isArray(t.history), 'Tarea inválida: ' + t.id);
    assert(t.status !== 'running' || (typeof t.owner === 'string' && t.owner.trim()), 'Tarea activa sin responsable: ' + t.id);
    assert(t.status !== 'done' || (t.evidence && shaPattern.test(t.evidence.sha256) && typeof t.evidence.path === 'string'), 'Tarea completada sin evidencia: ' + t.id);
    byId.set(t.id,t);
  }
  const visiting = new Set(), visited = new Set();
  function visit(t) {
    assert(!visiting.has(t.id), 'Dependencia cíclica: ' + t.id);
    if (visited.has(t.id)) return;
    visiting.add(t.id);
    for (const id of t.deps) {
      assert(byId.has(id), 'Dependencia inexistente: ' + id);
      if (t.status === 'running' || t.status === 'done') assert(byId.get(id).status === 'done', 'Dependencia sin completar: ' + id);
      visit(byId.get(id));
    }
    visiting.delete(t.id); visited.add(t.id);
  }
  for (const t of ledger.tasks) visit(t);
  return byId;
}
export function ledgerStatus(ledger) {
  const byId = validateLedger(ledger);
  const groups = {ready:[], waiting:[], running:[], failed:[], done:[]};
  for (const t of ledger.tasks) {
    const group = t.status === 'pending' ? (t.deps.every(d=>byId.get(d).status==='done') ? 'ready':'waiting') : t.status;
    groups[group].push(t.id);
  }
  return {total:ledger.tasks.length, completed:groups.done.length, ...groups};
}
export function changeTask(ledger, id, action, owner, detail, at = new Date().toISOString()) {
  const next = structuredClone(ledger);
  const byId = validateLedger(next);
  const t = byId.get(id);
  assert(t, 'Tarea inexistente: ' + id);
  assert(typeof owner === 'string' && owner.trim() && owner.length <= 120, 'Indica responsable.');
  if (action === 'claim') {
    assert(t.status === 'pending' && t.deps.every(d=>byId.get(d).status==='done'), 'Tarea no disponible: ' + id);
    t.status = 'running'; t.owner = owner; t.attempts++;
  } else if (action === 'retry') {
    assert(t.status === 'failed', 'Solo se reintentan fallos explícitos.');
    t.status = 'pending'; t.owner = null;
  } else {
    assert(t.status === 'running' && t.owner === owner, 'La tarea no está asignada a este responsable.');
    if (action === 'complete') {
      assert(detail && shaPattern.test(detail.sha256) && typeof detail.path==='string' && detail.path.trim(), 'Falta evidencia verificable.');
      t.evidence = detail; t.status = 'done';
    } else if (action === 'fail') {
      assert(typeof detail === 'string' && detail.trim(), 'Indica el motivo del fallo.');
      t.status = 'failed';
    } else throw Error('Operación inválida.');
  }
  t.history.push({action,owner,at,...(detail ? {detail} : {})});
  validateLedger(next);
  return next;
}

export function hashFile(file) {
  const fd = openSync(file,'r');
  const hash = createHash('sha256');
  const buf = Buffer.alloc(1024*1024);
  try {
    for (let n; (n=readSync(fd,buf,0,buf.length,null))>0;) hash.update(buf.subarray(0,n));
    return hash.digest('hex');
  } finally {closeSync(fd);}
}
function inside(root, candidate) {
  const rel = relative(root,candidate);
  return rel !== '' && rel !== '..' && !rel.startsWith('..'+sep) && !isAbsolute(rel);
}
export function auditAssets(plan, dir) {
  const root = realpathSync(dir);
  assert(statSync(root).isDirectory(), 'La raíz de recursos no es directorio.');
  const rows = [];
  const hashes = new Map();
  for (const path of plan.assets) {
    assetPath(path);
    try {
      const file = realpathSync(resolve(root,path));
      assert(inside(root,file),'Recurso fuera de la raíz.');
      const st=statSync(file);
      assert(st.isFile() && st.size>0,'Recurso vacío o no es archivo.');
      const sha256=hashFile(file);
      rows.push({path,status:'present',bytes:st.size,sha256});
      if (!hashes.has(sha256)) hashes.set(sha256,[]);
      hashes.get(sha256).push(path);
    } catch (error) {
      rows.push({path,status:error.code==='ENOENT'?'missing':'invalid',reason:error.code==='ENOENT'?'No existe':error.message});
    }
  }
  const duplicates = [...hashes.entries()].filter(([,paths])=>paths.length>1).map(([sha256,paths])=>({sha256,paths}));
  return {scope:plan.kind==='documentary'?'Solo rutas de shots declaradas; apertura y audio requieren revisión aparte.':'Recursos declarados en manifiesto.',present:rows.filter(r=>r.status==='present').length,missing:rows.filter(r=>r.status==='missing').length,invalid:rows.filter(r=>r.status==='invalid').length,duplicates,rows};
}

function atomicWrite(file, transform) {
  const path = resolve(file);
  mkdirSync(dirname(path),{recursive:true});
  const lock = path+'.lock';
  const fd = openSync(lock,'wx');
  const tmp = path+'.'+randomUUID()+'.tmp';
  try {
    const previous = existsSync(path) ? JSON.parse(readFileSync(path,'utf8')) : null;
    const next = transform(previous);
    writeFileSync(tmp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
    renameSync(tmp,path);
    return next;
  } finally {rmSync(tmp,{force:true});closeSync(fd);rmSync(lock,{force:true});}
}
async function readTimeline(file) {
  const source=readFileSync(file);
  let input=JSON.parse(source.toString('utf8'));
  if (Array.isArray(input.scenes) && !Array.isArray(input.shots)) {
    const {projectSchema}=await import('../src/shared/editorial/schema.ts');
    input=projectSchema.parse(input);
  }
  return {plan:normalizeTimeline(input),sha256:digest(source)};
}
function checkSource(ledger,sha256) {
  assert(ledger,'Registro inexistente.');
  assert(ledger.sourceSha256===sha256,'La línea de tiempo cambió: crea un registro nuevo y revalida las evidencias.');
  validateLedger(ledger);
}
const print = value=>console.log(JSON.stringify(value,null,2));

async function main() {
  const [cmd,...args]=process.argv.slice(2);
  if (['plan','frames','audit','render-review','inspect'].includes(cmd)) {
    const [file,a,b,c,d]=args;
    assert(file,'Indica manifiesto o línea de tiempo.');
    const {plan,sha256}=await readTimeline(file);
    if (cmd==='plan') {
      assert(args.length===2,'Uso: plan timeline.json ledger.json');
      assert(resolve(file)!==resolve(a),'No sobrescribir la fuente.');
      const ledger=atomicWrite(a,previous=>{assert(!previous,'El registro ya existe.');return makeLedger(plan,sha256);});
      print(ledgerStatus(ledger));
    } else if (cmd==='frames') {
      assert(args.length<=2,'Uso: frames timeline.json [quick|cuts]');
      console.log(reviewFrames(plan,a).join(','));
    } else if (cmd==='inspect') {
      assert(args.length===1,'Uso: inspect timeline.json');
      print({sha256,kind:plan.kind,fps:plan.fps,frames:plan.total,seconds:plan.total/plan.fps,scenes:plan.scenes.length,assets:plan.assets.length,quickFrames:reviewFrames(plan).length,cutFrames:reviewFrames(plan,'cuts').length,warnings:visualWarnings(plan)});
    } else if (cmd==='audit') {
      assert(args.length===2,'Uso: audit timeline.json public/project');
      const result=auditAssets(plan,b??a);
      print(result);
      if(result.missing||result.invalid) process.exitCode=1;
    } else {
      assert(args.length>=3 && args.length<=5 && /^[A-Za-z0-9-]+$/.test(a),'Uso: render-review timeline.json ID out/review [quick|cuts] [props.json]');
      const frames=reviewFrames(plan,c);
      const outRoot=resolve(repo,'out');
      const output=resolve(b);
      assert(inside(outRoot,output) && !existsSync(output),'Salida nueva requerida dentro de out/.');
      mkdirSync(outRoot,{recursive:true});
      mkdirSync(dirname(output),{recursive:true});
      assert(realpathSync(dirname(output))===realpathSync(outRoot) || inside(realpathSync(outRoot),realpathSync(dirname(output))),'Salida fuera de out/.');
      mkdirSync(output);
      const cli=resolve(repo,'node_modules/@remotion/cli/remotion-cli.js');
      const flags=['render','src/index.ts',a,output,'--frames='+frames.join(','),'--image-format=png','--sequence','--scale=0.5','--is-production=false',...(d?['--props='+resolve(d)]:[])];
      const result=spawnSync(process.execPath,[cli,...flags],{cwd:repo,stdio:'inherit'});
      assert(!result.error && result.status===0,'Render falló; conserva salida parcial como diagnóstico, no como evidencia aprobada.');
      const images=readdirSync(output).filter(n=>n.endsWith('.png')).sort();
      assert(images.length===frames.length,'Cantidad de fotogramas renderizados distinta de la prevista.');
      print({status:'rendered-not-reviewed',composition:a,frames,output,images});
      writeFileSync(resolve(output,'review-evidence.json'),JSON.stringify({status:'rendered-not-reviewed',sourceSha256:sha256,composition:a,frames,images:images.map(name=>({name,sha256:hashFile(resolve(output,name))}))},null,2)+'\n',{flag:'wx'});
    }
    return;
  }
  if (['status','claim','complete','fail','retry'].includes(cmd)) {
    const [ledgerFile,timelineFile,id,owner,detail]=args;
    assert(ledgerFile && timelineFile,'Indica registro y línea de tiempo.');
    const {sha256}=await readTimeline(timelineFile);
    if(cmd==='status'){
      assert(args.length===2,'Uso: status ledger.json timeline.json');
      const ledger=JSON.parse(readFileSync(ledgerFile,'utf8'));checkSource(ledger,sha256);print(ledgerStatus(ledger));return;
    }
    assert(resolve(ledgerFile)!==resolve(timelineFile),'El registro y la fuente deben ser distintos.');
    assert(args.length===(['complete','fail'].includes(cmd)?5:4),'Uso: '+cmd+' ledger.json timeline.json task owner [evidence-file|reason]');
    const evidence=cmd==='complete' ? (()=>{const file=resolve(detail);assert(statSync(file).isFile()&&statSync(file).size>0,'Evidencia vacía o inválida.');return {path:relative(process.cwd(),file),sha256:hashFile(file)};})() : detail;
    const updated=atomicWrite(ledgerFile,previous=>{checkSource(previous,sha256);return changeTask(previous,id,cmd,owner,evidence);});
    print(ledgerStatus(updated));return;
  }
  throw Error('Comandos: plan, status, claim, complete, fail, retry, inspect, frames, audit, render-review.');
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
}
