import {createContext, useContext, useId, type ReactNode, type FC, type SVGProps} from 'react';
import {staticFile} from 'remotion';
import {nepTheme as P} from './theme';
import {LogoArtwork, LogoPaper} from './BrandLogo';
import {BOARD_WIDTH as W, BOARD_HEIGHT as H, clamp01, type CameraPose} from './motion';

const BoardIds = createContext('nep-board');
const usePaint = (name: string) => 'url(#'+useContext(BoardIds)+'-'+name+')';
export const BoardText: FC<SVGProps<SVGTextElement>> = props =>
  <text fontFamily={P.font} fontSize={24} fill={P.ink} fontWeight={400} {...props}/>;
export const Mono: FC<SVGProps<SVGTextElement>> = props =>
  <BoardText fontFamily={P.mono} fontSize={15} letterSpacing={.5} {...props}/>;
export const Rule: FC<SVGProps<SVGLineElement>> = props =>
  <line stroke={P.ink} strokeWidth={1} {...props}/>;

const Paints: FC<{id:string}> = ({id}) => <defs>
  <pattern id={id+'-grid'} width="54" height="54" patternUnits="userSpaceOnUse">
    <path d="M54 0H0V54" fill="none" stroke="#b7c6c5" strokeWidth=".7" opacity=".10"/>
    <circle cx="0" cy="0" r="1.2" fill="#b7c6c5" opacity=".2"/>
  </pattern>
  <pattern id={id+'-papergrain'} width="23" height="31" patternUnits="userSpaceOnUse">
    <path d="M1 5h10m4 14h6M5 27h3" stroke="#9a907e" strokeWidth=".45" opacity=".14"/>
    <circle cx="17" cy="4" r=".55" fill="#a59882" opacity=".18"/>
  </pattern>
  <pattern id={id+'-boardgrain'} width="37" height="41" patternUnits="userSpaceOnUse">
    <path d="M1 5h3m12 18h3m9 10h6" stroke="#b4b4a9" strokeWidth=".7" opacity=".09"/>
    <path d="M6 14h6m13 25h2" stroke="#050505" strokeWidth=".8" opacity=".22"/>
  </pattern>
  <radialGradient id={id+'-light'}><stop offset="0" stopColor="#383d3c"/><stop offset="1" stopColor="#141719"/></radialGradient>
  <linearGradient id={id+'-footer'} x1="0" x2="0" y1="0" y2="1">
    <stop stopColor="#111516" stopOpacity="0"/><stop offset=".6" stopColor="#111516" stopOpacity=".93"/><stop offset="1" stopColor="#111516"/>
  </linearGradient>
  <linearGradient id={id+'-top'} x1="0" x2="0" y1="1" y2="0">
    <stop stopColor="#111516" stopOpacity="0"/><stop offset="1" stopColor="#111516" stopOpacity=".92"/>
  </linearGradient>
</defs>;

export const ResearchBoard: FC<{camera: CameraPose; children:ReactNode; overlay?:ReactNode}> = ({camera,children,overlay}) => {
  const id='nep-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  return <BoardIds.Provider value={id}>
    <svg width="100%" height="100%" viewBox={'0 0 '+W+' '+H} xmlns="http://www.w3.org/2000/svg" style={{display:'block',background:P.ink}}>
      <Paints id={id}/>
      <BoardWorld camera={camera}>{children}</BoardWorld>
      {overlay}
    </svg>
  </BoardIds.Provider>;
};

const BoardWorld: FC<{camera:CameraPose;children:ReactNode}> = ({camera,children}) => {
  const light=usePaint('light'),grid=usePaint('grid'),grain=usePaint('boardgrain');
  const {x,y,zoom}=camera;
  const left=x-W/2/zoom-10,top=y-H/2/zoom-10,width=W/zoom+20,height=H/zoom+20;
  return <g transform={'translate('+W/2+' '+H/2+') scale('+zoom+') translate('+(-x)+' '+(-y)+')'}>
    <rect x={-2000} y={-2000} width={5000} height={6000} fill={light}/>
    <rect x={left} y={top} width={width} height={height} fill={grid}/>
    <rect x={left} y={top} width={width} height={height} fill={grain}/>
    {children}
  </g>;
};

