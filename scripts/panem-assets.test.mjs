import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {checkAssets,importAssets,manifest} from './panem-assets.mjs';

const sha=b=>createHash('sha256').update(b).digest('hex');
const expected={'public/a.jpg':sha('A'),'public/b.mp3':sha('B')};
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'panem-test-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const from=join(root,'source'),to=join(root,'target'),zip=join(root,'bundle.zip');
  mkdirSync(join(from,'public'),{recursive:true});mkdirSync(to);
  writeFileSync(join(from,'public/a.jpg'),'A');writeFileSync(join(from,'public/b.mp3'),'B');
  const pack=(...names)=>{rmSync(zip,{force:true});const r=spawnSync('zip',['-q',zip,...names],{cwd:from});assert.equal(r.status,0,r.stderr?.toString());};
  return {root,from,to,zip,pack};
}
test('Panem: nueve recursos originales y voz aprobada fijados por hash',()=>{
  assert.equal(Object.keys(manifest).length,9);
  assert.equal(Object.values(manifest).filter(x=>/^[a-f0-9]{64}$/.test(x)).length,9);
  assert.ok(Object.values(manifest).includes('738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748'));
});
test('Panem: importa, verifica y repite sin sobrescribir',t=>{
  const f=fixture(t);f.pack('public/a.jpg','public/b.mp3');
  assert.equal(importAssets(f.zip,f.to,expected),2);
  assert.equal(checkAssets(f.to,expected),2);
  assert.equal(importAssets(f.zip,f.to,expected),2);
  assert.equal(readFileSync(join(f.to,'public/a.jpg'),'utf8'),'A');
});
test('Panem: archivo alterado cancela antes de escribir',t=>{
  const f=fixture(t);writeFileSync(join(f.from,'public/b.mp3'),'wrong');f.pack('public/a.jpg','public/b.mp3');
  assert.throws(()=>importAssets(f.zip,f.to,expected),/Huella incorrecta/);
  assert.equal(existsSync(join(f.to,'public/a.jpg')),false);
});
test('Panem: no sobreescribe archivos existentes distintos',t=>{
  const f=fixture(t);f.pack('public/a.jpg','public/b.mp3');mkdirSync(join(f.to,'public'));writeFileSync(join(f.to,'public/b.mp3'),'original');
  assert.throws(()=>importAssets(f.zip,f.to,expected),/Existe un archivo distinto/);
  assert.equal(readFileSync(join(f.to,'public/b.mp3'),'utf8'),'original');
  assert.equal(existsSync(join(f.to,'public/a.jpg')),false);
});
test('Panem: entradas inesperadas y rutas con enlaces se rechazan',t=>{
  const f=fixture(t);writeFileSync(join(f.from,'other.txt'),'other');f.pack('public/a.jpg','public/b.mp3','other.txt');
  assert.throws(()=>importAssets(f.zip,f.to,expected),/entradas desconocidas/);
  f.pack('public/a.jpg','public/b.mp3');symlinkSync(join(f.from,'public'),join(f.to,'public'),'dir');
  assert.throws(()=>importAssets(f.zip,f.to,expected),/Ruta no segura/);
});
