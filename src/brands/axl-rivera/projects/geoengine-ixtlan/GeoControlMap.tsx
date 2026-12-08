import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {projectLonLat,ease,dist,type Point} from '../../../../shared/geo/model';
import raw from './geo-anchors.json';
type Anchor={id:string;name:string;coordinate:Point;kind:string};
const origin=raw.origin as Point, anchors=raw.sources as Anchor[];
const positions=anchors.map(a=>({...a,point:projectLonLat(a.coordinate,origin)}));
const kiosk=positions[0].point;
const scale=4.05, x0=213,y0=490;
const map=(p:Point):Point=>[x0+p[0]*scale,y0+p[1]*scale];
const labelOffsets:Record<string,Point>={'kiosk-catalog':[36,-38],townhall:[-35,60],church:[-40,-47],photo:[38,-60]};
const format=(a:Anchor)=>a.coordinate[1].toFixed(5)+'° N  /  '+Math.abs(a.coordinate[0]).toFixed(5)+'° O';
export function GeoControlMap(){
  const frame=useCurrentFrame();
  const appear=(start:number)=>ease((frame-start)/18);
  return <AbsoluteFill style={{background:'#eaece5',fontFamily:'Arial, sans-serif',color:'#17312f'}}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <defs><pattern id="grid" width={50*scale} height={50*scale} patternUnits="userSpaceOnUse" x={x0} y={y0}><path d={'M'+50*scale+' 0H0V'+50*scale} fill="none" stroke="#a8b5aa" strokeWidth="1" opacity=".62"/></pattern></defs>
      <text x="70" y="104" fontSize="24" fontWeight="700" letterSpacing="3" fill="#64776f">MOTIONSTUDIO / GEOENGINE</text>
      <text x="70" y="184" fontSize="78" fontWeight="800" letterSpacing="-3">Ixtlán del Río</text>
      <text x="74" y="238" fontSize="30" fill="#52645a">Control geográfico · centro histórico</text>
      <rect x="48" y="310" width="984" height="780" rx="24" fill="#f5f5ee" stroke="#b7c3b5" strokeWidth="2"/>
      <rect x="49" y="311" width="982" height="778" rx="23" fill="url(#grid)"/>
      <path d="M960 390V345l-14 25 14-8 14 8Z" fill="#29493e" stroke="#29493e" strokeWidth="2"/><text x="960" y="337" textAnchor="middle" fontSize="20" fontWeight="700">N</text>
      {positions.slice(1,3).map((a,i)=>{const [x,y]=map(a.point);const [kx,ky]=map(kiosk);return <g key={a.id} opacity={appear(33+i*22)}><path d={'M'+kx+' '+ky+'L'+x+' '+y} stroke="#9a9f94" strokeWidth="2" strokeDasharray="8 10" fill="none"/></g>;})}
      {positions.map((a,i)=>{
        const [x,y]=map(a.point),[dx,dy]=labelOffsets[a.id],p=appear(i===3?99:20+i*22),photo=a.kind==='photo-position',color=photo?'#7b847c':a.id==='kiosk-catalog'?'#d2673d':'#286c77',anchor=dx<0?'end':'start';
        return <g key={a.id} opacity={p}>
          <circle cx={x} cy={y} r={photo?10:16} fill={color} stroke="#f9faf2" strokeWidth="5"/>
          <path d={'M'+x+' '+y+'L'+(x+dx*.55)+' '+(y+dy)+'H'+(x+dx)} fill="none" stroke={color} strokeWidth="2"/>
          <text x={x+dx} y={y+dy-9} textAnchor={anchor} fontSize="27" fill={color} fontWeight="700" stroke="#f5f5ee" strokeWidth="5" paintOrder="stroke">{a.name}</text>
        </g>;
      })}
      <path d={'M84 1028v-9h'+(50*scale)+'v9'} fill="none" stroke="#27473c" strokeWidth="4"/><text x="84" y="1058" fontSize="22">0</text><text x={84+50*scale} y="1058" fontSize="22" textAnchor="end">50 m aprox.</text>
      <text x="74" y="1147" fontSize="22" fontWeight="700" letterSpacing="2" fill="#66776b">PUNTOS DE REFERENCIA</text>
      {positions.map((a,i)=><g key={a.id} opacity={appear(i===3?99:20+i*22)}>
        <rect x="70" y={1182+i*116} width="940" height="98" rx="16" fill="#f8f9f3"/>
        <circle cx="105" cy={1220+i*116} r="9" fill={i===0?'#d2673d':i===3?'#7b847c':'#286c77'}/>
        <text x="128" y={1226+i*116} fontSize="30" fontWeight="700">{a.name}</text>
        <text x="128" y={1258+i*116} fontSize="22" fill="#596a5e">{format(a)}</text>
        {i>0&&<text x="984" y={1226+i*116} textAnchor="end" fontSize="24" fill="#596a5e">{Math.round(dist(kiosk,a.point))} m*</text>}
      </g>)}
      <text x="74" y="1694" fontSize="22" fill="#596a5e">* Distancia recta aproximada al marcador catalogado.</text>
      <text x="74" y="1750" fontSize="25" fontWeight="700" fill="#9c4b2d">CALLES Y HUELLAS AÚN NO IMPORTADAS</text>
      <text x="74" y="1790" fontSize="21" fill="#596a5e">No es una ruta ni un levantamiento arquitectónico.</text>
      <text x="74" y="1838" fontSize="20" fill="#596a5e">SIC · © OpenStreetMap contributors (vía Mapcarta)</text>
      <text x="74" y="1870" fontSize="18" fill="#596a5e">Wikimedia Commons: posición fotográfica de 2017.</text>
    </svg>
  </AbsoluteFill>;
}
