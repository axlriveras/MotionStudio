import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkMedia} from './media-checks.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const cache=join(root,'.cache');mkdirSync(cache,{recursive:true});
const dir=mkdtempSync(join(cache,'editorial-smoke-'));
const project='smoke-'+dir.split('-').at(-1).toLowerCase();
const assets=join(root,'public','brands','ci-technical','projects',project);
const cli=join(root,'node_modules','@remotion','cli','remotion-cli.js');
function run(args,capture=false){
  const r=spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit',maxBuffer:16*1024*1024});
  if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr||'Render falló: '+r.status);return r.stdout;
}
function wav(seconds,hz){
  const sampleRate=22050,n=Math.round(seconds*sampleRate),b=Buffer.alloc(44+n*2);
  b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sampleRate,24);b.writeUInt32LE(sampleRate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++)b.writeInt16LE(Math.round(Math.sin(i/sampleRate*Math.PI*2*hz)*3000),44+i*2);return b;
}
try{
  mkdirSync(assets,{recursive:true});
  writeFileSync(join(assets,'tone.wav'),wav(8,220));writeFileSync(join(assets,'music.wav'),wav(8,110));
  writeFileSync(join(assets,'image.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#123456"/><circle cx="50" cy="50" r="30" fill="#eab543"/></svg>');
  writeFileSync(join(assets,'overlay.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="65" cy="45" r="17" fill="#dc9f40"/></svg>');
  const clipEntry=join(dir,'clip.tsx');
  writeFileSync(clipEntry,"import React from 'react'; import {AbsoluteFill,Composition,registerRoot} from 'remotion'; const Clip=()=> <AbsoluteFill style={{backgroundColor:'#86c5d8'}}/>; registerRoot(()=> <Composition id='Clip' component={Clip} width={360} height={640} fps={30} durationInFrames={24}/>);");
  run(['render',clipEntry,'Clip',join(assets,'clip.mp4'),'--codec=h264','--is-production=false','--concurrency=1']);
  writeFileSync(join(assets,'motion.json'),JSON.stringify({v:'5.7.4',fr:30,ip:0,op:60,w:200,h:200,nm:'Technical',ddd:0,assets:[],layers:[{ddd:0,ind:1,ty:1,nm:'Solid',sr:1,ks:{o:{a:0,k:100},r:{a:0,k:0},p:{a:0,k:[100,100,0]},a:{a:0,k:[50,50,0]},s:{a:0,k:[100,100,100]}},ao:0,sw:100,sh:100,sc:'#ff6655',ip:0,op:60,st:0,bm:0}]}));
  const specs=[
    {kind:'title',emphasis:'Technical',treatment:'underline'},
    {kind:'stat',value:42,label:'Units',unit:'%'},
    {kind:'bars',data:[{label:'A',value:3},{label:'B',value:7}],unit:''},
    {kind:'line',data:[{label:'A',value:3},{label:'B',value:7},{label:'C',value:4}],unit:''},
    {kind:'gauge',value:42,min:0,max:100,label:'Reading',unit:'°'},
    {kind:'diagram',nodes:[{id:'a',x:200,y:250,label:'Server',icon:'server'},{id:'b',x:800,y:250,label:'Chip',icon:'chip'}],edges:[{from:'a',to:'b'}]},
    {kind:'timeline',events:[{date:'01',label:'First'},{date:'02',label:'Second'}]},
    {kind:'map',paths:['M100 100L900 120L750 530L210 500Z'],markers:[{x:400,y:300,label:'Point'}]},
    {kind:'image',src:'image.svg'},
    {kind:'image',src:'image.svg',fit:'cover',layout:'full-bleed',camera:{move:'push',intensity:.7,layers:[{src:'overlay.svg',depth:1}]},grade:{contrast:1.1,saturation:.8}},
    {kind:'video',src:'clip.mp4'},
    {kind:'video',src:'clip.mp4',fit:'cover',layout:'full-bleed',showTitle:true,grade:{vignette:.2}},
    {kind:'lottie',src:'motion.json'},
  ];
  const projectData={version:1,brand:'ci-technical',project,width:360,height:640,fps:30,
    theme:{background:'#101419',foreground:'#F1EEE5',accent:'#FF6256',secondary:'#74C6D8',muted:'#AAB5BC',font:'Arial',displayFont:'Georgia',grain:0.2,grid:true,vignette:.2},
    scenes:specs.map((s,i)=>({...s,id:'scene-'+i,title:'Technical '+i,frames:14,transitionFrames:i?2:0,transition:['fade','wipe','slide'][i%3],eyebrow:'CI'})),
    audio:[{src:'tone.wav',role:'voice',from:0,frames:120,volume:.3},{src:'music.wav',role:'music',from:0,frames:120,volume:.2,fadeIn:3,fadeOut:3},{src:'tone.wav',role:'sfx',from:20,frames:10,volume:.2}],
    captions:[{text:'Technical',startMs:0,endMs:300},{text:'render',startMs:300,endMs:650}],captionStyle:'line'};
  const entry=join(dir,'entry.tsx'),out=join(dir,'video.mp4');
  writeFileSync(entry,"import React from 'react'; import {Composition,registerRoot} from 'remotion'; import {EditorialVideo,editorialMetadata} from '../../src/shared/editorial/EditorialVideo'; import {projectSchema,durationInFrames} from '../../src/shared/editorial/schema'; const project=projectSchema.parse("+JSON.stringify(projectData)+"); registerRoot(()=> <Composition id='EditorialSmoke' component={EditorialVideo} defaultProps={{project}} calculateMetadata={editorialMetadata} width={project.width} height={project.height} fps={project.fps} durationInFrames={durationInFrames(project)}/>);");
  run(['render',entry,'EditorialSmoke',out,'--codec=h264','--audio-codec=aac','--pixel-format=yuv420p','--is-production=false','--concurrency=2']);
  const m=JSON.parse(run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',out],true));
  const errors=checkMedia(m,{width:360,height:640,fps:30},{requireAudio:true});
  if(errors.length)throw Error(errors.join('\n'));
  if(Math.abs(Number(m.format.duration)-(specs.length*14-(specs.length-1)*2)/30)>.12)throw Error('Duración editorial incorrecta: '+m.format.duration);
  console.log('Prueba editorial aprobada: 11 tipos de escenas y 2 variantes cinematográficas, transiciones, audio AAC, subtítulos y duración.');
}finally{rmSync(dir,{recursive:true,force:true});rmSync(assets,{recursive:true,force:true});}
