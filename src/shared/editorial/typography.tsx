import {useCurrentFrame, useVideoConfig} from 'remotion';
import {progress} from './motion';
import type {Theme,Word} from './schema';

export function KineticText({text,theme,emphasis,treatment='underline',size=72}:{text:string;theme:Theme;emphasis?:string;treatment?:'underline'|'strike'|'highlight';size?:number}) {
  const frame=useCurrentFrame();
  const words=text.split(/\s+/);
  const needle=emphasis?.toLocaleLowerCase();
  const first=needle?words.findIndex((_,i)=>words.slice(i,i+needle.split(/\s+/).length).join(' ').toLocaleLowerCase()===needle):-1;
  const length=needle?.split(/\s+/).length??0;
  return <div style={{fontFamily:theme.displayFont,fontSize:size,lineHeight:1.08,fontWeight:700,display:'flex',flexWrap:'wrap',gap:'0.14em 0.24em'}}>
    {words.map((word,i)=>{
      const p=progress(frame,Math.min(i*3,24),16);
      const hit=first>=0&&i>=first&&i<first+length;
      return <span key={i} style={{position:'relative',display:'inline-block',opacity:p,transform:'translateY('+((1-p)*18)+'px)',color:hit?theme.accent:theme.foreground,background:hit&&treatment==='highlight'?theme.foreground:'transparent',padding:hit&&treatment==='highlight'?'0 0.1em':undefined}}>
        {word}
        {hit&&treatment!=='highlight'&&<span style={{position:'absolute',left:0,top:treatment==='strike'?'53%':'97%',height:'0.06em',width:(p*100)+'%',background:theme.accent}}/>}
      </span>;
    })}
  </div>;
}
export function captionPage(words:readonly Word[],ms:number,pageSize:number) {
  const active=words.findIndex(w=>ms>=w.startMs&&ms<w.endMs);
  if(active<0) return {words:[],active:-1};
  // Build stable, non-sliding pages, split at pauses and maximum page length.
  let start=0;
  for(let end=1;end<=words.length;end++){
    const boundary=end===words.length||end-start===pageSize||words[end].startMs-words[end-1].endMs>=500;
    if(!boundary)continue;
    if(active>=start&&active<end)return {words:words.slice(start,end),active:active-start};
    start=end;
  }
  return {words:[],active:-1};
}
export function Captions({words,theme,mode='line',pageSize=5}:{words:readonly Word[];theme:Theme;mode?:'none'|'word'|'line';pageSize?:number}) {
  const frame=useCurrentFrame();
  const {fps,width,height}=useVideoConfig();
  if(mode==='none')return null;
  const page=captionPage(words,frame/fps*1000,mode==='word'?1:pageSize);
  if(!page.words.length)return null;
  return <div style={{position:'absolute',left:width*0.08,right:width*0.08,bottom:height*0.09,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{background:theme.background,padding:'0.28em 0.55em',borderRadius:8,color:theme.foreground,fontFamily:theme.font,fontWeight:700,fontSize:width*0.044,lineHeight:1.25,textAlign:'center',textShadow:'0 2px 5px #000'}}>
      {page.words.map((w,i)=><span key={i} style={{color:i===page.active?theme.accent:theme.foreground}}>{i?' ':''}{w.text.trim()}</span>)}
    </div>
  </div>;
}
