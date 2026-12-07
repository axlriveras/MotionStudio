import type {ReactNode} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {assetPath, durationInFrames, projectSchema, sceneSchedule, type EditorialProject, type Scene, type Theme} from './schema';
import {Texture,Reveal,progress} from './motion';
import {KineticText,Captions} from './typography';
import {Counter,BarChart,LineChart,Gauge,Diagram,Timeline,EditorialMap} from './graphics';
import {AudioMix} from './audio';
import {LottieAsset} from './LottieAsset';
import {CinematicGrade,CinematicShot} from '../cinematic/motion';

export type EditorialVideoProps={project:EditorialProject};

function MediaContent({scene,project}:{scene:Extract<Scene,{kind:'image'|'video'}>;project:EditorialProject}){
  const source=(src:string)=>staticFile(assetPath(project,src));
  const media=scene.kind==='image'
    ? scene.camera
      ? <CinematicShot move={scene.camera.move} intensity={scene.camera.intensity} frames={scene.frames} layers={[
          {src:source(scene.src),depth:scene.camera.layers.length?0:1,fit:scene.fit},
          ...scene.camera.layers.map(l=>({...l,src:source(l.src)})),
        ]}/>
      : <Img src={source(scene.src)} style={{width:'100%',height:'100%',objectFit:scene.fit}}/>
    : <Video muted src={source(scene.src)} trimBefore={scene.trimBefore} style={{width:'100%',height:'100%',objectFit:scene.fit}}/>;
  if(!scene.grade&&!(scene.kind==='image'&&scene.camera))return media;
  return <div style={{position:'relative',width:'100%',height:'100%',minHeight:0,flex:1,overflow:'hidden'}}>
    {scene.grade?<CinematicGrade {...scene.grade}>{media}</CinematicGrade>:media}
  </div>;
}

function Content({scene,project,theme}:{scene:Scene;project:EditorialProject;theme:Theme}):ReactNode {
  const {width}=useVideoConfig();
  switch(scene.kind){
    case 'title':return <KineticText text={scene.title} theme={theme} emphasis={scene.emphasis} treatment={scene.treatment} size={width*0.092}/>;
    case 'stat':return <><Counter value={scene.value} decimals={scene.decimals} unit={scene.unit} theme={theme}/><div style={{fontSize:width*0.043,marginTop:28}}>{scene.label}</div></>;
    case 'bars':return <BarChart data={scene.data} unit={scene.unit} theme={theme}/>;
    case 'line':return <LineChart data={scene.data} unit={scene.unit} theme={theme}/>;
    case 'gauge':return <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'center'}}><div style={{flex:1,minHeight:0}}><Gauge value={scene.value} min={scene.min} max={scene.max} unit={scene.unit} theme={theme}/></div><div style={{fontSize:width*0.034,textAlign:'center'}}>{scene.label}</div></div>;
    case 'diagram':return <Diagram nodes={scene.nodes} edges={scene.edges} theme={theme}/>;
    case 'timeline':return <Timeline events={scene.events} theme={theme}/>;
    case 'map':return <EditorialMap paths={scene.paths} markers={scene.markers} theme={theme}/>;
    case 'image':
    case 'video':return <MediaContent scene={scene} project={project}/>;
    case 'lottie':return <LottieAsset src={staticFile(assetPath(project,scene.src))}/>;
  }
}
function EditorialScene({scene,project}:{scene:Scene;project:EditorialProject}) {
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const theme={...project.theme,...scene.theme};
  const margin=width*0.075;
  const alpha=scene.transitionFrames?progress(frame,0,scene.transitionFrames):1;
  const sceneStyle={background:theme.background,color:theme.foreground,fontFamily:theme.font,opacity:scene.transition==='fade'?alpha:1,clipPath:scene.transition==='wipe'&&scene.transitionFrames?'inset(0 '+((1-alpha)*100)+'% 0 0)':undefined,transform:scene.transition==='slide'&&scene.transitionFrames?'translateX('+((1-alpha)*100)+'%)':undefined,overflow:'hidden'} as const;
  const mediaScene=scene.kind==='image'||scene.kind==='video';
  if(mediaScene&&scene.layout==='full-bleed')return <AbsoluteFill style={sceneStyle}>
    <MediaContent scene={scene} project={project}/>
    {scene.showTitle&&<AbsoluteFill style={{padding:margin,paddingTop:height*.095,background:'linear-gradient(180deg,rgba(0,0,0,.65),transparent 45%)',color:'#fff',pointerEvents:'none'}}><Reveal>
      {scene.eyebrow&&<div style={{fontSize:width*.027,letterSpacing:'.12em',fontWeight:700}}>{scene.eyebrow}</div>}
      <div style={{fontFamily:theme.displayFont,fontSize:width*.062,lineHeight:1.07,fontWeight:700,marginTop:height*.012}}>{scene.title}</div>
    </Reveal></AbsoluteFill>}
  </AbsoluteFill>;
  return <AbsoluteFill style={sceneStyle}>
    <Texture theme={theme}/>
    <AbsoluteFill style={{padding:margin,paddingBottom:height*0.19,paddingTop:height*0.11,display:'flex',flexDirection:'column',gap:height*0.024}}>
      {scene.eyebrow&&<Reveal><div style={{fontSize:width*0.027,letterSpacing:'0.12em',color:theme.accent,textTransform:'uppercase',fontWeight:700}}>{scene.eyebrow}</div></Reveal>}
      {scene.kind!=='title'&&(!mediaScene||scene.showTitle!==false)&&<Reveal><div style={{fontFamily:theme.displayFont,fontSize:width*0.062,lineHeight:1.07,fontWeight:700}}>{scene.title}</div></Reveal>}
      <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column',justifyContent:'center',alignItems:scene.kind==='stat'?'flex-start':'stretch'}}>
        <Content scene={scene} project={project} theme={theme}/>
      </div>
      {scene.description&&<Reveal delay={8}><div style={{fontSize:width*0.034,lineHeight:1.3,color:theme.muted}}>{scene.description}</div></Reveal>}
    </AbsoluteFill>
  </AbsoluteFill>;
}
export function editorialMetadata({props}:{props:EditorialVideoProps}) {
  const project=projectSchema.parse(props.project);
  return {durationInFrames:durationInFrames(project),width:project.width,height:project.height,fps:project.fps,props:{project}};
}
export function EditorialVideo({project}:EditorialVideoProps) {
  const timeline=sceneSchedule(project.scenes);
  const frame=useCurrentFrame();
  const index=timeline.reduce((last,s,i)=>frame>=s.from?i:last,0);
  const theme={...project.theme,...project.scenes[Math.max(index,0)]?.theme};
  return <AbsoluteFill style={{background:project.theme.background}}>
    {project.scenes.map((scene,i)=><Sequence key={scene.id} from={timeline[i].from} durationInFrames={scene.frames} name={scene.id}>
      <EditorialScene scene={scene} project={project}/>
    </Sequence>)}
    {project.brandMark&&<Img src={staticFile(assetPath(project,project.brandMark))} style={{position:'absolute',top:'4%',right:'7.5%',maxWidth:'18%',height:'4%',objectFit:'contain',objectPosition:'right center'}}/>}
    <AudioMix project={project}/>
    <Captions words={project.captions} theme={theme} mode={project.captionStyle} pageSize={project.captionWords}/>
  </AbsoluteFill>;
}
