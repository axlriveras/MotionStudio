import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevisionC} from './PanemEditorialOrigenC';
import plan from './editorial-economia-a-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/',base=root+'artwork/editorial/economia/',paperPath=root+'artwork/editorial/origen/papel.jpg';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Type:FC<{children:ReactNode;x?:number;y:number;size:number;p?:number;color?:string;font?:string}>=({children,x=54,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(x,y,666-x),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Header:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:light?ink:paper,textShadow:light?'none':'0 1px 6px #000'}}>{children}<div style={{height:1,background:light?red:gold,marginTop:11}}/></div>
</>;
const Foot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:light?ink:paper}}>{children}</div>;
const Photo:FC<{name:'tecnologia'|'carbon';zoom:number;position:string}>=({name,zoom,position})=><>
 <Img src={staticFile(base+name+'.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,scale:zoom,transformOrigin:position}}/>
 <AbsoluteFill style={{background:'linear-gradient(180deg,#1114144a,transparent 19%,transparent 55%,#111414f2 100%)'}}/>
</>;
const Tech:FC=()=>{
 const f=useCurrentFrame(),p=ease(f/18)*(1-ease((f-78)/18)),q=ease((f-96)/18)*(1-ease((f-151)/18)),r=ease((f-169)/16);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Photo name="tecnologia" zoom={1.012+.065*ease(f/236)} position="50% 39%"/>
  <Header>03 / PRODUCIR NO ES DISTRIBUIR</Header>
  <Type y={838} size={79} p={p}>LA ECONOMÍA</Type><Type y={921} size={83} p={p}>DE PANEM</Type>
  <Type y={838} size={84} p={q}>DISTRITOS</Type><Type y={927} size={68} p={q}>ESPECIALIZADOS</Type>
  <Type y={805} size={27} font={mono} color={gold} p={r}>DISTRITO 03</Type><Type y={852} size={77} p={r}>TECNOLOGÍA</Type>
  <div style={{...at(54,1008,260*ease((f-9)/23),6),background:red}}/>
  <Foot>TALLER / RECREACIÓN CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const Power:FC=()=> <g fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
 { [190,530].map(x=><path key={x} d={'M360 407L'+x+' 785'} strokeWidth={6}/>)}
 {[[490,275,445],[570,239,481],[655,203,517],[740,165,555]].map(([y,l,r])=><path key={y} d={'M'+l+' '+y+'L360 '+(y-50)+'L'+r+' '+y+'Z'} strokeWidth={3}/>)}
 {[[486,152],[561,202],[639,240]].map(([y,h])=><g key={y}><path d={'M'+(360-h)+' '+y+'H'+(360+h)} strokeWidth={5}/>{[360-h+12,360+h-12].map(x=><g key={x} stroke={red}><path d={'M'+x+' '+y+'v34'} strokeWidth={4}/><circle cx={x} cy={y+34} r={6} strokeWidth={2}/></g>)}</g>)}
 <path d="M151 786H569" strokeWidth={4}/><path d="M388 417L346 489H377L340 558" stroke={red} strokeWidth={7}/>
</g>;
const Rail:FC=()=> <g fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
 <path d="M106 742H614M106 769H614" strokeWidth={4}/>{Array.from({length:12},(_,i)=><path key={i} d={'M'+(120+i*44)+' 744l-12 25'} strokeWidth={2}/>)}
 <rect x={119} y={605} width={191} height={85} strokeWidth={4} fill="#cbc0a9"/><rect x={137} y={558} width={70} height={47} strokeWidth={4} fill="#cbc0a9"/><rect x={146} y={570} width={47} height={23} strokeWidth={3} fill="#5d655f"/><path d="M207 623H274L295 637V690" strokeWidth={3}/>
 <rect x={326} y={620} width={136} height={70} strokeWidth={4} fill="#cfc5b0"/><rect x={477} y={620} width={121} height={70} strokeWidth={4} fill="#cfc5b0"/>
 {[150,270,348,437,500,578].map(x=><g key={x}><circle cx={x} cy={703} r={21} fill={paper} strokeWidth={5}/><circle cx={x} cy={703} r={6} stroke={red} strokeWidth={2}/></g>)}
 {[310,462].map(x=><path key={x} d={'M'+x+' 675h16'} stroke={red} strokeWidth={4}/>)}
 {[343,366,389,412,435,494,517,540,563].map(x=><path key={x} d={'M'+x+' 626v57'} strokeWidth={2}/>)}
 <path d="M122 695H300" stroke={red} strokeWidth={3}/><path d="M157 544V517H224" strokeWidth={2}/>
</g>;
const Grain:FC=()=> <g fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
 {[[236,467,-36],[360,414,0],[483,467,36]].map(([x,top,lean])=><g key={x}>
  <path d={'M'+x+' 777L'+(x+lean*.35)+' 620L'+(x+lean)+' '+top} strokeWidth={4}/>
  {Array.from({length:6},(_,j)=>{const y=top+24+j*29,xx=x+lean*(777-y)/(777-top);return <g key={j}>{[-1,1].map(s=><path key={s} d={'M'+xx+' '+(y+19)+'L'+(xx+s*25)+' '+(y-7)+'L'+(xx+s*30)+' '+(y-17)+'L'+(xx+s*5)+' '+(y+2)+'Z'} strokeWidth={2}/>)}</g>;})}
  <path d={'M'+x+' 704L'+(x-52)+' 664L'+(x-79)+' 621L'+(x-25)+' 660Z'} stroke={red} strokeWidth={3}/>
  <path d={'M'+x+' 744L'+(x+61)+' 704L'+(x+87)+' 666L'+(x+26)+' 698Z'} strokeWidth={3}/>
 </g>)}
 {Array.from({length:5},(_,j)=><path key={j} d={'M'+(127+j*102)+' 803L'+(217+j*56)+' 782L'+(284+j*35)+' 763'} stroke="#757062" strokeWidth={2}/>)}
</g>;
const Sector:FC<{index:0|1|2}>=({index})=>{
 const f=useCurrentFrame(),p=ease((f+1)/12),num=['05','06','11'][index],name=['ENERGÍA','TRANSPORTE','AGRICULTURA'][index];
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Img src={staticFile(paperPath)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
  <Header light>03 / ESPECIALIZACIÓN PRODUCTIVA</Header>
  <Type y={134} size={32} font={mono} color={ink} p={p}>DISTRITO</Type><Type y={177} size={152} color={red} p={p}>{num}</Type>
  <div style={{...at(54,342,612*p,4),background:red}}/>
  <svg width={720} height={1280} viewBox="0 0 720 1280" style={{position:'absolute',inset:0,opacity:ease((f+1)/19),translate:'0 '+(7*(1-p))+'px'}}>
   <rect x={85} y={370} width={550} height={455} fill="none" stroke="#b5aa95"/>
   {[110,610].map(x=><path key={x} d={'M'+x+' 365v24M'+x+' 806v24'} stroke={red} strokeWidth={2}/>)}
   {index===0?<Power/>:index===1?<Rail/>:<Grain/>}
  </svg>
  <Type y={885} size={81} color={ink} p={ease((f+1)/14)}>{name}</Type>
  <Foot light>ESQUEMA EDITORIAL / SECTOR PRODUCTIVO</Foot>
 </AbsoluteFill>;
};
const Coal:FC=()=>{
 const k=useCurrentFrame(),p=ease(k/16)*(1-ease((k-158)/20)),q=ease((k-169)/22),y=1280-580*q,r=ease((k-175)/20),s=ease((k-226)/22);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Photo name="carbon" zoom={1.015+.083*ease(k/294)} position="56% 45%"/>
  <Header>03 / DISTRITO 12</Header>
  <Type y={827} size={27} color={gold} font={mono} p={p}>DISTRITO 12</Type><Type y={875} size={94} p={p}>CARBÓN</Type>
  <div style={{...at(54,988,245*ease((k-12)/23)*p,6),background:red}}/>
  <div style={{...at(0,y,720,580),overflow:'hidden',background:paper}}>
   <Img src={staticFile(paperPath)} style={{...at(0,-700,720,1280),objectFit:'cover'}}/>
   <div style={{...at(0,0,720,7),background:red}}/>
   <Type y={53} size={91} color={ink} p={r}>PRODUCIR</Type><div style={{...at(54,162,612*r,4),background:red}}/>
   <Type y={195} size={68} color={red} p={s}>NO ES DISTRIBUIR</Type>
  </div>
  <Foot light={q>.95}>RECREACIÓN CONCEPTUAL / ECONOMÍA DE PANEM</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialEconomiaADuration=plan.duration;
export const PanemEditorialEconomiaA:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[paperPath,base+'tecnologia.jpg',base+'carbon.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 03A. Importa primero 02A y después 03A.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 03A: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Economía / tecnología" from={0} durationInFrames={237}><Tech/></Sequence>
   <Sequence name="Distrito 05 / energía" from={237} durationInFrames={61}><Sector index={0}/></Sequence>
   <Sequence name="Distrito 06 / transporte" from={298} durationInFrames={74}><Sector index={1}/></Sequence>
   <Sequence name="Distrito 11 / agricultura" from={372} durationInFrames={58}><Sector index={2}/></Sequence>
   <Sequence name="Distrito 12 / carbón" from={430} durationInFrames={295}><Coal/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionEconomiaADuration=plan.from+plan.duration;
export const PanemEditorialRevisionEconomiaA:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura y origen aprobados" from={0} durationInFrames={plan.from}><PanemEditorialRevisionC/></Sequence>
 <Sequence name="Parte 03A" from={plan.from} durationInFrames={plan.duration}><PanemEditorialEconomiaA/></Sequence>
</AbsoluteFill>;
