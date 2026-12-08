import {spawnSync} from 'node:child_process';
import {mkdirSync,statSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const npm=process.platform==='win32'?'npm.cmd':'npm';
function ff(args){
  const external=process.env.FILM_REVIEW_FFMPEG;
  const r=spawnSync(external||npm,external?args:['run','--silent','media:ffmpeg','--',...args],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,timeout:600000});
  return {ok:r.status===0&&!r.error,log:[r.stdout,r.stderr,r.error?.message].filter(Boolean).join('\n')};
}
try{
  const [input,out,...rest]=process.argv.slice(2);
  if(!input||!out||rest.length)throw Error('Uso: npm run film:review -- video.mp4 directorio-nuevo');
  const src=resolve(input),dest=resolve(out);
  if(!statSync(src).isFile())throw Error('Video inválido.');
  if(existsSync(dest))throw Error('El directorio de revisión ya existe; no sobrescribir.');
  mkdirSync(dest,{recursive:true});
  const checks=[
    ['contact-sheet',['-v','error','-i',src,'-vf','fps=1/3,scale=320:-2,tile=4x4','-frames:v','1','-n',join(dest,'contact-sheet.jpg')],/./],
    ['black',['-i',src,'-vf','blackdetect=d=0.5:pix_th=0.1','-an','-f','null','-'],/black_start:[^\r\n]*/g],
    ['freeze',['-i',src,'-vf','freezedetect=n=-60dB:d=2','-an','-f','null','-'],/freeze_(?:start|end|duration):[^\r\n]*/g],
    ['silence',['-i',src,'-af','silencedetect=noise=-40dB:d=1.5','-vn','-f','null','-'],/silence_(?:start|end):[^\r\n]*/g],
    ['volume',['-i',src,'-af','volumedetect','-vn','-f','null','-'],/(?:mean_volume|max_volume):[^\r\n]*/g],
    ['loudness',['-i',src,'-af','ebur128=peak=true','-vn','-f','null','-'],/(?:I:\s*-?[\d.]+\s*LUFS|Peak:\s*-?[\d.]+\s*dBFS)/g]
  ];
  const results=checks.map(([name,args,pattern])=>{
    const r=ff(args);
    const ok=r.ok&&(name!=='contact-sheet'||existsSync(join(dest,'contact-sheet.jpg')));
    return {name,status:ok?'completed':'not-verified',findings:name==='contact-sheet'?[]:Array.from(r.log.matchAll(new RegExp(pattern.source,'g')),m=>m[0]).slice(-100),...(!ok?{reason:r.log.slice(-1500)}:{})};
  });
  console.log(JSON.stringify({input:src,output:dest,ffmpeg:process.env.FILM_REVIEW_FFMPEG||'remotion bundled',checks:results,notes:['La hoja contiene hasta 16 fotogramas espaciados 3 s, no todo el video. Inspeccionar también inicio, cortes, final y audio completo.','Los detectores marcan candidatos; no prueban defectos semánticos ni calidad subjetiva. No aprobar QA solo por este reporte.']},null,2));
  if(results.some(x=>x.status==='not-verified'))process.exitCode=1;
}catch(e){console.error(e.message);process.exitCode=1;}
