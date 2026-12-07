import {readFileSync,writeFileSync,statSync,realpathSync,mkdirSync} from 'node:fs';
import {resolve,relative,isAbsolute,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const origin='http://127.0.0.1:8188';
async function request(path,options={}){
  const response=await fetch(new URL(path,origin),{...options,redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('ComfyUI HTTP '+response.status);
  return response;
}
try{
  const [workflowFile,brand,project,flag,...extra]=process.argv.slice(2);
  if(!workflowFile||!slug.test(brand??'')||!slug.test(project??'')||flag!=='--allow-local-generation'||extra.length)throw Error('Uso: npm run film:comfy -- workflow-api.json marca proyecto --allow-local-generation');
  const workflow=JSON.parse(readFileSync(workflowFile,'utf8'));
  if(!workflow||Array.isArray(workflow)||Object.keys(workflow).length===0||Object.values(workflow).some(n=>!n||typeof n.class_type!=='string'||!n.inputs||typeof n.inputs!=='object'))throw Error('Exportar workflow en formato API de ComfyUI (nodos class_type/inputs).');
  // ComfyUI and its installed nodes are trusted local prerequisites; inspect the workflow first.
  const projectRoot=realpathSync(resolve(root,'public','brands',brand,'projects',project));
  const publicRoot=realpathSync(resolve(root,'public','brands'));
  const rel=relative(publicRoot,projectRoot).replaceAll('\\','/');
  if(rel!==brand+'/projects/'+project||isAbsolute(rel)||!statSync(projectRoot).isDirectory())throw Error('Carpeta real de proyecto inválida.');
  const dest=join(projectRoot,'generated-'+randomUUID());
  mkdirSync(dest);
  const submitted=await (await request('/prompt',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:workflow,client_id:randomUUID()})})).json();
  const id=submitted.prompt_id;
  if(typeof id!=='string'||!/^[a-z0-9-]+$/i.test(id))throw Error('ComfyUI no devolvió prompt_id válido.');
  let result;
  for(let i=0;i<300;i++){
    const h=await (await request('/history/'+encodeURIComponent(id))).json();
    if(h[id]){result=h[id];break;}
    await sleep(2000);
  }
  if(!result||result.status?.status_str==='error')throw Error('Generación no completada; revisar ComfyUI, no reintentar automáticamente.');
  const files=[];
  for(const output of Object.values(result.outputs??{}))for(const key of ['images','gifs','videos'])for(const item of Array.isArray(output[key])?output[key]:[]){
    if(item?.type!=='output'||typeof item.filename!=='string'||!/^[\w .-]+\.(png|jpe?g|webp|gif|mp4|webm|mov)$/i.test(item.filename)||item.filename.startsWith('.'))continue;
    const params=new URLSearchParams({filename:item.filename,subfolder:String(item.subfolder??''),type:'output'});
    const response=await request('/view?'+params);
    const length=Number(response.headers.get('content-length'));
    if(length>128*1024*1024)throw Error('Salida mayor de 128 MiB; importar manualmente.');
    const reader=response.body.getReader();const chunks=[];let size=0;
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>128*1024*1024){await reader.cancel();throw Error('Salida mayor de 128 MiB; importar manualmente.');}chunks.push(Buffer.from(value));}
    const filename=String(files.length+1).padStart(3,'0')+'-'+item.filename;
    writeFileSync(join(dest,filename),Buffer.concat(chunks),{flag:'wx'});files.push(filename);
  }
  if(!files.length)throw Error('Sin archivos multimedia compatibles; importar manualmente.');
  writeFileSync(join(dest,'provenance.json'),JSON.stringify({provider:'ComfyUI local',promptId:id,workflow,files,rights:'pending-review'},null,2),{flag:'wx'});
  console.log(JSON.stringify({directory:dest,promptId:id,files,status:'generated-pending-review'},null,2));
}catch(e){console.error(e.message);process.exitCode=1;}
