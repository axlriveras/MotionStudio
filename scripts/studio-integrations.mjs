import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const [target,flag,...extra]=process.argv.slice(2);
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=args=>{
  const r=spawnSync(npm,args,{cwd:root,stdio:'inherit'});
  if(r.error||r.status!==0)throw Error('npm falló; revisar diff de package.json y lock antes de continuar.');
};
try{
  if(target!=='three'||(flag!==undefined&&flag!=='--apply')||extra.length)throw Error('Uso: npm run film:integrations -- three [--apply]');
  if(!/^\d+\.\d+\.\d+$/.test(pkg.dependencies.remotion))throw Error('Remotion debe estar fijado a una versión exacta.');
  const commands=[['install','--save-exact','--ignore-scripts','@remotion/three@'+pkg.dependencies.remotion,'three','@react-three/fiber@9'],['install','--save-dev','--save-exact','--ignore-scripts','@types/three']];
  console.log(JSON.stringify({commands:commands.map(c=>['npm',...c]),apply:flag==='--apply',notes:['Las versiones compatibles se resuelven al instalar y se guardan exactas. Revisar ambos archivos y licencias; no usar --force ni --legacy-peer-deps.']},null,2));
  if(flag==='--apply'){for(const cmd of commands)run(cmd);run(['run','typecheck']);}
}catch(e){console.error(e.message);process.exitCode=1;}
