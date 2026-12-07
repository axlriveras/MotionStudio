import {readFileSync,existsSync} from 'node:fs';
import {reviewPlan} from './film-plan.mjs';
const path=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/v6-shot-plan.json',import.meta.url);
const plan=JSON.parse(readFileSync(path,'utf8'));
const report=reviewPlan(plan);
const missing=plan.shots.flatMap(s=>s.assets.filter(a=>!existsSync(new URL('../public/brands/'+plan.brand+'/projects/'+plan.project+'/'+a.path,import.meta.url))).map(a=>({shot:s.id,path:a.path})));
console.log(JSON.stringify({...report,missing,releaseReady:false,note:'Los recursos faltantes y la inspección visual/sonora real bloquean entrega. No se considera un corte final.'},null,2));
if(!report.ok)process.exitCode=1;