export type PaperProps = {x:number;y:number;width:number;height:number;angle?:number;opacity?:number;shift?:number;color?:string;children:ReactNode};
export const Paper: FC<PaperProps> = ({x,y,width,height,angle=0,opacity=1,shift=0,color=P.paper,children}) => {
  const grain=usePaint('papergrain');
  return <g opacity={clamp01(opacity)} transform={'translate('+x+' '+(y+shift)+') rotate('+angle+' '+width/2+' '+height/2+')'}>
    <rect x={8} y={12} width={width} height={height} rx={2} fill="#08090a" opacity=".25"/>
    <rect x={3} y={5} width={width} height={height} rx={1} fill="#090a0b" opacity=".23"/>
    <rect width={width} height={height} rx={1} fill={color}/>
    <rect width={width} height={height} fill={grain}/>
    <path d={'M0 '+height+'H'+width+'V'+(height-3)} stroke="#ada99a" fill="none" opacity=".45"/>
    {children}
  </g>;
};
export const Tape: FC<{x:number;y:number;angle?:number}> = ({x,y,angle=0}) =>
  <g transform={'translate('+x+' '+y+') rotate('+angle+')'}>
    <path d="M0 0 L99 -3 L103 33 L-4 35 L0 23 L-3 13 Z" fill="#cbb77f" opacity=".65"/>
    <Rule x1={5} y1={6} x2={95} y2={4} stroke="#fff0bb" opacity=".25"/>
    <Rule x1={5} y1={28} x2={97} y2={26} stroke="#9e8959" opacity=".32"/>
  </g>;
export const Pin: FC<{x:number;y:number}> = ({x,y}) => <g>
  <circle cx={x+2} cy={y+4} r={7} fill={P.ink} opacity=".4"/>
  <circle cx={x} cy={y} r={7} fill="#a22b22"/>
  <circle cx={x-2} cy={y-2} r={2.5} fill="#ec9580" opacity=".85"/>
</g>;
export const Stamp: FC<{x:number;y:number;label:string;width?:number}> = ({x,y,label,width=158}) =>
  <g transform={'translate('+x+' '+y+') rotate(-6)'}>
    <rect width={width} height={32} rx={1} fill="none" stroke={P.red} strokeWidth={2.4}/>
    <Mono x={width/2} y={22} fill={P.red} fontWeight={800} textAnchor="middle">{label}</Mono>
  </g>;
export const Thread: FC<{path:string;progress:number}> = ({path,progress}) => {
  const p=clamp01(progress);
  if(p===0)return null;
  return <g fill="none" strokeDasharray="1 1" strokeDashoffset={1-p}>
    <path d={path} pathLength={1} stroke="#090a0a" strokeWidth={7} opacity=".25" transform="translate(2 3)"/>
    <path d={path} pathLength={1} stroke={P.red} strokeWidth={3} strokeLinecap="round"/>
  </g>;
};
export const Marker: FC<{x:number;y:number;width:number;height?:number;progress:number}> = ({x,y,width,height=17,progress}) =>
  <rect x={x} y={y} width={width*clamp01(progress)} height={height} fill="#dec367" rx={1} opacity=".65"/>;
export const Underline: FC<{path:string;progress:number}> = ({path,progress}) =>
  <path d={path} pathLength={1} fill="none" stroke={P.red} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1-clamp01(progress)}/>;
export const CardHeader: FC<{label:string;width:number}> = ({label,width}) => <>
  <Mono x={24} y={32} fontSize={16} fill={P.red} fontWeight={700}>{label}</Mono>
  <Rule x1={24} y1={49} x2={width-24} y2={49} stroke="#8d9187"/>
