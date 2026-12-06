import {readFileSync,statSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {projectSchema,durationInFrames,projectAssets,sceneSchedule} from '../src/shared/editorial/schema.ts';

const root=fileURLToPath(new URL('../',import.meta.url));
try {
  const args=process.argv.slice(2);
  const plan=args[0]==='--plan';
  const [file,...rest]=plan?args.slice(1):args;
  if(!file||rest.length)throw Error('Uso: npm run project:validate -- ruta/manifiesto.json');
  const project=projectSchema.parse(JSON.parse(readFileSync(file,'utf8')));
  const publicRoot=realpathSync(resolve(root,'public'));
  for(const asset of projectAssets(project)){
    const target=realpathSync(resolve(publicRoot,asset));
    const rel=relative(publicRoot,target);
    if(rel.startsWith('..')||isAbsolute(rel)||!statSync(target).isFile())throw Error('Recurso inválido: '+asset);
    const prefix='brands/'+project.brand+'/projects/'+project.project+'/';
    if(!rel.replaceAll('\\','/').startsWith(prefix))throw Error('Recurso fuera de la carpeta de su proyecto: '+asset);
  }
  const frames=durationInFrames(project);
  const summary={brand:project.brand,project:project.project,frames,seconds:frames/project.fps,assets:projectAssets(project).length,scenes:project.scenes.length};
  if(plan){
    const schedule=sceneSchedule(project.scenes);
    const ms=f=>Math.round(f/project.fps*1000);
    console.log(JSON.stringify({...summary,timeline:project.scenes.map((s,i)=>({id:s.id,kind:s.kind,title:s.title,from:schedule[i].from,end:schedule[i].end,startMs:ms(schedule[i].from),endMs:ms(schedule[i].end),transition:s.transition,overlap:s.transitionFrames})),audio:project.audio.map(a=>({role:a.role,src:a.src,from:a.from,end:a.from+a.frames,startMs:ms(a.from),endMs:ms(a.from+a.frames)})),sources:project.sources},null,2));
  }else console.log(JSON.stringify(summary,null,2));
} catch(error){console.error(error.message);process.exitCode=1;}
