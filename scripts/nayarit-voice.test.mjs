import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareAlignedProps} from '../src/brands/nayarit-en-punto/projects/coordinaciones-morena/prepare-final-voice.mjs';
const stamp=text=>text.split(' ').map((text,i)=>({text,startMs:i*320,endMs:i*320+270}));
test('Alinea escenas de locución definitiva y expande años normalizados',()=>{
 const scenes=[{voice:'¿En 2023 fue así?'},{voice:'Rumbo a 2027.'}];
 const words=stamp('En dos mil veintitrés fue así Rumbo a dos mil veintisiete.');
 const p=prepareAlignedProps(scenes,words,4);
 assert.equal(p.finalVoice,true);
 assert.equal(p.alignedWords[0].at(-1).text,'así');
 assert.equal(p.alignedWords[1][0].text,'Rumbo');
 assert.equal(p.timings.reduce((a,b)=>a+b,0),129);
 assert.equal(p.timings[0],57);
});
test('No acepta tomas de otro guion ni timestamps inválidos',()=>{
 const scenes=[{voice:'Este texto es otro.'}];
 assert.throws(()=>prepareAlignedProps(scenes,stamp('Una toma diferente.'),3),/no coincide/);
 assert.throws(()=>prepareAlignedProps(scenes,[{text:'Este',startMs:100,endMs:10}],3),/inválida/);
});