</>;
/** Real, attributed local image only. No fabricated asset or external fetch. */
export const PhotoCard: FC<Omit<PaperProps,'children'> & {src:string;caption:string;source:string}> =
  ({src,caption,source,...paper}) => <Paper {...paper}>
    <image href={staticFile(src)} x={18} y={18} width={paper.width-36} height={paper.height-92} preserveAspectRatio="xMidYMid slice"/>
    <BoardText x={18} y={paper.height-45} fontSize={21} fontWeight={700}>{caption}</BoardText>
    <Mono x={18} y={paper.height-20} fontSize={12}>{source}</Mono>
    <Tape x={paper.width/2-48} y={-14} angle={-4}/>
  </Paper>;
export const PinnedNote: FC<Omit<PaperProps,'children'> & {label:string;lines:readonly string[]}> =
  ({label,lines,...paper}) => <Paper {...paper} color={paper.color??'#e6dfcd'}>
    <CardHeader label={label} width={paper.width}/>
    {lines.map((line,i)=><BoardText key={i} x={24} y={88+i*31} fontSize={23} fontWeight={600}>{line}</BoardText>)}
    <Pin x={paper.width/2} y={3}/>
  </Paper>;
export const DocumentCard: FC<Omit<PaperProps,'children'> & {label:string;title:string;subtitle?:string;source:string;excerpt:readonly string[];highlightIndex?:number;highlightProgress?:number;status?:string;editorialLogo?:boolean}> =
  ({label,title,subtitle,source,excerpt,highlightIndex,highlightProgress=1,status,editorialLogo=false,...paper}) => <Paper {...paper}>
    <CardHeader label={label} width={paper.width}/>
    <BoardText x={24} y={102} fontSize={39} fontWeight={800}>{title}</BoardText>
    {subtitle&&<BoardText x={24} y={138} fontSize={21} fill="#5c615a" fontWeight={500}>{subtitle}</BoardText>}
    <rect x={24} y={165} width={paper.width-48} height={145} fill="#e3ded2"/>
    <Mono x={36} y={188} fontSize={12} fill="#686b62">{source}</Mono>
    {excerpt.map((text,i)=><g key={i}>
      {i===highlightIndex&&<Marker x={33} y={199+i*22} width={paper.width-80} progress={highlightProgress}/>}
      <BoardText x={38} y={212+i*22} fontSize={16} fontWeight={i===highlightIndex?600:400}>{text}</BoardText>
    </g>)}
    {editorialLogo&&<LogoArtwork x={24} y={paper.height-75} width={92}/>}
    {status&&<Stamp x={paper.width-195} y={paper.height-59} label={status} width={158}/>}
    <Tape x={paper.width/2-50} y={-17} angle={4}/>
  </Paper>;
export const TimelineCard: FC<Omit<PaperProps,'children'> & {label:string;titleLines:readonly string[];events:readonly {date:string;title:string}[];progress:number}> =
  ({label,titleLines,events,progress,...paper}) => {
    const y=195,end=paper.height-61,span=end-y;
    return <Paper {...paper} color={paper.color??'#e6dfcd'}>
      <CardHeader label={label} width={paper.width}/>
      {titleLines.map((title,i)=><BoardText key={i} x={24} y={104+i*45} fontSize={i?45:39} fontWeight={800}>{title}</BoardText>)}
      <Rule x1={43} y1={y-5} x2={43} y2={end} stroke="#9b9a8c" strokeWidth={2}/>
      <Rule x1={43} y1={y-5} x2={43} y2={y-5+(span+5)*clamp01(progress)} stroke={P.red} strokeWidth={4}/>
      {events.map((event,i)=>{
        const cy=y+i*span/Math.max(1,events.length-1);
        return <g key={i}><circle cx={43} cy={cy} r={8} fill={i/Math.max(1,events.length-1)<=progress?P.red:'#8f9286'}/>
          <Mono x={67} y={cy-7} fontSize={12} fill="#666b62">{event.date}</Mono>
          <BoardText x={67} y={cy+19} fontSize={23} fontWeight={700}>{event.title}</BoardText>
        </g>;
      })}
      <Pin x={paper.width/2} y={4}/>
    </Paper>;
  };
