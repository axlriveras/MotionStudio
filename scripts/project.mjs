import {readFileSync,statSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {projectSchema,durationInFrames,projectAssets} from '../src/shared/editorial/schema.ts';

const root=fileURLToPath(new URL('../',import.meta.url));
try {
  const [file,...rest]=process.argv.slice(2);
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
  console.log(JSON.stringify({brand:project.brand,project:project.project,frames,seconds:frames/project.fps,assets:projectAssets(project).length,scenes:project.scenes.length},null,2));
} catch(error){console.error(error.message);process.exitCode=1;}
