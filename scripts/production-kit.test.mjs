import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {normalizeTimeline,reviewFrames,visualWarnings,makeLedger,ledgerStatus,changeTask,validateLedger,auditAssets,hashFile} from './production-kit.mjs';

const sha='a'.repeat(64);
const documentary=()=>({fps:30,openingFrames:30,durationInFrames:120,shots:[
  {id:'chapter/a',from:30,duration:30,path:'a.jpg',layout:'hero'},
  {id:'chapter/b',from:60,duration:30,path:'b.jpg',layout:'hero'},
  {id:'chapter/c',from:90,duration:30,path:'a.jpg',layout:'hero'}
]});
test('documentary opening and absolute frame coverage',()=>{
  const p=normalizeTimeline(documentary());
  assert.equal(p.scenes.length,4);
  assert.equal(p.total,120);
  assert.deepEqual(p.assets,['a.jpg','b.jpg']);
  assert.deepEqual(reviewFrames(p),[0,14,44,74,104,119]);
  assert.ok(reviewFrames(p,'cuts').includes(29));
  assert.ok(reviewFrames(p,'cuts').includes(30));
});
test('editorial overlap and resource deduplication',()=>{
  const p=normalizeTimeline({fps:30,scenes:[{id:'a',frames:60,kind:'image',src:'a.jpg'},{id:'b',frames:60,transitionFrames:15,kind:'image',src:'a.jpg'}],audio:[{src:'voice.mp3'}]});
  assert.equal(p.total,105);assert.equal(p.scenes[1].from,45);
  assert.deepEqual(p.assets,['voice.mp3','a.jpg']);
});
test('rejects gaps, duplicate ids, invalid frames and traversal',()=>{
  const d=documentary();d.shots[1].from=61;assert.throws(()=>normalizeTimeline(d),/Hueco/);
  const e=documentary();e.shots[1].id=e.shots[0].id;assert.throws(()=>normalizeTimeline(e),/duplicado/);
  const f=documentary();f.shots[0].path='../private';assert.throws(()=>normalizeTimeline(f),/Ruta/);
  const g=documentary();g.durationInFrames=121;assert.throws(()=>normalizeTimeline(g),/duración/);
});
test('warnings flag repetition without making aesthetic decisions',()=>{
  const warnings=visualWarnings(normalizeTimeline(documentary()));
  assert.ok(warnings.some(w=>w.kind==='layout-repetition'));
  assert.ok(warnings.some(w=>w.kind==='asset-reuse'));
});
test('independent tasks are ready but composition waits for its assets',()=>{
  const l=makeLedger(normalizeTimeline(documentary()),sha);
  const status=ledgerStatus(l);
  assert.ok(status.ready.includes('asset:a.jpg'));
  assert.ok(status.ready.includes('audio'));
  assert.ok(status.waiting.includes('compose:chapter/a'));
  assert.ok(status.waiting.includes('assemble'));
  assert.throws(()=>changeTask(l,'compose:chapter/a','claim','editor'),/no disponible/);
});
test('claims exclusive in ledger; completion requires owner and evidence',()=>{
  let l=makeLedger(normalizeTimeline(documentary()),sha);
  l=changeTask(l,'asset:a.jpg','claim','visual');
  assert.throws(()=>changeTask(l,'asset:a.jpg','claim','other'),/no disponible/);
  assert.throws(()=>changeTask(l,'asset:a.jpg','complete','other',{path:'a.jpg',sha256:sha}),/responsable/);
  assert.throws(()=>changeTask(l,'asset:a.jpg','complete','visual',null),/evidencia/);
  l=changeTask(l,'asset:a.jpg','complete','visual',{path:'a.jpg',sha256:sha});
  assert.ok(ledgerStatus(l).ready.includes('compose:chapter/a'));
  assert.ok(ledgerStatus(l).ready.includes('compose:chapter/c'));
});
test('failed work requires explicit retry and tracks attempts',()=>{
  let l=makeLedger(normalizeTimeline(documentary()),sha);
  l=changeTask(l,'audio','claim','sound');
  l=changeTask(l,'audio','fail','sound','permisos sin verificar');
  assert.ok(ledgerStatus(l).failed.includes('audio'));
  assert.throws(()=>changeTask(l,'audio','claim','sound'),/no disponible/);
  l=changeTask(l,'audio','retry','sound');
  l=changeTask(l,'audio','claim','sound');
  assert.equal(l.tasks.find(t=>t.id==='audio').attempts,2);
  assert.equal(l.tasks.find(t=>t.id==='audio').history.length,4);
});
test('rejects invalid dependency cycles and false completed dependencies',()=>{
  const l=makeLedger(normalizeTimeline(documentary()),sha);
  l.tasks.find(t=>t.id==='audio').deps=['assemble'];
  assert.throws(()=>validateLedger(l),/cíclica/);
});
test('release stays locked until every review and assembly is completed',()=>{
  let l=makeLedger(normalizeTimeline(documentary()),sha);
  const evidence={path:'review.json',sha256:sha};
  while(ledgerStatus(l).ready.length){
    const [id]=ledgerStatus(l).ready;
    if(id==='release-review')break;
    l=changeTask(l,id,'claim','editor');
    l=changeTask(l,id,'complete','editor',evidence);
  }
  assert.deepEqual(ledgerStatus(l).ready,['release-review']);
  assert.equal(ledgerStatus(l).completed,l.tasks.length-1);
});
test('hash audit catches missing and identical media without calling a provider',()=>{
  const dir=mkdtempSync(join(tmpdir(),'production-kit-'));
  try{
    writeFileSync(join(dir,'a.jpg'),'same bytes');
    const p=normalizeTimeline(documentary());
    let audit=auditAssets(p,dir);
    assert.equal(audit.missing,1);
    assert.equal(audit.present,1);
    writeFileSync(join(dir,'b.jpg'),'same bytes');
    audit=auditAssets(p,dir);
    assert.equal(audit.missing,0);
    assert.deepEqual(audit.duplicates[0].paths,['a.jpg','b.jpg']);
    assert.equal(audit.rows[0].sha256,hashFile(join(dir,'a.jpg')));
  }finally{rmSync(dir,{recursive:true,force:true});}
});
test('asset audit rejects symlink escape and empty files',()=>{
  const parent=mkdtempSync(join(tmpdir(),'production-kit-'));
  try{
    const dir=join(parent,'assets');
    // use a separate real directory to exercise path confinement
    const outside=join(parent,'secret');
    writeFileSync(outside,'not project media');
    // create directory using mkdtempSync inside parent to avoid extra helpers
    const root=mkdtempSync(dir+'-');
    symlinkSync(outside,join(root,'a.jpg'));
    writeFileSync(join(root,'b.jpg'),'');
    const audit=auditAssets(normalizeTimeline(documentary()),root);
    assert.equal(audit.invalid,2);
  }finally{rmSync(parent,{recursive:true,force:true});}
});
