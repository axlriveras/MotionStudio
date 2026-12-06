import {useCurrentFrame} from 'remotion';
import type {ReactNode} from 'react';
import type {Scene,Theme} from './schema';
import {AnimatedPath,progress} from './motion';

const fmt=(value:number,decimals=0)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:decimals,minimumFractionDigits:decimals}).format(value);
export function DiagramIcon({kind,theme}:{kind:string;theme:Theme}) {
  const common={fill:'none',stroke:theme.foreground,strokeWidth:4,strokeLinecap:'round' as const,strokeLinejoin:'round' as const};
  let drawing:ReactNode;
  switch(kind){
    case 'server':drawing=<>{[0,1,2].map(i=><g key={i}><rect x="9" y={10+i*28} width="82" height="21" rx="4"/><circle cx="20" cy={20+i*28} r="2" fill={theme.accent}/><path d={'M32 '+(20+i*28)+'H78'}/></g>)}</>;break;
    case 'chip':drawing=<><rect x="24" y="24" width="52" height="52" rx="5"/><rect x="36" y="36" width="28" height="28"/>{[32,44,56,68].map(i=><path key={i} d={'M'+i+' 12V24 M'+i+' 76V88 M12 '+i+'H24 M76 '+i+'H88'}/>)}</>;break;
    case 'fan':drawing=<><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="6"/>{[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+' 50 50)'} d="M50 43Q32 13 56 12Q78 21 57 49Z"/>)}</>;break;
    case 'database':drawing=<><ellipse cx="50" cy="20" rx="35" ry="12"/><path d="M15 20V80Q50 105 85 80V20 M15 47Q50 72 85 47 M15 63Q50 88 85 63"/></>;break;
    case 'globe':drawing=<><circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="18" ry="40"/><path d="M12 50H88 M20 30H80 M20 70H80"/></>;break;
    case 'bolt':drawing=<path d="M57 8L16 55H44L37 92L84 40H55Z"/>;break;
    case 'clock':drawing=<><circle cx="50" cy="50" r="41"/><path d="M50 23V50L70 61"/></>;break;
    default:drawing=<><rect x="15" y="15" width="70" height="70" rx="8"/><path d="M15 50H85 M50 15V85"/></>;
  }
  return <svg viewBox="0 0 100 100" width="100%" height="100%" {...common}>{drawing}</svg>;
}
export function Counter({value,unit='',decimals=0,theme}:{value:number;unit?:string;decimals?:number;theme:Theme}) {
  const f=useCurrentFrame();
  return <div style={{color:theme.accent,fontFamily:theme.font,fontVariantNumeric:'tabular-nums',fontSize:'clamp(32px, 12vw, 190px)',fontWeight:800,lineHeight:1}}>
    {fmt(value*progress(f,3,36),decimals)}<span style={{fontSize:'0.42em'}}>{unit}</span>
  </div>;
}
export function BarChart({data,unit,theme}:{data:Extract<Scene,{kind:'bars'}>['data'];unit:string;theme:Theme}) {
  const f=useCurrentFrame();
  const max=Math.max(1,...data.map(d=>d.value));
  const row=530/data.length;
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    {data.map((d,i)=>{
      const p=progress(f,i*4,28),y=45+i*row,w=650*d.value/max*p;
      return <g key={i}><text x="8" y={y+row*0.24} fill={theme.foreground} fontSize={Math.min(30,row*0.34)}>{d.label}</text>
        <rect x="8" y={y+row*0.37} width="650" height={row*0.37} rx="5" fill={theme.muted} opacity=".16"/>
        <rect x="8" y={y+row*0.37} width={w} height={row*0.37} rx="5" fill={i===0?theme.accent:theme.secondary}/>
        <text x="690" y={y+row*0.67} fill={theme.foreground} fontSize={Math.min(36,row*0.45)}>{fmt(d.value,Number.isInteger(d.value)?0:1)}{unit}</text>
      </g>;
    })}
  </svg>;
}
export function LineChart({data,unit,theme}:{data:Extract<Scene,{kind:'line'}>['data'];unit:string;theme:Theme}) {
  const f=useCurrentFrame();
  const min=Math.min(0,...data.map(d=>d.value)),max=Math.max(min+1,...data.map(d=>d.value));
  const points=data.map((d,i)=>({x:105+i/(data.length-1)*825,y:545-(d.value-min)/(max-min)*440}));
  const d=points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    {[0,1,2,3,4].map(i=><g key={i}><path d={'M105 '+(105+i*110)+'H930'} stroke={theme.muted} opacity=".35"/><text x="8" y={115+i*110} fontSize="22" fill={theme.muted}>{fmt(max-(max-min)*i/4,1)}{unit}</text></g>)}
    <AnimatedPath d={d} theme={theme} duration={42} strokeWidth={7}/>
    {points.map((p,i)=><g key={i} opacity={progress(f,Math.round(i/(points.length-1)*42),7)}><circle cx={p.x} cy={p.y} r="9" fill={theme.accent}/>{(data.length<=7||i===0||i===data.length-1)&&<text x={p.x} y="593" textAnchor="middle" fontSize="22" fill={theme.foreground}>{data[i].label}</text>}</g>)}
  </svg>;
}
export function Gauge({value,min,max,unit,theme}:{value:number;min:number;max:number;unit:string;theme:Theme}) {
  const f=useCurrentFrame(),p=progress(f,0,35),ratio=(value-min)/(max-min)*p;
  const angle=Math.PI*(1-ratio),x=500+245*Math.cos(angle),y=400-245*Math.sin(angle);
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    <path d="M255 400A245 245 0 0 1 745 400" fill="none" stroke={theme.muted} strokeWidth="36" opacity=".25"/>
    <path d="M255 400A245 245 0 0 1 745 400" pathLength={1} fill="none" stroke={theme.accent} strokeWidth="36" strokeDasharray={ratio+' 1'}/>
    <path d={'M500 400L'+x+' '+y} stroke={theme.foreground} strokeWidth="12" strokeLinecap="round"/><circle cx="500" cy="400" r="20" fill={theme.secondary}/>
    <text x="500" y="515" textAnchor="middle" fontSize="88" fontWeight="700" fill={theme.foreground}>{fmt(min+(value-min)*p,1)}{unit}</text>
    <text x="255" y="455" fontSize="27" textAnchor="middle" fill={theme.muted}>{min}</text><text x="745" y="455" fontSize="27" textAnchor="middle" fill={theme.muted}>{max}</text>
  </svg>;
}
export function Diagram({nodes,edges,theme}:{nodes:Extract<Scene,{kind:'diagram'}>['nodes'];edges:Extract<Scene,{kind:'diagram'}>['edges'];theme:Theme}) {
  const f=useCurrentFrame(),byId=new Map(nodes.map(n=>[n.id,n]));
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    {edges.map((e,i)=>{const a=byId.get(e.from),b=byId.get(e.to);return a&&b?<AnimatedPath key={i} d={'M'+a.x+' '+a.y+'L'+b.x+' '+b.y} theme={theme} delay={i*4} duration={24}/>:null;})}
    {nodes.map((n,i)=><g key={n.id} opacity={progress(f,i*4,15)}>
      <rect x={n.x-48} y={n.y-48} width="96" height="96" rx="12" fill={theme.background} stroke={theme.secondary} strokeWidth="3"/>
      <svg x={n.x-35} y={n.y-35} width="70" height="70"><DiagramIcon kind={n.icon} theme={theme}/></svg>
      <text x={n.x} y={n.y+82} fontSize="27" fontWeight="600" textAnchor="middle" fill={theme.foreground}>{n.label}</text>
    </g>)}
  </svg>;
}
export function Timeline({events,theme}:{events:Extract<Scene,{kind:'timeline'}>['events'];theme:Theme}) {
  const f=useCurrentFrame(),gap=540/events.length;
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    <AnimatedPath d="M70 35V590" theme={theme} duration={36}/>
    {events.map((e,i)=><g key={i} opacity={progress(f,i*7,16)}><circle cx="70" cy={65+i*gap} r="12" fill={theme.accent}/><text x="105" y={55+i*gap} fontSize="27" fill={theme.accent}>{e.date}</text><foreignObject x="105" y={65+i*gap} width="865" height={Math.max(26,gap-23)}><div style={{fontSize:Math.min(37,gap*0.39),color:theme.foreground,lineHeight:1.15,overflow:'hidden'}}>{e.label}</div></foreignObject></g>)}
  </svg>;
}
export function EditorialMap({paths,markers,theme}:{paths:string[];markers:Extract<Scene,{kind:'map'}>['markers'];theme:Theme}) {
  const f=useCurrentFrame();
  return <svg viewBox="0 0 1000 650" width="100%" height="100%" fontFamily={theme.font}>
    {paths.map((d,i)=><AnimatedPath key={i} d={d} theme={theme} fill={theme.muted} strokeWidth={2.5} delay={Math.min(i,15)} duration={30}/>)}
    {markers.map((m,i)=><g key={i} opacity={progress(f,25+i*4,12)}><circle cx={m.x} cy={m.y} r="12" fill={theme.accent}/><circle cx={m.x} cy={m.y} r="20" fill="none" stroke={theme.accent} strokeWidth="3"/><text x={m.x+24} y={m.y+8} fill={theme.foreground} fontSize="26">{m.label}</text></g>)}
  </svg>;
}
