import type {CSSProperties,ReactNode} from 'react';
import {useCurrentFrame,interpolate,Easing} from 'remotion';

const ink='#111414',paper='#E7DDC6',gold='#BD9B65',red='#8D1C1C';
const mono='"Courier New",monospace',display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif';
const pos=(left:number,top:number,width?:number,height?:number):CSSProperties=>({position:'absolute',left,top,width,height});
const p=(f:number,a:number,d=18)=>interpolate(f,[a,a+Math.max(1,d)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
export const nativeIds=[
 'origen/fundacion','origen/tratado','origen/ritual','economia/distribucion','fragmentacion/comunidades','teselas/edad','teselas/raciones','teselas/katniss','juegos/tributos','juegos/vencedor','juegos/roma','informacion/control','informacion/edicion','informacion/hume','informacion/opinion','informacion/repeticion','cierre/trabajo','cierre/inevitable'
] as const;
export const hasNative=(id:string)=>nativeIds.some(s=>s===id);
function Fade({at=0,children,style}:{at?:number;children:ReactNode;style?:CSSProperties}){
 const f=useCurrentFrame(),v=p(f,at);
 return <div style={{...style,opacity:v,transform:'translateY('+12*(1-v)+'px)'}}>{children}</div>;
}
function Panel({chapter,kicker,title,children,footer}:{chapter:number;kicker:string;title:string;children:ReactNode;footer?:string}){
 return <div style={{position:'absolute',inset:0,overflow:'hidden',background:ink,color:paper,fontFamily:display}}>
   <div style={{...pos(54,55,612),fontFamily:mono,fontSize:16,color:gold,letterSpacing:1}}>PANEM / CAP. {String(chapter).padStart(2,'0')}<div style={{height:1,background:gold,opacity:.6,marginTop:13}}/></div>
   <Fade style={pos(54,125,612)}><div style={{fontFamily:mono,fontSize:18,color:gold,marginBottom:16,letterSpacing:1}}>{kicker}</div><div style={{fontSize:61,lineHeight:.99,fontWeight:900,letterSpacing:-1,overflowWrap:'break-word'}}>{title}</div></Fade>
   <div style={pos(54,360,612,656)}>{children}</div>
   {footer&&<div style={{...pos(54,1040,612),borderTop:'1px solid '+gold,paddingTop:15,fontFamily:mono,fontSize:18,lineHeight:1.35,color:gold}}>{footer}</div>}
 </div>;
}
function Big({value,label,at=0,color=paper}:{value:string;label:string;at?:number;color?:string}){
 return <Fade at={at}><div style={{fontSize:126,lineHeight:1,fontWeight:900,color,letterSpacing:-4}}>{value}</div><div style={{fontSize:27,fontFamily:mono,lineHeight:1.2}}>{label}</div></Fade>;
}
function Tickets({count,at=0,cols=5,accent=false}:{count:number;at?:number;cols?:number;accent?:boolean}){
 const f=useCurrentFrame();
 return <div style={{display:'grid',gridTemplateColumns:'repeat('+cols+',1fr)',gap:9,marginTop:20}}>
   {Array.from({length:count},(_,i)=><div key={i} style={{height:28,border:'1px solid '+(accent?gold:paper),background:accent?red:paper,opacity:p(f,at+i*4,12),transform:'scaleY('+(.6+.4*p(f,at+i*4,12))+')'}}/>)}
 </div>;
}
function Katniss(){
 const f=useCurrentFrame();
 const first=f<276,compare=f>=444;
 return <Panel chapter={5} kicker="LA COSECHA / CASO DE KATNISS" title={first?'A los 12 años':compare?'Misma edad, distinto riesgo':'A los 16 años'} footer={f>=674?'No es una probabilidad absoluta: falta el total de entradas.':'Entradas al sorteo · no probabilidades'}>
  {first?<div style={{paddingTop:30}}><Big value="4" label="PAPELETAS" at={84}/><div style={{marginTop:36}}><Fade at={174}><div style={{fontSize:30}}>1 obligatoria</div><Tickets count={1} at={174}/><div style={{fontSize:30,marginTop:35}}>3 por raciones del hogar</div><Tickets count={3} at={190} accent/></Fade></div></div>:
   <div style={{display:'grid',gridTemplateColumns:compare?'1fr 1fr':'1fr',gap:30,alignItems:'start',paddingTop:20}}>
     <div><Big value="20" label="KATNISS" at={382}/><Tickets count={20} at={382} accent/></div>
     {compare&&<div><Big value="5" label="SIN TESELAS" at={513} color={gold}/><Tickets count={5} at={513}/></div>}
     {f>=596&&<Fade at={596} style={{gridColumn:'1 / -1',borderTop:'2px solid '+gold,paddingTop:24,marginTop:10}}><div style={{fontSize:58,fontWeight:900,color:gold}}>4 × más papeletas</div><div style={{fontSize:26}}>en el mismo sorteo</div></Fade>}
   </div>}
 </Panel>;
}
function Ages(){
 const f=useCurrentFrame();
 return <Panel chapter={5} kicker="LA COSECHA / REGLA OBLIGATORIA" title="De 12 a 18 años" footer="Participaciones obligatorias acumuladas · sin teselas">
   <div style={{display:'flex',alignItems:'end',height:420,gap:11,paddingTop:25}}>
    {Array.from({length:7},(_,i)=>{const at=i===0?40:i===1?146:208+(i-2)*11;return <div key={i} style={{flex:1,textAlign:'center',fontFamily:mono}}><div style={{fontSize:26,color:gold,opacity:p(f,at)}}>{i+1}</div><div style={{height:38*(i+1)*p(f,at,24),minHeight:2,background:i===6?red:gold,margin:'10px 0 14px'}}/><div style={{fontSize:25}}>{i+12}</div></div>;})}
   </div><div style={{fontSize:22,color:gold,fontFamily:mono,marginTop:20,textAlign:'center'}}>EDAD</div>
 </Panel>;
}
function Tributes(){
 const f=useCurrentFrame();
 return <Panel chapter={6} kicker="LOS JUEGOS / EDICIÓN ORDINARIA" title="Doce distritos, dos tributos" footer="Una chica y un chico por distrito · 12 a 18 años">
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:13}}>
    {Array.from({length:12},(_,i)=><div key={i} style={{border:'1px solid '+gold,padding:12,height:90,boxSizing:'border-box',opacity:p(f,44+i*8)}}><div style={{fontFamily:mono,fontSize:20,color:gold}}>D{String(i+1).padStart(2,'0')}</div><div style={{display:'flex',gap:8,marginTop:15}}>{[0,1].map(j=><div key={j} style={{width:35,height:20,background:j?paper:red,opacity:p(f,208+i*3+j*7)}}/>)}</div></div>)}
  </div>
  <Fade at={334} style={{marginTop:40}}><Big value="24" label="TRIBUTOS"/></Fade>
  <Fade at={408} style={{fontSize:29,marginTop:10,color:gold}}>Castigo colectivo convertido en espectáculo.</Fade>
 </Panel>;
}
function Districts(){
 const f=useCurrentFrame();
 return <Panel chapter={2} kicker="ORGANIZACIÓN INICIAL" title="Una capital, trece distritos" footer="Esquema conceptual · no es un mapa geográfico">
  <svg viewBox="0 0 612 550" width={612} height={550} style={{overflow:'visible'}}>
    {Array.from({length:13},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/13,x=306+216*Math.cos(a),y=270+216*Math.sin(a),v=p(f,20+i*4,18);return <g key={i} opacity={v}><path d={'M306 270L'+x+' '+y} stroke={gold} strokeWidth={1.4} strokeOpacity={.52}/><circle cx={x} cy={y} r={26} fill={i===12?red:ink} stroke={gold}/><text x={x} y={y+7} textAnchor="middle" fontSize="20" fontFamily={mono} fill={paper}>{String(i+1).padStart(2,'0')}</text></g>;})}
    <circle cx={306} cy={270} r={66} fill={red} stroke={gold} strokeWidth={2}/><text x={306} y={276} fill={paper} fontSize="18" fontFamily={mono} textAnchor="middle">CAPITOLIO</text>
  </svg>
 </Panel>;
}
function Flow({chapter,kicker,title,steps,footer,detail}:{chapter:number;kicker:string;title:string;steps:{text:string;sub?:string;at:number}[];footer:string;detail?:{at:number;text:string}}){
 const f=useCurrentFrame();
 return <Panel chapter={chapter} kicker={kicker} title={title} footer={footer}>
  <div style={{display:'flex',flexDirection:'column',gap:14}}>
   {steps.map((s,i)=><div key={s.text}>
    {i>0&&<svg width="100%" height="42" viewBox="0 0 612 42" style={{display:'block',opacity:p(f,s.at)}}><path d="M306 3V35M297 26L306 35L315 26" fill="none" stroke={gold} strokeWidth={3}/></svg>}
    <Fade at={s.at} style={{borderLeft:'5px solid '+(i===steps.length-1?red:gold),padding:'18px 22px',background:'#212320',minHeight:78}}><div style={{fontWeight:800,fontSize:37,lineHeight:1.05}}>{s.text}</div>{s.sub&&<div style={{fontFamily:mono,fontSize:19,marginTop:8,color:gold}}>{s.sub}</div>}</Fade>
   </div>)}
   {detail&&<Fade at={detail.at} style={{fontSize:27,lineHeight:1.25,marginTop:12,color:gold}}>{detail.text}</Fade>}
  </div>
 </Panel>;
}
function Treaty(){
 return <Panel chapter={2} kicker="DOCUMENTO / RECONSTRUCCIÓN TIPOGRÁFICA" title="Tratado de la Traición" footer="Relato del Capitolio en la saga · no es facsímil">
  <Fade at={25} style={{background:paper,color:ink,padding:34,transformOrigin:'center',height:530,boxSizing:'border-box',borderTop:'8px solid '+red}}>
   <div style={{fontFamily:mono,fontSize:21,letterSpacing:1}}>VERSIÓN OFICIAL</div>
   <div style={{marginTop:40,fontSize:48,fontWeight:900}}>12 DISTRITOS<br/>SOMETIDOS</div>
   <div style={{height:1,background:ink,margin:'30px 0'}}/>
   <Fade at={100}><div style={{fontSize:29}}>Distrito 13: destrucción anunciada.</div></Fade>
   <div style={{marginTop:30,color:red,fontFamily:mono,fontSize:20}}>TRATADO IMPUESTO</div>
  </Fade>
 </Panel>;
}
function Rome(){
 const f=useCurrentFrame();
 return <Panel chapter={6} kicker="ROMA ANTIGUA / ANALOGÍA" title={f<275?'Panem et circenses':f<605?'Juvenal · Sátira X':'Una analogía, no una equivalencia'} footer="Interpretación histórica · no equiparar Roma con Panem">
  {f<275?<div style={{paddingTop:40}}><Fade at={158}><div style={{fontSize:85,fontWeight:900,lineHeight:1}}>PAN</div><div style={{height:3,background:gold,margin:'22px 0'}}/><div style={{fontSize:85,fontWeight:900,color:gold,lineHeight:1}}>CIRCO</div></Fade></div>:f<605?<div><Fade at={324}><div style={{fontSize:46,fontWeight:800}}>Participación política</div></Fade><Fade at={477}><div style={{height:110,display:'flex',alignItems:'center',justifyContent:'center',fontSize:70,color:gold}}>↓</div><div style={{fontSize:56,fontWeight:900}}>Sustento</div></Fade><Fade at={553}><div style={{fontSize:56,fontWeight:900,color:gold}}>Espectáculo</div></Fade></div>:<Fade at={605}><div style={{fontSize:48,lineHeight:1.14,marginTop:40}}>La semejanza ayuda a leer la saga, sin borrar las diferencias históricas.</div></Fade>}
 </Panel>;
}
function Broadcast({editing=false}:{editing?:boolean}){
 return <Panel chapter={7} kicker="INFORMACIÓN / TRANSMISIÓN" title={editing?'Un hecho, dos relatos':'Quién decide lo que se emite'} footer="Esquema editorial de la información · sin material de archivo">
  <Fade at={0} style={{border:'2px solid '+gold,padding:20,height:160,boxSizing:'border-box'}}><div style={{fontFamily:mono,fontSize:19,color:gold}}>01 / ACONTECIMIENTO</div><div style={{fontSize:44,fontWeight:900,marginTop:25}}>LO QUE OCURRE</div></Fade>
  <Fade at={editing?55:188} style={{margin:'20px 0',height:90,display:'flex',alignItems:'center',justifyContent:'center',borderLeft:'4px solid '+red,background:'#242520',fontSize:30,fontWeight:800}}>SELECCIÓN / EDICIÓN</Fade>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
   <Fade at={editing?120:295} style={{border:'1px solid '+gold,padding:17,height:170}}><div style={{fontFamily:mono,fontSize:18,color:gold}}>02 / IMAGEN</div><div style={{fontSize:34,fontWeight:800,marginTop:24}}>Lo que se ve</div></Fade>
   <Fade at={editing?160:346} style={{border:'1px solid '+gold,padding:17,height:170}}><div style={{fontFamily:mono,fontSize:18,color:gold}}>03 / RELATO</div><div style={{fontSize:34,fontWeight:800,marginTop:24}}>Cómo se interpreta</div></Fade>
  </div>
 </Panel>;
}
function Ending(){
 const f=useCurrentFrame();
 return <Panel chapter={8} kicker="LA PREGUNTA FINAL" title={f<272?'¿Cómo se mantiene el poder?':'¿Por qué parece inevitable?'} footer="Lectura de Los juegos del hambre">
  <Fade at={f<272?147:272}><div style={{fontSize:55,fontWeight:800,lineHeight:1.15,marginTop:75,color:f>=420?gold:paper}}>{f<272?'La fuerza no explica por sí sola la permanencia de un sistema.':f<420?'La sociedad aprende a considerarlo inevitable.':'El orden depende de quienes lo sostienen.'}</div></Fade>
  {f>=459&&<Fade at={459}><div style={{width:95,height:6,background:red,marginTop:35}}/></Fade>}
 </Panel>;
}
export function NativePanemGraphic({id}:{id:string}){
 switch(id){
 case 'origen/fundacion':return <Districts/>;
 case 'origen/tratado':return <Treaty/>;
 case 'origen/ritual':return <Flow chapter={2} kicker="EL RELATO OFICIAL" title="Un ritual anual" steps={[{text:'Pasado',at:0},{text:'Juegos del Hambre',at:50},{text:'Autoridad del Capitolio',at:155}]} footer="La memoria como justificación del presente"/>;
 case 'economia/distribucion':return <Flow chapter={3} kicker="ECONOMÍA / INTERPRETACIÓN" title="Producir no es distribuir" steps={[{text:'Distritos',sub:'Producción de recursos',at:76},{text:'Capitolio',sub:'Centro de poder',at:129},{text:'Distribución desigual',at:262}]} detail={{at:481,text:'La novela describe condiciones de vida; no aporta PIB ni presupuestos.'}} footer="Esquema cualitativo · sin cifras inventadas"/>;
 case 'fragmentacion/comunidades':return <Flow chapter={4} kicker="FRAGMENTACIÓN TERRITORIAL" title="Intereses divididos" steps={[{text:'Condiciones distintas',at:0},{text:'Incentivos distintos',at:130},{text:'Intereses comunes más difíciles',at:315}]} footer="No implica apoyo unánime al gobierno"/>;
 case 'teselas/edad':return <Ages/>;
 case 'teselas/raciones':return <Flow chapter={5} kicker="TESELAS / MECANISMO" title="Alimento a cambio de entradas" steps={[{text:'Necesidad de alimento',at:0},{text:'Cereal + aceite',sub:'Ración anual',at:85},{text:'Entradas adicionales',sub:'Se acumulan',at:220}]} footer="La necesidad económica aumenta las papeletas"/>;
 case 'teselas/katniss':return <Katniss/>;
 case 'juegos/tributos':return <Tributes/>;
 case 'juegos/vencedor':return <Flow chapter={6} kicker="RECOMPENSAS SELECTIVAS" title="Un vencedor, un distrito" steps={[{text:'Vencedor',sub:'Privilegios materiales',at:50},{text:'Distrito',sub:'Recompensas alimentarias',at:125},{text:'Espectáculo · amenaza',sub:'Distribución selectiva de recursos',at:509}]} footer="El mismo acontecimiento cumple funciones distintas"/>;
 case 'juegos/roma':return <Rome/>;
 case 'informacion/control':return <Broadcast/>;
 case 'informacion/edicion':return <Broadcast editing/>;
 case 'informacion/hume':return <Flow chapter={7} kicker="DAVID HUME / INTERPRETACIÓN" title="El poder necesita creencias" steps={[{text:'Autoridad',at:0},{text:'Quienes la ejercen y obedecen',at:85},{text:'Legitimidad o conveniencia',at:190}]} footer="Paráfrasis editorial · no cita textual"/>;
 case 'informacion/opinion':return <Flow chapter={7} kicker="PROPAGANDA" title="Lo que parece inevitable" steps={[{text:'Relato repetido',at:0},{text:'Percepción de legitimidad',at:62}]} footer="Instituciones y creencias colectivas"/>;
 case 'informacion/repeticion':return <Flow chapter={7} kicker="EL RITUAL TELEVISADO" title="El pasado legitima el presente" steps={[{text:'Versión oficial del pasado',at:0},{text:'Ritual televisado',at:95},{text:'Justificación del presente',at:205}]} footer="Violencia y edición de la realidad se refuerzan"/>;
 case 'cierre/trabajo':return <Flow chapter={8} kicker="DEPENDENCIA MATERIAL" title="Quienes sostienen el sistema" steps={[{text:'Energía · alimento',at:0},{text:'Tecnología · trabajo',at:90},{text:'Capacidad material de los distritos',at:270}]} footer="La autoridad se concentra; la producción está distribuida"/>;
 case 'cierre/inevitable':return <Ending/>;
 default:return null;
 }
}
