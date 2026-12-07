import type {ReactNode,CSSProperties} from 'react';
import {Easing,interpolate,useCurrentFrame} from 'remotion';
import {NativePanemGraphic,hasNative} from './PanemNativeGraphics';

const black='#141715',paper='#e7ddc6',gold='#bd9b65',red='#9d2826',faint='#8f8979';
const mono='"Courier New",monospace',sans='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',serif='Georgia,serif';
const abs=(left:number,top:number,width?:number,height?:number):CSSProperties=>({position:'absolute',left,top,width,height});
const ease=(f:number,start:number,length=20)=>interpolate(f,[start,start+length],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
const blend=(a:number,b:number,t:number)=>a+(b-a)*t;
const ids=['origen/fundacion','origen/tratado','origen/ritual','economia/distribucion','fragmentacion/comunidades','teselas/edad','teselas/raciones','teselas/katniss','juegos/tributos','juegos/vencedor','juegos/roma','informacion/control','informacion/edicion','informacion/hume','informacion/opinion','informacion/repeticion','cierre/trabajo','cierre/inevitable'] as const;
export const cinematicIds=ids;
export const hasCinematic=(id:string)=>ids.some(x=>x===id);
function Enter({at=0,children,style,dy=20}:{at?:number;children:ReactNode;style?:CSSProperties;dy?:number}){
 const f=useCurrentFrame(),t=ease(f,at);
 return <div style={{...style,opacity:t,transform:'translateY('+((1-t)*dy)+'px)'}}>{children}</div>;
}
function Canvas({chapter,section,tone='dark',children,note}:{chapter:number;section:string;tone?:'dark'|'paper'|'red';children:ReactNode;note?:string}){
 const f=useCurrentFrame(),light=tone==='paper',color=light?black:paper,bg=light?'#d7cbb1':tone==='red'?'#381716':black;
 return <div style={{position:'absolute',inset:0,overflow:'hidden',background:bg,color,fontFamily:sans}}>
  <svg width="720" height="1280" viewBox="0 0 720 1280" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   <defs><pattern id="surface" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22L22 0" stroke={light?'#746b56':'#bfb29a'} strokeOpacity=".09" strokeWidth=".8"/><circle cx="5" cy="13" r=".6" fill={light?'#746b56':'#bfb29a'} opacity=".23"/></pattern><radialGradient id="light"><stop offset="0" stopColor={light?'#fff6dc':'#756a53'} stopOpacity={light?.57:.23}/><stop offset="1" stopColor={light?'#84775a':'#050605'} stopOpacity={light?.24:.58}/></radialGradient></defs>
   <rect width="720" height="1280" fill="url(#light)"/><rect width="720" height="1280" fill="url(#surface)"/>
   <g opacity=".2" stroke={light?black:paper} strokeWidth="1"><path d="M24 84h16m-8-8v16M680 84h16m-8-8v16M24 1100h16m-8-8v16M680 1100h16m-8-8v16"/><path d="M40 104H680M40 1118H680"/></g>
  </svg>
  <div style={{...abs(46,47,628),display:'flex',alignItems:'center',justifyContent:'space-between',fontFamily:mono,fontSize:17,letterSpacing:1,color:light?'#62513a':gold}}><span>PANEM / {String(chapter).padStart(2,'0')}</span><span>{section}</span></div>
  {children}
  {note&&<div style={{...abs(48,1060,624),fontSize:21,lineHeight:1.2,color:light?'#3b362e':paper,borderTop:'1px solid '+(light?'#8b795a':gold),paddingTop:12,fontFamily:sans}}>{note}</div>}
  <div style={{...abs(0,1128,720,152),background:'linear-gradient(180deg,transparent,#0b0d0cef 18%,#0b0d0c 100%)'}}/>
  <div style={{...abs(46,110,40+((f%180)/180)*588,2),background:light?red:gold,opacity:.55}}/>
 </div>;
}
function Head({children,at=0,y=140,style}:{children:ReactNode;at?:number;y?:number;style?:CSSProperties}){
 return <Enter at={at} style={{...abs(48,y,624),fontSize:64,fontWeight:900,lineHeight:1.01,letterSpacing:-1.6,...style}}>{children}</Enter>;
}
function Ticket({x,y,w=112,h=62,angle=0,at=0,accent=false,label}:{x:number;y:number;w?:number;h?:number;angle?:number;at?:number;accent?:boolean;label?:string}){
 const f=useCurrentFrame(),v=ease(f,at,16),bg=accent?'#be8265':'#ead9b4';
 return <g opacity={v} transform={'translate('+x+' '+(y+40*(1-v))+') rotate('+angle+' '+w/2+' '+h/2+')'}>
   <rect x="3" y="7" width={w} height={h} rx="2" fill="#090a08" opacity=".45"/>
   <path d={'M0 2L'+(w-3)+' 0L'+w+' '+(h-4)+'L2 '+h+'Z'} fill={bg} stroke="#7c6c4f" strokeWidth="1.2"/>
   <path d={'M9 10H'+(w-10)+'M9 '+(h-11)+'H'+(w-10)} stroke="#6d604a" strokeOpacity=".55" strokeDasharray="3 4"/>
   <path d={'M13 20V'+(h-19)+'M'+(w-14)+' 20V'+(h-19)} stroke="#695a43" strokeOpacity=".33"/>
   {label&&<text x={w/2} y={h/2+6} textAnchor="middle" fontSize="14" fontFamily={mono} fill="#352c22">{label}</text>}
 </g>;
}
function TicketCase(){
 const f=useCurrentFrame(),first=f<276,compare=f>=444,ratio=f>=596,wide=ease(f,444,36),warn=f>=674;
 return <Canvas chapter={5} section="LA COSECHA" note={warn?'Sin el total de entradas no se puede calcular la probabilidad absoluta.':'Papeletas en el mismo sorteo · no probabilidades'}>
  <Head>{first?'Katniss a los 12 años':compare?'El riesgo desigual':'Katniss a los 16 años'}</Head>
  {first?<><Enter at={84} style={{...abs(48,286,624),fontWeight:900,fontSize:160,lineHeight:.9,letterSpacing:-9}}>04<span style={{fontSize:30,letterSpacing:0,marginLeft:18,color:gold}}>PAPELETAS</span></Enter>
   <svg width="720" height="610" viewBox="0 0 720 610" style={abs(0,410)}>
    <Ticket x={80} y={80} w={235} h={126} angle={-8} at={174} label="OBLIGATORIA"/>
    {[0,1,2].map(i=><Ticket key={i} x={288+i*45} y={212+i*82} w={235} h={126} angle={[-11,6,-4][i]} at={190+i*9} accent label="TESELA"/>)}
    <g fill={paper} fontFamily={mono} fontSize="23" opacity={ease(f,174)}><text x="78" y="55">01 / OBLIGATORIA</text><text x="74" y="485">03 / RACIONES</text><path d="M78 462H315" stroke={gold} strokeWidth="1"/></g>
   </svg></>:<>
   <div style={{...abs(48,300,624),display:'flex',gap:28,alignItems:'end'}}>
    <Enter at={382} style={{width:blend(624,300,wide)}}><div style={{fontWeight:900,fontSize:blend(182,126,wide),letterSpacing:-8,lineHeight:.9,color:paper}}>20</div><div style={{fontFamily:mono,fontSize:23,marginTop:10,color:gold}}>KATNISS</div></Enter>
    {compare&&<Enter at={513} style={{flex:1}}><div style={{fontWeight:900,fontSize:126,letterSpacing:-6,lineHeight:.9,color:gold}}>05</div><div style={{fontFamily:mono,fontSize:23,marginTop:10}}>SIN TESELAS</div></Enter>}
   </div>
   <svg width="720" height="420" viewBox="0 0 720 420" style={abs(0,485)}>
    {Array.from({length:20},(_,i)=>{const col=i%4,row=Math.floor(i/4);return <Ticket key={i} x={blend(58+col*155,52+col*76,wide)} y={row*76+15} w={blend(138,68,wide)} h={62} at={382+i*2} angle={(i%3-1)*2} accent={i>=5}/>;})}
    {compare&&Array.from({length:5},(_,i)=><Ticket key={'other'+i} x={391+(i%2)*131} y={Math.floor(i/2)*105+15} w={115} h={80} at={513+i*5} angle={(i%3-1)*2}/>)}
    {compare&&<path d="M360 0V385" stroke={gold} opacity={wide*.45} strokeDasharray="5 8"/>}
   </svg>
   {ratio&&<Enter at={596} style={{...abs(48,920,624),display:'flex',alignItems:'center',gap:20}}><div style={{fontSize:95,fontWeight:900,color:gold,lineHeight:.9}}>4×</div><div style={{fontSize:32,fontWeight:800,lineHeight:1.1}}>más papeletas<br/>a la misma edad</div></Enter>}
  </>}
 </Canvas>;
}
function AgeLedger(){
 const f=useCurrentFrame();
 return <Canvas chapter={5} section="REGLA DE LA COSECHA" tone="paper" note="Participaciones obligatorias acumuladas, sin teselas.">
  <Head>De 12 a 18 años</Head>
  <div style={{...abs(48,285,624),fontFamily:mono,fontSize:20,display:'flex',justifyContent:'space-between',borderBottom:'2px solid #847353',paddingBottom:18}}><span>EDAD</span><span>ENTRADAS OBLIGATORIAS</span></div>
  <svg width="720" height="720" viewBox="0 0 720 720" style={abs(0,338)}>
   {Array.from({length:7},(_,i)=>{const a=i===0?40:i===1?146:208+(i-2)*12,v=ease(f,a,18),y=12+i*90;return <g key={i} opacity={v}>
    <path d={'M48 '+(y+84)+'H672'} stroke="#8c7e64" opacity=".5"/>
    <text x="50" y={y+62} fontFamily={serif} fontSize="48" fill={black}>{i+12}</text>
    {Array.from({length:i+1},(_,j)=><Ticket key={j} x={150+j*62} y={y+24} w={56} h={36} angle={(j%2?2:-2)} at={a+j*2} accent={i===6}/>)}
    <text x="670" y={y+61} textAnchor="end" fontFamily={mono} fontSize="35" fill={i===6?red:black}>{i+1}</text>
   </g>;})}
  </svg>
 </Canvas>;
}
function DistrictNetwork(){
 const f=useCurrentFrame(),v=ease(f,0,50);
 return <Canvas chapter={2} section="ORGANIZACIÓN INICIAL" note="Esquema de organización · no representa ubicaciones geográficas.">
  <Head>Una capital.<br/>Trece distritos.</Head>
  <svg width="720" height="720" viewBox="0 0 720 720" style={abs(0,335)}>
   <g transform={'translate(360 355) scale('+blend(.89,1,v)+') translate(-360 -355)'}>
    {[105,220,300].map((r,i)=><circle key={r} cx="360" cy="355" r={r} fill="none" stroke={gold} strokeOpacity={.18} strokeDasharray={i===1?'4 6':'none'}/>)}
    {Array.from({length:13},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/13,x=360+253*Math.cos(a),y=355+253*Math.sin(a),t=ease(f,22+i*4,18);return <g key={i} opacity={t}>
     <path d={'M360 355L'+blend(360,x,t)+' '+blend(355,y,t)} stroke={i===12?red:gold} strokeWidth="2" opacity=".6"/>
     <circle cx={x} cy={y} r="29" fill={i===12?red:'#1b201c'} stroke={gold} strokeWidth="1.4"/><text x={x} y={y+8} fill={paper} fontFamily={mono} fontSize="23" textAnchor="middle">{String(i+1).padStart(2,'0')}</text></g>;})}
    <circle cx="360" cy="355" r="91" fill="#792622" stroke={gold} strokeWidth="2.5"/><circle cx="360" cy="355" r="75" fill="none" stroke={gold} opacity=".4"/>
    <path d="M325 368V336L343 323L360 336L377 314L395 336V368Z" fill={paper} opacity=".92"/>
    <text x="360" y="400" textAnchor="middle" fill={paper} fontFamily={mono} fontSize="17">CAPITOLIO</text>
   </g>
  </svg>
 </Canvas>;
}
function DocumentProp(){
 const f=useCurrentFrame(),v=ease(f,0,44);
 return <Canvas chapter={2} section="ARCHIVO" tone="dark" note="Reconstrucción editorial; no es un documento oficial de la saga.">
  <Head>Tratado de la Traición</Head>
  <div style={{...abs(66,331,590,650),background:'linear-gradient(125deg,#eee1bd,#c6b28d)',color:black,transform:'rotate('+blend(-5,-1,v)+'deg) translateY('+blend(40,0,v)+'px)',boxShadow:'7px 20px 42px #0009',padding:38,boxSizing:'border-box'}}>
   <div style={{fontFamily:mono,fontSize:20,letterSpacing:2,borderBottom:'2px solid #857257',paddingBottom:22}}>RELATO DEL CAPITOLIO</div>
   <Enter at={25}><div style={{fontSize:130,fontFamily:serif,letterSpacing:-7,lineHeight:1,marginTop:30}}>12</div><div style={{fontSize:40,fontWeight:900}}>DISTRITOS SOMETIDOS</div></Enter>
   <Enter at={100} style={{marginTop:35,borderTop:'1px solid #857257',paddingTop:20}}><div style={{fontFamily:mono,fontSize:24}}>DISTRITO 13</div><div style={{fontSize:35,fontWeight:900}}>Destrucción anunciada</div></Enter>
   <Enter at={155} style={{position:'absolute',bottom:34,right:30,border:'4px double '+red,color:red,fontSize:26,fontWeight:900,padding:'11px 15px',rotate:'-8deg'}}>TRATADO IMPUESTO</Enter>
  </div>
 </Canvas>;
}
const resourceIcons:Record<string,string>={ALIMENTO:'M-18 17L19-18M-12 11Q-35 2 -23-12Q-6-8 -12 11M3-3Q-15-18 0-28Q12-16 3-3M6 4Q29-5 34 9Q20 23 6 4',ENERGÍA:'M4-29L-18 5H-2L-8 29L24-9H5Z',TECNOLOGÍA:'M-18-18H18V18H-18ZM-25-11H-18M-25 0H-18M-25 11H-18M18-11H25M18 0H25M18 11H25M-11-25V-18M0-25V-18M11-25V-18M-11 18V25M0 18V25M11 18V25',TRABAJO:'M-23 18L1-6L-8-15L1-24L25 0L16 9L8 1L-15 25Z'};
function ResourceNetwork({closing=false}:{closing?:boolean}){
 const f=useCurrentFrame(),flowAt=closing?90:129,note=closing?'La autoridad se concentra; la capacidad material está distribuida.':'Lectura cualitativa: la novela no proporciona PIB ni presupuestos.';
 return <Canvas chapter={closing?8:3} section={closing?'DEPENDENCIA MATERIAL':'ECONOMÍA EXTRACTIVA'} note={note}>
  <Head>{closing?'El sistema depende de los distritos':'Producir no es distribuir'}</Head>
  <svg width="720" height="735" viewBox="0 0 720 735" style={abs(0,314)}>
   <g opacity={ease(f,flowAt)}><path d="M360 210V294" stroke={gold} strokeWidth="2" strokeDasharray="5 6"/><path d="M349 277L360 294L371 277" stroke={gold} fill="none" strokeWidth="2"/></g>
   <g opacity={ease(f,0,22)}><path d="M246 155L246 86L280 72V35H317V70L354 42L396 74V35H434V72L474 86V155Z" fill="#762522" stroke={gold} strokeWidth="2"/><text x="360" y="192" textAnchor="middle" fontSize="26" fontFamily={mono} fill={paper}>CAPITOLIO</text></g>
   {Object.entries(resourceIcons).map(([name,path],i)=>{const x=105+i*170,y=530,v=ease(f,closing?i*18:76+i*10,24),u=ease(f,flowAt+i*11,48),travel=(Math.max(0,f-flowAt-i*11)%78)/78;
    return <g key={name} opacity={v}><path d={'M'+x+' 495 Q'+x+' 345 360 290'} stroke={gold} strokeWidth={1.8} strokeOpacity={u*.65} fill="none"/>
      {f>=flowAt+i*11&&<circle cx={blend(x,360,travel)} cy={blend(495,290,travel)} r="5" fill={gold} opacity={u*(1-travel*.65)}/>}
      <circle cx={x} cy={y} r="51" stroke={gold} strokeWidth="2" fill="#242820"/><path d={path} transform={'translate('+x+' '+y+')'} stroke={paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill={name==='ENERGÍA'?paper:'none'}/><text x={x} y={y+79} textAnchor="middle" fontSize="16" fontFamily={mono} fill={paper}>{name}</text>
    </g>;})}
   <text x="360" y="674" fontSize="24" fontFamily={mono} textAnchor="middle" fill={gold} opacity={ease(f,76)}>DISTRITOS · PRODUCCIÓN</text>
   <g opacity={ease(f,closing?270:262)}><rect x="150" y="275" width="420" height="106" rx="5" fill={red} stroke={gold}/><text x="360" y="320" textAnchor="middle" fontSize="30" fontWeight="bold" fill={paper}>{closing?'DEPENDENCIA':'CONCENTRACIÓN'}</text><text x="360" y="350" textAnchor="middle" fontSize="18" fontFamily={mono} fill={paper}>{closing?'DE LOS RECURSOS':'DE LOS BENEFICIOS'}</text></g>
  </svg>
 </Canvas>;
}
function Fragmentation(){
 const f=useCurrentFrame();
 return <Canvas chapter={4} section="FRAGMENTACIÓN" note="Agrupación conceptual sin asignar posiciones a distritos concretos.">
  <Head>Intereses divididos</Head>
  <svg width="720" height="760" viewBox="0 0 720 760" style={abs(0,300)}>
   {Array.from({length:12},(_,i)=>{const group=i%3,x=group*200+160,y=105+Math.floor(i/3)*123,v=ease(f,22+i*9),shift=ease(f,130,60);return <g key={i} opacity={v} transform={'translate('+((group-1)*25*shift)+' 0)'}><rect x={x-52} y={y-40} width="104" height="80" fill={group===0?'#463f30':group===1?'#35413b':'#64352c'} stroke={gold} strokeOpacity=".8"/><path d={'M'+(x-23)+' '+(y+20)+'v-32l23-19 23 19v32'} stroke={paper} fill="none" strokeWidth="2"/><path d={'M'+(x-20)+' '+(y+58)+'H'+(x+20)} stroke={paper} opacity='.6'/></g>;})}
   <g opacity={ease(f,130)} stroke={gold} strokeWidth="1.5" strokeDasharray="5 8"><path d="M260 10V555M460 10V555"/></g>
   <g opacity={ease(f,315)}><path d="M160 568L360 642M560 568L360 642" stroke={gold} strokeDasharray="6 8" strokeOpacity=".6" strokeWidth="2"/><rect x="120" y="625" width="480" height="94" fill={red}/><text x="360" y="682" textAnchor="middle" fill={paper} fontSize="29" fontWeight="bold">MENOS INTERESES COMUNES</text></g>
  </svg>
 </Canvas>;
}
function Rations(){
 const f=useCurrentFrame();
 return <Canvas chapter={5} section="TESELAS" tone="paper" note="Cada ración anual añade entradas al sorteo; se acumulan.">
  <Head>Alimento a cambio de entradas</Head>
  <svg width="720" height="680" viewBox="0 0 720 680" style={abs(0,332)}>
   <defs><linearGradient id="sack" x1="0" x2="1"><stop stopColor="#7e6e4c"/><stop offset=".5" stopColor="#c2b18c"/><stop offset="1" stopColor="#847153"/></linearGradient><linearGradient id="oil"><stop stopColor="#847135"/><stop offset=".45" stopColor="#d7af46"/><stop offset="1" stopColor="#967b30"/></linearGradient></defs>
   <g opacity={ease(f,85)} transform={'translate(0 '+blend(35,0,ease(f,85))+')'}><ellipse cx="351" cy="454" rx="260" ry="38" fill="#594a31" opacity=".2"/>
   <path d="M130 423Q70 378 104 275L158 158L155 116L296 116L291 158L343 275Q373 378 314 423Q224 454 130 423Z" fill="url(#sack)" stroke="#645338" strokeWidth="3"/><path d="M157 151Q223 169 294 151M151 123Q220 105 298 123" stroke="#594a32" strokeWidth="5" fill="none"/><path d="M126 289Q225 240 320 289M136 399Q219 420 311 399" stroke="#776442" strokeWidth="1.5" strokeDasharray="5 5" fill="none"/><text x="225" y="349" fontSize="34" fontFamily={mono} fill="#413622" textAnchor="middle">CEREAL</text>
   <path d="M449 118H510V177L547 223V420H412V223L449 177Z" fill="url(#oil)" stroke="#6b542c" strokeWidth="3"/><rect x="442" y="95" width="74" height="31" fill="#65543b"/><path d="M424 245V392" stroke="#fff5cb" strokeWidth="9" opacity=".36"/><rect x="421" y="270" width="117" height="78" fill="#ded0a4"/><text x="480" y="318" fontFamily={mono} fontSize="25" fill="#483e2c" textAnchor="middle">ACEITE</text></g>
   <g opacity={ease(f,220)}><path d="M360 470V515M348 502L360 515L372 502" stroke={red} strokeWidth="4" fill="none"/><Ticket x={245} y={530} w={230} h={100} angle={-5} at={220} accent label="ENTRADA ADICIONAL"/></g>
  </svg>
 </Canvas>;
}
function TributeGrid(){
 const f=useCurrentFrame(),total=ease(f,334),end=ease(f,408);
 return <Canvas chapter={6} section="LOS JUEGOS" tone="red" note="Edición ordinaria · una chica y un chico de cada distrito, 12 a 18 años.">
  <Head>{f<334?'Doce distritos. Dos tributos.':'24 tributos.'}</Head>
  <svg width="720" height="722" viewBox="0 0 720 722" style={abs(0,320)}>
   {Array.from({length:12},(_,i)=>{const x=52+(i%3)*212,y=15+Math.floor(i/3)*146;return <g key={i} opacity={ease(f,44+i*8)}><rect x={x} y={y} width="192" height="130" rx="2" fill="#201917" stroke={gold} strokeWidth="1.4"/><text x={x+13} y={y+26} fontSize="18" fontFamily={mono} fill={gold}>D{String(i+1).padStart(2,'0')}</text>{[0,1].map(j=><g key={j} opacity={ease(f,208+i*3+j*7)} transform={'translate('+(x+60+j*70)+' '+(y+75)+')'}><circle cy="-15" r="12" fill={paper}/><path d="M-22 25V15Q-22-1 0-1Q22-1 22 15V25Z" fill={paper}/></g>)}</g>;})}
   <g opacity={total}><rect x="52" y="610" width="616" height="92" fill="#d5c6a4"/><text x="360" y="668" fontFamily={mono} fontSize="28" fill={black} textAnchor="middle">12 DISTRITOS × 2 = 24</text></g>
   <g opacity={end}><path d="M52 600H668" stroke="#c35346" strokeWidth="4"/></g>
  </svg>
 </Canvas>;
}
function BroadcastFilm({mode}:{mode:'control'|'edition'|'repeat'|'ritual'|'opinion'}){
 const f=useCurrentFrame(),chapter=mode==='ritual'?2:7;
 const config={control:{title:'Controlar lo que vemos',a:188,b:295,c:346,words:['SELECCIÓN','IMAGEN','RELATO']},edition:{title:'Un hecho. Dos relatos.',a:55,b:120,c:160,words:['EDICIÓN','LO VIVIDO','LO EMITIDO']},repeat:{title:'El pasado legitima el presente',a:95,b:205,c:260,words:['RITUAL','PASADO','PRESENTE']},ritual:{title:'Un ritual anual',a:50,b:120,c:155,words:['MEMORIA','PASADO','AUTORIDAD']},opinion:{title:'Lo que parece inevitable',a:25,b:62,c:105,words:['RELATO','CREENCIAS','LEGITIMIDAD']}}[mode];
 return <Canvas chapter={chapter} section="TRANSMISIÓN" note="Representación conceptual de la propaganda; no son imágenes de archivo.">
  <Head>{config.title}</Head>
  <svg width="720" height="735" viewBox="0 0 720 735" style={abs(0,315)}>
   <defs><pattern id="scan" width="5" height="7" patternUnits="userSpaceOnUse"><path d="M0 0H5" stroke="#0e1b12" strokeWidth="2" opacity=".4"/></pattern><radialGradient id="crt"><stop stopColor="#a5a488"/><stop offset="1" stopColor="#44483b"/></radialGradient></defs>
   <g transform={'translate(58 10) scale('+blend(.95,1,ease(f,0,35))+')'}>
    <rect width="604" height="357" rx="20" fill="#3c4038" stroke="#736b51" strokeWidth="3"/><rect x="25" y="25" width="554" height="292" rx="15" fill="url(#crt)"/>
    <g opacity={.78}>
     {mode==='control'&&<><path d="M80 248H525M160 249V145L219 112L259 133V89L302 65L347 89V133L387 112L446 145V249Z" fill="#252a23"/><path d="M110 249L300 176L493 249" stroke="#d7c9a7" strokeWidth="1" fill="none" opacity=".6"/></>}
     {mode==='edition'&&<><rect x="74" y="102" width="216" height="154" fill="#2b332b" stroke={paper}/><rect x="314" y="102" width="216" height="154" fill="#414437" stroke={paper}/><circle cx="182" cy="153" r="24" fill={paper}/><path d="M124 230V208Q124 175 182 175Q240 175 240 208V230Z" fill={paper}/><rect x="366" y="128" width="112" height="105" fill={paper} opacity=".6"/><path d="M302 88V270" stroke={red} strokeWidth="5"/><text x="182" y="281" textAnchor="middle" fontSize="15" fontFamily={mono} fill={paper}>A</text><text x="422" y="281" textAnchor="middle" fontSize="15" fontFamily={mono} fill={paper}>B</text></>}
     {mode==='repeat'&&<>{[0,1,2].map(i=><g key={i} transform={'translate('+(67+i*166)+' 110)'}><rect width="143" height="133" rx="5" fill="#292f27" stroke={paper}/><path d="M20 99L71 45L123 99Z" fill={paper} opacity={.32+i*.18}/><path d="M14 117H129" stroke={paper} strokeDasharray="3 5"/></g>)}<path d="M91 268H511M498 256L511 268L498 280" stroke={paper} strokeWidth="3" fill="none"/></>}
     {mode==='ritual'&&<><path d="M93 252H510M123 252V134H474V252M153 134V100H445V134" fill="#30362c" stroke={paper}/><path d="M245 250V173H356V250Z" fill={red}/><circle cx="300" cy="149" r="13" fill={paper}/>{[0,1,2,3,4,5].map(i=><circle key={i} cx={120+i*72} cy="273" r="9" fill={paper}/>)}</>}
     {mode==='opinion'&&<><circle cx="298" cy="171" r="90" fill="#384137" stroke={paper} strokeWidth="3"/><path d="M237 171L280 202L364 135" stroke={paper} strokeWidth="12" fill="none"/><path d="M135 267H463" stroke={paper} strokeDasharray="6 7"/></>}
    </g>
    <rect x="25" y="25" width="554" height="292" rx="15" fill="url(#scan)"/><path d={'M26 '+(35+(f*3)%265)+'H578'} stroke={paper} opacity=".45" strokeWidth="3"/>
    <rect x="43" y="42" width="93" height="29" fill={red}/><text x="89" y="63" fontSize="16" fontFamily={mono} fill={paper} textAnchor="middle">EMISIÓN</text><circle cx="560" cy="337" r="7" fill="#d6af5e"/>
   </g>
   <g opacity={ease(f,config.a)}><path d="M360 374V423M350 411L360 424L370 411" fill="none" stroke={gold} strokeWidth="3"/><rect x="170" y="427" width="380" height="65" fill={red} stroke={gold}/><text x="360" y="469" fill={paper} fontFamily={mono} fontSize="25" textAnchor="middle">{config.words[0]}</text></g>
   {[0,1].map(i=><g key={i} opacity={ease(f,i?config.c:config.b)}><path d={'M360 494V530H'+(i?516:204)+'V558'} stroke={gold} fill="none" strokeWidth="2"/><rect x={i?380:58} y="560" width="282" height="135" rx="4" fill="#252922" stroke={gold}/><path d={'M'+(i?403:81)+' 594h60m-60 10h120m-120 10h80'} stroke={gold} strokeWidth="2" opacity=".55"/><text x={i?521:199} y="662" fontSize="22" fontFamily={mono} fill={paper} textAnchor="middle">{config.words[i+1]}</text></g>)}
  </svg>
 </Canvas>;
}
function Reward(){
 const f=useCurrentFrame();
 return <Canvas chapter={6} section="RECOMPENSAS" tone="dark" note="El mismo acontecimiento actúa como entretenimiento, amenaza y distribución selectiva.">
  <Head>Un vencedor.<br/>Un distrito.</Head>
  <svg width="720" height="700" viewBox="0 0 720 700" style={abs(0,340)}>
   <g opacity={ease(f,50)}><circle cx="360" cy="170" r="115" fill="#423923" stroke={gold} strokeWidth="2"/><path d="M330 240V196L300 160V100H420V160L390 196V240Z" fill={gold}/><path d="M300 113H270V150Q270 175 315 184M420 113H450V150Q450 175 405 184" fill="none" stroke={gold} strokeWidth="10"/><path d="M314 246H406" stroke={gold} strokeWidth="10"/><text x="360" y="325" fontSize="24" fill={paper} fontFamily={mono} textAnchor="middle">PRIVILEGIOS</text></g>
   <g opacity={ease(f,125)}><path d="M360 348V395M348 382L360 395L372 382" stroke={gold} strokeWidth="3" fill="none"/>{[0,1,2].map(i=><g key={i} transform={'translate('+(135+i*161)+' 431)'}><rect width="128" height="114" fill="#6f5b3e" stroke={gold}/><path d="M0 28H128M25 0V114M103 0V114M0 114L128 0" stroke="#c3a76d" strokeWidth="2"/></g>)}<text x="360" y="588" textAnchor="middle" fontFamily={mono} fill={paper} fontSize="24">RECOMPENSAS ALIMENTARIAS</text></g>
   <g opacity={ease(f,509)}><rect x="56" y="625" width="608" height="60" fill={red}/><text x="360" y="664" textAnchor="middle" fill={paper} fontSize="25" fontWeight="bold">ESPECTÁCULO / AMENAZA</text></g>
  </svg>
 </Canvas>;
}
function Thought({kind}:{kind:'rome'|'hume'|'ending'}){
 const f=useCurrentFrame(),rome=kind==='rome',ending=kind==='ending',chapter=rome?6:ending?8:7;
 const title=rome?(f<275?'Panem et circenses':f<605?'Juvenal · Sátira X':'Una analogía'):ending?(f<272?'¿Cómo se mantiene el poder?':'¿Por qué parece inevitable?'):'David Hume';
 const words=rome?(f<275?['PAN','CIRCO']:f<605?['SUSTENTO','ESPECTÁCULO']:['ROMA ≠','PANEM']):ending?(f<272?['FUERZA','AUTORIDAD']:f<420?['PARECE','INEVITABLE']:['DEPENDE','DE NOSOTROS']):['AUTORIDAD','CREENCIAS'];
 const sub=rome?(f<275?'La expresión de la Roma antigua':f<605?'El desplazamiento de la participación política':'No es una equivalencia histórica'):ending?(f<272?'La fuerza no explica todo.':f<420?'Un orden aceptado como inevitable.':'El sistema depende de quienes lo sostienen.'):'Legitimidad o conveniencia para quienes ejercen y obedecen el poder.';
 const at=rome?(f<275?158:f<605?477:605):ending?(f<272?147:f<420?272:420):85;
 return <Canvas chapter={chapter} section={rome?'ROMA / ANALOGÍA':ending?'CONCLUSIÓN':'FILOSOFÍA'} tone={rome?'paper':ending?'red':'dark'} note={rome?'Interpretación de la Sátira X; no equipara Roma con Panem.':ending?'Lectura de Los juegos del hambre.':'Paráfrasis editorial, no cita textual.'}>
  <Head style={{fontFamily:serif,fontWeight:700,fontSize:56}}>{title}</Head>
  <Enter at={at} style={{...abs(48,348,624)}}><div style={{fontSize:rome?103:ending?86:91,fontWeight:900,letterSpacing:-4,lineHeight:.93}}>{words[0]}</div><div style={{height:6,width:150,background:rome?red:gold,margin:'37px 0'}}/><div style={{fontSize:rome?82:ending?76:82,fontWeight:900,lineHeight:.98,letterSpacing:-4,overflowWrap:'break-word',color:rome?red:gold}}>{words[1]}</div></Enter>
  <Enter at={at+18} style={{...abs(48,790,624),fontFamily:serif,fontSize:36,lineHeight:1.24}}>{sub}</Enter>
 </Canvas>;
}
export function CinematicPanemGraphic({id}:{id:string}){
 switch(id){
 case 'origen/fundacion':return <DistrictNetwork/>;
 case 'origen/tratado':return <DocumentProp/>;
 case 'origen/ritual':return <BroadcastFilm mode="ritual"/>;
 case 'economia/distribucion':return <ResourceNetwork/>;
 case 'fragmentacion/comunidades':return <Fragmentation/>;
 case 'teselas/edad':return <AgeLedger/>;
 case 'teselas/raciones':return <Rations/>;
 case 'teselas/katniss':return <TicketCase/>;
 case 'juegos/tributos':return <TributeGrid/>;
 case 'juegos/vencedor':return <Reward/>;
 case 'juegos/roma':return <Thought kind="rome"/>;
 case 'informacion/control':return <BroadcastFilm mode="control"/>;
 case 'informacion/edicion':return <BroadcastFilm mode="edition"/>;
 case 'informacion/hume':return <Thought kind="hume"/>;
 case 'informacion/opinion':return <BroadcastFilm mode="opinion"/>;
 case 'informacion/repeticion':return <BroadcastFilm mode="repeat"/>;
 case 'cierre/trabajo':return <ResourceNetwork closing/>;
 case 'cierre/inevitable':return <Thought kind="ending"/>;
 default:return hasNative(id)?<NativePanemGraphic id={id}/>:null;
 }
}
