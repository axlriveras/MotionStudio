import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=(file)=>readFileSync(new URL(file,dir),'utf8');
const evidence=JSON.parse(read('opening-alignment-evidence.json'));
const cues=JSON.parse(read('opening-captions.json'));
const norm=s=>s.normalize('NFC').replace(/\[[^\]]*\]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase();
test('Panem: conserva las 79 marcas detectadas y la discrepancia explícita',()=>{
  assert.equal(evidence.words.length,79);
  assert.equal(evidence.audioSha256,'738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748');
  assert.equal(norm(evidence.words.map(w=>w.text).join(' ').replace('necesita los distritos','necesita a los distritos')),norm(read('opening-voice-v4.txt')));
  assert.ok(evidence.words.every((w,i)=>w.startMs>=0&&w.endMs>w.startMs&&w.endMs<=31243&&(i===0||w.startMs>=evidence.words[i-1].endMs)));
});
test('Panem: frases completas con límites observados, sin tiempos de palabra inventados',()=>{
  assert.equal(cues.length,16);
  assert.equal(norm(cues.map(c=>c.text).join(' ')),norm(read('opening-voice-v4.txt')));
  assert.equal(cues[0].startMs,0);
  assert.equal(cues.at(-1).endMs,31060);
  for(let i=0;i<cues.length;i++){
    const c=cues[i];
    assert.ok(evidence.words.some(w=>w.startMs===c.startMs));
    assert.ok(evidence.words.some(w=>w.endMs===c.endMs));
    assert.ok(c.endMs>c.startMs&&c.endMs<=31243);
    assert.equal(c.timestampMs,null);
    assert.ok(i===0||c.startMs>=cues[i-1].endMs);
  }
});
