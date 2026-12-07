import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPlan,hashProjectAsset} from './film-plan.mjs';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const shot=(id,from,end,path='a.png')=>({id,from,end,purpose:'Explicar',visual:'Objeto concreto',kind:'wide',move:'push',assets:[{path,source:'own',rights:'own'}]});
const plan=shots=>({version:1,brand:'test',project:'test',fps:30,durationFrames:90,shots});
test('plan continuo y repetición',()=>{
  const r=reviewPlan(plan([shot('a',0,30),shot('b',30,60),shot('c',60,90)]));
  assert.equal(r.ok,true);assert.ok(r.warnings.some(x=>x.message.includes('Tres planos')));assert.ok(r.warnings.some(x=>x.message.includes('Asset repetido')));
});
test('detecta huecos, duplicados y rutas peligrosas',()=>{
  const r=reviewPlan(plan([shot('a',0,20,'../secret'),shot('a',30,90)]));
  assert.equal(r.ok,false);assert.ok(r.errors.length>=3);
});
test('hashes iguales en nombres distintos',()=>{
  const r=reviewPlan(plan([shot('a',0,45,'a.png'),shot('b',45,90,'b.png')]),{assetHash:()=> 'same'});
  assert.ok(r.warnings.some(x=>x.message.includes('Contenido idéntico')));
});
test('permite repetición motivada',()=>{
  const r=reviewPlan(plan([shot('a',0,45),{...shot('b',45,90),intentionalRepeat:'Retorno al motivo'}]));
  assert.equal(r.warnings.length,0);
});
test('hash seguro, no traversal',()=>{
  const root=mkdtempSync(join(tmpdir(),'film-plan-'));
  try{writeFileSync(join(root,'a.png'),'abc');assert.equal(hashProjectAsset(root,'a.png').length,64);assert.throws(()=>hashProjectAsset(root,'../a.png'));}finally{rmSync(root,{recursive:true,force:true});}
});
