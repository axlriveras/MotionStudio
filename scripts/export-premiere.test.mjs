import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildXml,exportPremiere} from './export-premiere.mjs';
const fixture=()=>({name:'A & B',width:1080,height:1920,fps:30,duration:60,tracks:[{kind:'video',clips:[{file:'a.mov',start:0,in:0,duration:30,sourceDuration:30},{file:'b.mov',start:30,in:0,duration:30,sourceDuration:30}]},{kind:'audio',clips:[{file:'voice.wav',start:0,in:0,duration:60,sourceDuration:60}]}]});
const urls=new Map(['a.mov','b.mov','voice.wav'].map(f=>[f,'file:///tmp/'+f]));
test('sequence preserves frame cuts, tracks and escaped names',()=>{
 const xml=buildXml(fixture(),urls);
 assert.match(xml,/<name>A &amp; B<\/name>/);
 assert.match(xml,/<start>30<\/start><end>60<\/end>/);
 assert.match(xml,/<width>1080<\/width><height>1920<\/height>/);
 assert.equal((xml.match(/<clipitem /g)||[]).length,3);
});
test('reject overlapping and out-of-range clips',()=>{
 const m=fixture();m.tracks[0].clips[1].start=29;
 assert.throws(()=>buildXml(m,urls),/Invalid clip/);
 m.tracks[0].clips[1].start=31;
 assert.throws(()=>buildXml(m,urls),/Invalid clip/);
});
test('copies media without overwriting existing export',()=>{
 const dir=mkdtempSync(join(tmpdir(),'premiere-'));
 try{
 const m=fixture();for(const f of urls.keys())writeFileSync(join(dir,f),f);
 const manifest=join(dir,'edit.json'),out=join(dir,'out');
 writeFileSync(manifest,JSON.stringify(m));exportPremiere(manifest,out);
 assert.equal(readFileSync(join(out,'media','1-a.mov'),'utf8'),'a.mov');
 assert.match(readFileSync(join(out,'premiere.xml'),'utf8'),/premiere|xmeml/);
 assert.throws(()=>exportPremiere(manifest,out));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
