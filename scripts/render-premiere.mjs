import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {exportPremiere} from './export-premiere.mjs';

const [planPath,outPath]=process.argv.slice(2);
if(!planPath||!outPath||process.argv.length!==4) throw Error('Usage: render-premiere.mjs plan.json out/new-folder');
const plan=JSON.parse(readFileSync(planPath,'utf8'));
const out=resolve(outPath);
if(existsSync(out)) throw Error('Output already exists');
if(!/^[A-Za-z0-9-]+$/.test(plan.composition)||!Number.isSafeInteger(plan.duration)||plan.duration<=0||!Array.isArray(plan.scenes)||!plan.scenes.length) throw Error('Invalid render plan');
let cursor=0;
for(const scene of plan.scenes){
 if(scene.start!==cursor||!Number.isSafeInteger(scene.duration)||scene.duration<=0) throw Error('Scenes must cover timeline consecutively');
 cursor+=scene.duration;
}
if(cursor!==plan.duration) throw Error('Scene duration mismatch');
mkdirSync(dirname(out),{recursive:true});
const temp=mkdtempSync(join(dirname(out),'.premiere-'));
function run(args){
 const p=spawnSync(process.execPath,['scripts/active-studio.mjs',...args],{stdio:'inherit'});
 if(p.error) throw p.error;
 if(p.status!==0) throw Error('Render failed: '+p.status);
}
try{
 const clips=[];
 for(const [i,s] of plan.scenes.entries()){
  const file=join(temp,'scene-'+(i+1)+'.mov');
  run(['render',plan.composition,file,'--frames='+s.start+'-'+(s.start+s.duration-1),'--codec=prores','--prores-profile=hq','--muted']);
  clips.push({file,name:s.name||'Scene '+(i+1),start:s.start,in:0,duration:s.duration,sourceDuration:s.duration});
 }
 const audio=(plan.audioTracks||[]).map(t=>({kind:'audio',clips:t.map(c=>({...c,file:resolve(dirname(planPath),c.file)}))}));
 const manifest=join(temp,'edit.json');
 writeFileSync(manifest,JSON.stringify({...plan,tracks:[{kind:'video',clips},...audio]}));
 exportPremiere(manifest,out);
}finally{rmSync(temp,{recursive:true,force:true});}