/** Map geometry is supplied by the project and must come from a documented source. */
export const MapCard: FC<Omit<PaperProps,'children'> & {label:string;source:string;viewBox:string;paths:readonly string[];markers?:readonly {x:number;y:number;label:string}[]}> =
  ({label,source,viewBox,paths,markers=[],...paper}) => <Paper {...paper}>
    <CardHeader label={label} width={paper.width}/>
    <svg x={24} y={70} width={paper.width-48} height={paper.height-125} viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
      {paths.map((d,i)=><path key={i} d={d} fill="#d8d1c7" stroke="#777d73" strokeWidth={1} vectorEffect="non-scaling-stroke"/>)}
      {markers.map((m,i)=><g key={i}><circle cx={m.x} cy={m.y} r={4} fill={P.red}/><Mono x={m.x+8} y={m.y+4} fontSize={10}>{m.label}</Mono></g>)}
    </svg>
    <Mono x={24} y={paper.height-20} fontSize={12}>{source}</Mono>
  </Paper>;
export const EditorialOverlay: FC<{label?:string;series?:string;range?:string;completion:number;children:ReactNode;logoOpacity?:number}> =
  ({label='NAYARIT EN PUNTO',series='INVESTIGACIÓN VISUAL',range,completion,children,logoOpacity=1}) => {
    const top=usePaint('top'),footer=usePaint('footer');
    return <g>
      <rect width={W} height={170} fill={top}/>
      <rect y={913} width={W} height={367} fill={footer}/>
      <rect x={42} y={51} width={5} height={24} fill={P.red}/>
      <Mono x={58} y={68} fontSize={14} fill="#e2e2d8" fontWeight={700}>{label}</Mono>
      <Mono x={42} y={102} fontSize={12} fill="#a2a9a5">{series}</Mono>
      {range&&<Mono x={520} y={102} fontSize={13} fill="#a2a9a5" textAnchor="end">{range}</Mono>}
      <LogoPaper x={544} y={25} width={134} padding={10} opacity={logoOpacity}/>
      <Rule x1={42} y1={118} x2={678} y2={118} stroke="#9ca39e" opacity=".35"/>
      <rect x={42} y={1216} width={636} height={3} fill="#555d59"/>
      <rect x={42} y={1216} width={636*clamp01(completion)} height={3} fill={P.red}/>
      {children}
    </g>;
  };
export const EditorialCaption: FC<{number:string;label:string;title:string;detail?:string;opacity?:number}> =
  ({number,label,title,detail,opacity=1}) => <g opacity={opacity} transform={'translate(0 '+12*(1-opacity)+')'}>
    <Mono x={44} y={1016} fontSize={14} fill={P.gold} fontWeight={700}>{number+' / '+label}</Mono>
    <BoardText x={42} y={1083} fontSize={42} fill={P.paper} fontWeight={800}>{title}</BoardText>
    {detail&&<BoardText x={43} y={1131} fontSize={24} fill="#c1c5bd" fontWeight={500}>{detail}</BoardText>}
  </g>;
export const ClosingSignature: FC<{label:string;lines:readonly [string,string];progress:number;showLogo?:boolean}> =
  ({label,lines,progress,showLogo=true}) => <g opacity={clamp01(progress)} transform={'translate(0 '+18*(1-clamp01(progress))+')'}>
    <rect width={W} height={H} fill="#0d1112" opacity=".20"/>
    {showLogo&&<LogoPaper x={42} y={814} width={238} padding={18}/>}
    <rect x={42} y={984} width={56} height={5} fill={P.red}/>
    <Mono x={42} y={1025} fontSize={14} fill={P.gold}>{label}</Mono>
    <BoardText x={40} y={1096} fontSize={58} fill={P.paper} fontWeight={800}>{lines[0]}</BoardText>
    <BoardText x={40} y={1160} fontSize={58} fill={P.paper} fontWeight={800}>{lines[1]}</BoardText>
  </g>;
