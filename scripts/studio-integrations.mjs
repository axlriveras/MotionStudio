import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
const [target,flag,...extra]=process.argv.slice(2);
const npm=process.platform==='win32'?'npm.cmd':'npm';
try{
  if(target!=='three'||(flag!==undefined&&flag!=='--apply')||extra.length)throw Error('Uso: npm run film:integrations -- three [--apply]');
  const packages=['@remotion/three','three','@react-three/fiber','@types/three'];
  const versions=Object.fromEntries(packages.map(name=>[name,pkg.dependencies[name]??pkg.devDependencies[name]]));
  if(versions['@remotion/three']!==pkg.dependencies.remotion||packages.some(name=>!/^\d+\.\d+\.\d+$/.test(versions[name]??'')||lock.packages['node_modules/'+name]?.version!==versions[name]))throw Error('Versiones 3D no fijadas/coherentes con lockfile.');
  console.log(JSON.stringify({versions,locked:true,apply:flag==='--apply',notes:['Ya están incluidas como dependencias fijadas del estudio. npm ci instala el lockfile. --apply ejecuta npm ci y typecheck, no actualiza versiones.']},null,2));
  if(flag==='--apply')for(const args of [['ci'],['run','typecheck']]){
    const r=spawnSync(npm,args,{cwd:root,stdio:'inherit'});if(r.error||r.status!==0)throw Error('npm falló.');
  }
}catch(e){console.error(e.message);process.exitCode=1;}
