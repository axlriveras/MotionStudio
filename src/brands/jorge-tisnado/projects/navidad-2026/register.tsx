import React from 'react';
import {AbsoluteFill, Audio, Composition, Freeze, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';

const src = staticFile('brands/jorge-tisnado/projects/navidad-2026/1224.mp4');
const cues = [[30,'En familia'],[210,'Amor'],[390,'Paz'],[600,'¡Feliz Navidad!']] as const;
const unit = (x:number) => Math.max(0,Math.min(x,1));
const Film: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor:'black'}}>
    <Audio src={src} volume={t=>0.804*unit((1050-t)/15)} />
    <AbsoluteFill style={{opacity: Math.min(unit(f/7),unit((1050-f)/15))}}>
      {f<768 && <Freeze frame={Math.min(f,753)}>
        <OffthreadVideo muted src={src} style={{width:'100%',filter:'brightness(1.035) saturate(1.035)'}}/>
      </Freeze>}
      {f>=750 && <AbsoluteFill style={{opacity:unit((f-750)/18)}}>
        <Freeze frame={Math.max(f,768)}><OffthreadVideo muted src={src} style={{width:'100%'}}/></Freeze>
      </AbsoluteFill>}
      <AbsoluteFill style={{background:'linear-gradient(transparent 59%,rgba(19,9,5,.77) 87%)',opacity:Math.min(unit((f-16)/14),unit((735-f)/15))}}/>
      {cues.map(([start,title])=>{
        const t=f-start;
        if(t<0 || t>=120) return null;
        return <div key={start} style={{position:'absolute',top:390,width:'100%',textAlign:'center',font:'italic 48px/60px "Playfair Display",Georgia,serif',color:'#fff7e8',textShadow:'0 2px 3px #160e08',opacity:Math.min(unit(t/12),unit((120-t)/12)),transform:'translateY('+12*(1-unit(t/14))+'px)'}}>
          {title}<div style={{color:'#face89',font:'16px/32px sans-serif'}}>─────　✦　─────</div>
        </div>;
      })}
    </AbsoluteFill>
  </AbsoluteFill>;
};
export default function Register(){
  return <Composition id="JorgeTisnadoNavidad2026" component={Film} width={910} height={512} fps={30} durationInFrames={1050}/>;
}
