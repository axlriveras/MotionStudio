import type {FC,ReactNode} from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from 'remotion';
import {NEP_LOGO_PATH,NEP_LOGO_RATIO} from '../../identity/BrandLogo';

export type MontageMode='ausencia'|'indicios'|'fecha'|'identidad'|'abrazo'|'pregunta'|'fiscalia'|'causa'|'incognita'|'lineas'|'consulado'|'estado'|'cierre-pregunta'|'cierre';
const W=720,H=1280;
const C={black:'#111310',ink:'#25231d',paper:'#dfd1af',cream:'#f0e5cd',red:'#b54c3b',gold:'#c5aa76',muted:'#a59a84'};
const serif='Georgia, Times New Roman, serif',mono='DejaVu Sans Mono, monospace',sans='Arial, DejaVu Sans, sans-serif';
const clamp=(p:number)=>Math.max(0,Math.min(1,p));
const smooth=(p:number)=>{p=clamp(p);return p*p*(3-2*p);};
const rand=(i:number)=>((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1;
const Text:FC<{x:number;y:number;children:string;size?:number;color?:string;weight?:number;anchor?:'start'|'middle'|'end';family?:string;spacing?:number}>=({x,y,children,size=28,color=C.cream,weight=400,anchor='start',family=sans,spacing=0})=><text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={anchor} fontFamily={family} letterSpacing={spacing}>{children}</text>;
const Label:FC<{x:number;y:number;children:string;color?:string;size?:number;anchor?:'start'|'middle'|'end'}>=({x,y,children,color=C.gold,size=14,anchor='start'})=><Text x={x} y={y} size={size} color={color} family={mono} spacing={.7} anchor={anchor}>{children}</Text>;
const Head:FC<{x:number;y:number;children:string;size?:number;color?:string;anchor?:'start'|'middle'|'end'}>=({x,y,children,size=54,color=C.cream,anchor='start'})=><Text x={x} y={y} size={size} color={color} weight={700} family={serif} anchor={anchor}>{children}</Text>;
const Sheet:FC<{x:number;y:number;w:number;h:number;angle?:number;opacity?:number;color?:string;children:ReactNode}>=({x,y,w,h,angle=0,opacity=1,color=C.paper,children})=><g opacity={opacity} transform={'translate('+x+' '+y+') rotate('+angle+' '+w/2+' '+h/2+')'}>
 <rect x="9" y="13" width={w} height={h} rx="2" fill="#080806" opacity=".72" filter="url(#shadow)"/>
 <path d={'M0 1L'+(w-13)+' 0L'+w+' 11L'+(w-2)+' '+(h-4)+'L9 '+h+'L0 '+(h-11)+'Z'} fill={color}/>
 <rect width={w-1} height={h-1} fill="url(#paper-grain)" opacity=".78"/>
 <path d={'M5 '+(h-8)+'L'+(w-18)+' '+(h-3)+'L'+(w-2)+' '+(h-14)} stroke="#94815b" strokeOpacity=".35" fill="none"/>
 {children}
</g>;
const Rule:FC<{x?:number;y:number;w:number;color?:string;opacity?:number}>=({x=0,y,w,color=C.ink,opacity=.35})=><path d={'M'+x+' '+y+'h'+w} stroke={color} strokeOpacity={opacity} strokeWidth="1"/>;
const Tape:FC<{x:number;y:number;angle?:number;width?:number}>=({x,y,angle=0,width=85})=><g transform={'translate('+x+' '+y+') rotate('+angle+')'}><path d={'M0 0L'+width+' 2L'+(width-3)+' 29L-3 27L1 17L-1 10Z'} fill="#d7b67a" opacity=".55"/><path d={'M3 5H'+(width-5)+'M3 23H'+(width-5)} stroke="#fff0ce" opacity=".22" strokeWidth="1"/></g>;
const Clip:FC<{x:number;y:number;angle?:number}>=({x,y,angle=0})=><g transform={'translate('+x+' '+y+') rotate('+angle+')'}><path d="M0 37V5Q0 -3 9 -3Q18 -3 18 5V28Q18 34 12 34Q7 34 7 28V6" fill="none" stroke="#1a160e" strokeWidth="4" opacity=".7" transform="translate(2 4)"/><path d="M0 37V5Q0 -3 9 -3Q18 -3 18 5V28Q18 34 12 34Q7 34 7 28V6" fill="none" stroke="#ac9e80" strokeWidth="2.5"/></g>;
const Pen:FC<{x:number;y:number;angle:number}>=({x,y,angle})=><g transform={'translate('+x+' '+y+') rotate('+angle+')'}><rect x="-3" y="6" width="16" height="224" rx="6" fill="#070806" opacity=".7" filter="url(#shadow)"/><rect width="12" height="190" rx="5" fill="url(#pen)"/><rect y="22" width="12" height="6" fill="#b2a07a"/><rect x="3" y="6" width="4" height="53" rx="2" fill="#af9e76"/><path d="M0 188H12L7 216L5 216Z" fill="#ae9a6d"/><path d="M5 214H7L6 221Z" fill="#1b1a17"/></g>;
const Backdrop:FC<{warm?:boolean;desk?:boolean}>=({warm=false,desk=false})=><>
 <rect width={W} height={H} fill={desk?'url(#desk)':warm?'url(#warm)': 'url(#cold)'}/>
 <rect width={W} height={H} fill="url(#grain)" opacity=".36"/>
 {desk&&<g opacity=".18">{Array.from({length:32},(_,i)=><path key={i} d={'M0 '+(i*43+rand(i+220)*11)+'Q350 '+(i*43+20)+' 720 '+(i*43-4)} stroke="#887252" strokeWidth={.5+rand(i+78)*1.2} fill="none"/>)}</g>}
</>;
const Source:FC<{text:string;dark?:boolean}>=({text,dark=false})=><Label x={52} y={1125} size={13} color={dark?'#aa9471':C.muted}>{text}</Label>;
const Tag:FC<{text:string}>=({text})=><g><rect x="52" y="116" width="34" height="3" fill={C.red}/><Label x={98} y={124}>{text}</Label></g>;
const Reveal:FC<{p:number;delay?:number;children:ReactNode;dy?:number}>=({p,delay=0,children,dy=12})=>{const q=smooth((p-delay)*4);return <g opacity={q} transform={'translate(0 '+((1-q)*dy)+')'}>{children}</g>;};

// Restrained pause between investigation inserts: the marks express reported absence,
// not individually established dates or the time of death.
const Absence:FC<{p:number}>=({p})=><>
 <Backdrop/>
 <g transform={'translate(0 '+(12-16*p)+')'}>
  <Label x={360} y={367} anchor="middle" size={16}>SEGÚN LOS VECINOS</Label>
  <g opacity={smooth(p*4)}>
   <Head x={360} y={463} size={37} anchor="middle" color={C.muted}>Casi</Head>
   <Head x={360} y={622} size={147} anchor="middle">12</Head>
   <Head x={360} y={688} size={49} anchor="middle">días</Head>
  </g>
  <g transform="translate(116 770)">
   {Array.from({length:12},(_,i)=><path key={i} d={'M'+(i*43)+' 26l'+(9+(i%3)*2)+' -31'} fill="none" stroke={C.gold} strokeWidth="3" strokeLinecap="round" opacity={smooth((p-.09-i*.04)*6)*.76}/>)}
  </g>
  <Text x={360} y={872} anchor="middle" size={25} color={C.muted}>sin volver a verlos.</Text>
  <Label x={360} y={965} anchor="middle" size={13}>NO ES UNA FECHA DE FALLECIMIENTO</Label>
 </g>
 <Source text="Referencia vecinal publicada · noviembre de 2026"/>
</>;
const ReportedClues:FC<{p:number}>=({p})=><>
 <Backdrop warm desk/>
 <Tag text="INDICIOS INFORMADOS"/>
 <g transform={'translate('+(12-20*p)+' 0) rotate(-3 360 640)'}>
  <Sheet x={65} y={287} w={595} h={652} angle={1} color="#e1d8c5">
   <Label x={24} y={41} size={13} color="#804b3c">RESUMEN EDITORIAL · DECLARACIONES PÚBLICAS</Label>
   <Rule x={24} y={64} w={547}/>
   <Head x={24} y={143} size={41} color={C.ink}>Dentro de la vivienda</Head>
   {['Documentos y pertenencias','Sin saqueo evidente','Sin ingreso forzado'].map((v,i)=><g key={v} opacity={smooth((p-i*.15)*4)}>
    <rect x="26" y={204+i*98} width="17" height="17" fill="none" stroke="#9d5745" strokeWidth="1.5"/>
    <Text x={61} y={226+i*98} color={C.ink} size={27} weight={i===0?400:700}>{v}</Text>
    <Rule x={24} y={253+i*98} w={547}/>
   </g>)}
   <Label x={24} y={558} size={12} color="#6b5a42">NO ES UN ACTA NI UNA PRUEBA DEL CASO.</Label>
  </Sheet>
  <Tape x={485} y={276} angle={6} width={95}/><Clip x={600} y={287} angle={10}/>
 </g>
 <Source text="Sentido Común · 10 nov 2026"/>
</>;
const CalendarDate:FC<{p:number}>=({p})=><>
 <Backdrop warm desk/>
 <Tag text="FECHA DEL HALLAZGO"/>
 <g transform={'translate(0 '+(30-40*p)+') rotate('+(-3+1.5*p)+' 360 650)'}>
  <Sheet x={64} y={283} w={595} h={681} angle={3} color="#a69471"><Rule x={23} y={61} w={549}/></Sheet>
  <Sheet x={57} y={268} w={601} h={680} angle={-2} color="#e5d6b6">
   <Label x={25} y={37} size={13} color="#8f4235">CRONOLOGÍA EDITORIAL · 2026</Label>
   <Head x={25} y={117} size={51} color={C.ink}>NOVIEMBRE</Head>
   <Rule x={25} y={143} w={550} opacity={.7}/>
   {['D','L','M','M','J','V','S'].map((v,i)=><Text key={i} x={64+i*79} y={183} size={20} color="#7b6749" weight={700} anchor="middle">{v}</Text>)}
   {Array.from({length:30},(_,i)=>{
    const day=i+1,col=i%7,row=Math.floor(i/7),x=64+col*79,y=246+row*66;
    return <g key={day}>
     <rect x={x-33} y={y-43} width="66" height="58" fill={day===4?'#b4523e':'#cabb98'} fillOpacity={day===4?.22:.17} stroke="#7d6d50" strokeOpacity=".18"/>
     <Text x={x} y={y-4} size={day===4?34:24} weight={day===4?700:400} color={day===4?'#92382c':C.ink} anchor="middle">{String(day)}</Text>
     {day===4&&<ellipse cx={x} cy={y-15} rx="31" ry="27" fill="none" stroke="#993b2d" strokeWidth="2.5" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth(p*2.6)}/>}
    </g>;
   })}
   <Rule x={25} y={535} w={550}/>
   <Text x={25} y={590} size={26} weight={700} color={C.ink}>Lomas del Encanto</Text>
   <Text x={25} y={626} size={22} color={C.ink}>Tepic, Nayarit</Text>
  </Sheet>
  <Clip x={597} y={260} angle={12}/>
 </g>
 <Source text="Reportes del 4 de noviembre de 2026"/>
</>;
const Identity:FC<{p:number}>=({p})=><>
 <Backdrop warm desk/>
 <g transform={'translate(0 '+(15-25*p)+') rotate('+(-.8+p*.8)+' 360 650)'}>
  <Sheet x={92} y={286} w={536} h={604} angle={5} color="#927e55"><Label x={22} y={30} color="#443c2b">CARPETA EDITORIAL</Label><Rule x={20} y={50} w={486}/></Sheet>
  <Sheet x={57} y={320} w={586} h={560} angle={-3} color="#c2b493">
   <Label x={24} y={35} color="#6c4b34">DATOS PUBLICADOS · 05 NOV 2026</Label>
   <Rule x={24} y={52} w={538}/>
  </Sheet>
  <Reveal p={p} delay={0} dy={18}>
  <Sheet x={72} y={392} w={565} h={205} angle={-4} color="#e0d2b2">
   <Label x={22} y={33} color="#8e4235" size={13}>01 / NOMBRE Y EDAD INFORMADOS</Label>
   <Head x={22} y={110} size={65} color={C.ink}>Jürgen</Head>
   <Text x={23} y={162} size={30} color={C.ink} weight={700}>70 años</Text><Rule x={230} y={152} w={290}/>
  </Sheet><Clip x={580} y={377} angle={13}/>
  </Reveal>
  <Reveal p={p} delay={.20} dy={20}>
  <Sheet x={102} y={633} w={552} h={205} angle={3} color="#e8dabb">
   <Label x={22} y={33} color="#8e4235" size={13}>02 / NOMBRE Y EDAD INFORMADOS</Label>
   <Head x={22} y={110} size={65} color={C.ink}>Brigitte</Head>
   <Text x={23} y={162} size={30} color={C.ink} weight={700}>64 años</Text><Rule x={230} y={152} w={274}/>
  </Sheet><Tape x={116} y={623} angle={-7}/>
  </Reveal>
  <Pen x={633} y={905} angle={-50}/>
 </g>
 <Tag text="LAS DOS PERSONAS"/>
 <Text x={52} y={235} size={44} color={C.cream} weight={700}>De origen alemán</Text>
 <Label x={52} y={1040} size={14}>FICHAS EDITORIALES · SIN RETRATOS INVENTADOS</Label>
 <Source text="La Jornada · 5 nov 2026"/>
</>;
const Embrace:FC<{p:number}>=({p})=><>
 <Backdrop warm/>
 <g transform={'translate('+(35-65*p)+' '+(17-26*p)+') rotate(-8 360 640)'}>
  <Sheet x={-125} y={296} w={815} h={679} angle={0} color="#bfb08c">
   <Label x={188} y={75} size={15} color="#834233">04 DE NOVIEMBRE · DATO REPORTADO</Label>
   <Rule x={188} y={95} w={540} color="#806b4d"/>
   <Head x={188} y={246} size={74} color={C.ink}>Sin vida</Head>
   <Head x={188} y={350} size={69} color={C.ink}>y abrazados.</Head>
   <path d="M190 365Q376 379 607 365" stroke="#963d31" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth((p-.22)*3)} fill="none"/>
   <Rule x={188} y={430} w={490}/><Rule x={188} y={454} w={434}/><Rule x={188} y={478} w={470}/>
   <Label x={188} y={550} size={13} color="#5f543e">RESUMEN EDITORIAL DEL HALLAZGO</Label>
  </Sheet>
 </g>
 <Tag text="EL HALLAZGO"/>
 <Source text="Nayarit.tv · 4 nov 2026"/>
</>;
const Press:FC<{p:number}>=({p})=><>
 <Backdrop warm desk/>
 <g transform={'translate('+(20-33*p)+' 0) scale('+(1.01+.035*p)+')'}>
  <Sheet x={67} y={263} w={596} h={700} angle={-4} color="#d2c3a1">
   <Label x={28} y={34} color="#704b32" size={13}>ARCHIVO DE PRENSA · RESUMEN EDITORIAL</Label>
   <Rule x={27} y={53} w={540} opacity={.65}/>
   <Head x={27} y={126} size={50} color={C.ink}>La Fiscalía</Head>
   <Head x={27} y={183} size={45} color={C.ink}>informa avances</Head>
   <Label x={28} y={228} size={16} color="#983b2f">09–10 NOVIEMBRE 2026</Label>
   <Rule x={27} y={247} w={540} opacity={.75}/>
   <g opacity={smooth((p-.10)*4)}>
    <Text x={28} y={300} size={25} weight={700} color={C.ink}>Peritajes especializados</Text>
    <Text x={28} y={335} size={25} weight={700} color={C.ink}>para esclarecer el caso.</Text>
    <rect x="27" y="362" width={466*smooth((p-.18)*3)} height="29" fill="#bda15d" opacity=".43"/>
    <Text x={28} y={385} size={21} color={C.ink}>Se informa una causa de muerte.</Text>
    <Rule x={28} y={424} w={538}/>
    <Label x={28} y={462} size={13} color="#6b5139">FUENTES CONSULTADAS</Label>
    <Text x={28} y={502} size={23} color={C.ink}>Reporteros MX · 9 nov</Text>
    <Text x={28} y={536} size={23} color={C.ink}>Sentido Común · 10 nov</Text>
    <Rule x={28} y={565} w={538}/>
    <Label x={28} y={605} size={12} color="#63563e">NO ES UNA COPIA DE UN DOCUMENTO OFICIAL.</Label>
   </g>
  </Sheet>
  <Tape x={300} y={247} angle={7} width={105}/><Clip x={613} y={265} angle={17}/>
 </g>
 <Tag text="DECLARACIONES PÚBLICAS"/>
 <Label x={52} y={1070} size={14}>RESUMEN DE LAS NOTAS, NO CITA TEXTUAL</Label>
</>;
const Cause:FC<{p:number}>=({p})=><>
 <Backdrop/>
 <g opacity={.5}>
  <path d="M-100 326L760 184L760 345L-100 504Z" fill="#9a9a75" opacity=".07"/>
  <path d="M-100 880L760 735L760 807L-100 948Z" fill="#b2a072" opacity=".045"/>
 </g>
 <Tag text="CAUSA INFORMADA"/>
 <g transform={'translate(0 '+(15-15*smooth(p*2)-8*p)+') translate(360 615) scale('+(1+.027*p)+') translate(-360 -615)'}>
  <Label x={360} y={480} anchor="middle" size={16}>SEGÚN DECLARACIONES DE FISCALÍA</Label>
  <Head x={360} y={615} anchor="middle" size={61}>INTOXICACIÓN</Head>
  <path d="M102 647H618" stroke={C.red} strokeWidth="3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth(p*2)} />
  <Text x={360} y={707} anchor="middle" size={24} color={C.muted}>Causa de muerte reportada</Text>
 </g>
 <Source text="Sentido Común · 10 nov 2026"/>
</>;
const Circumstances:FC<{p:number}>=({p})=><>
 <Backdrop/>
 <Tag text="LA INCÓGNITA"/>
 <g transform={'translate(0 '+(-12*p)+')'}>
  <Label x={52} y={312} size={14}>01 / CAUSA</Label>
  <Head x={52} y={409} size={64}>Qué ocurrió</Head>
  <Text x={52} y={457} size={27} color={C.muted}>Intoxicación, según Fiscalía.</Text>
  <Rule x={52} y={520} w={616} color={C.gold} opacity={.35}/>
  <g opacity={smooth((p-.08)*3.7)}><Label x={52} y={608}>02 / CIRCUNSTANCIAS</Label>
   <Head x={52} y={716} size={72}>¿Cómo?</Head>
   <Text x={52} y={768} size={26} color={C.cream}>Una causa no determina</Text>
   <Text x={52} y={804} size={26} color={C.cream}>por sí sola las circunstancias.</Text>
   <path d="M53 833H476" stroke={C.red} strokeWidth="3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth((p-.2)*3)}/>
  </g>
 </g>
 <Source text="Sentido Común · 10 nov 2026"/>
</>;
const Hypotheses:FC<{p:number}>=({p})=><>
 <Backdrop warm/>
 <Tag text="DOS LÍNEAS REPORTADAS"/>
 <Label x={360} y={308} anchor="middle" size={15}>CIRCUNSTANCIAS DE LA MUERTE</Label>
 <g transform={'translate(0 '+(13-24*p)+')'}>
  <Sheet x={191} y={354} w={338} h={125} angle={0} color="#c8b693">
   <Label x={169} y={37} color="#75533b" anchor="middle">INVESTIGACIÓN</Label>
   <Head x={169} y={85} size={35} color={C.ink} anchor="middle">¿Qué sucedió?</Head>
  </Sheet>
  <g opacity={smooth(p*3)} strokeLinecap="round" fill="none">
   <path d="M360 480V556L190 619M360 556L530 619" stroke="#080604" strokeWidth="7" transform="translate(3 4)" opacity=".6"/>
   <path d="M360 480V556L190 619M360 556L530 619" stroke="#9e3b2f" strokeWidth="3.5"/>
   <circle cx="360" cy="556" r="6" fill="#c18360"/>
  </g>
  {['Suicidio','Homicidio'].map((v,i)=><g key={v} opacity={smooth((p-.08)*4)}><Sheet x={52+i*340} y={625} w={276} h={166} angle={i===0?-2:2} color="#d9c9a7">
   <Label x={138} y={36} size={13} color="#804237" anchor="middle">{'LÍNEA 0'+(i+1)}</Label>
   <Head x={138} y={100} size={37} color={C.ink} anchor="middle">{v}</Head>
  </Sheet></g>)}
 </g>
 <Text x={360} y={918} anchor="middle" size={23} color={C.cream}>Sin atribuir responsabilidades.</Text>
 <Source text="Reporteros MX · 9 nov 2026"/>
</>;
const Consular:FC<{p:number}>=({p})=><>
 <Backdrop warm desk/>
 <Tag text="SEGUIMIENTO DEL CASO"/>
 <g transform={'translate(0 '+(28-38*p)+') rotate(-2 360 660)'}>
  <Sheet x={82} y={392} w={566} h={438} angle={6} color="#9b8254">
    <path d="M0 0L283 230L566 0M0 438L216 236M566 438L350 236" fill="none" stroke="#6d5834" strokeWidth="2" opacity=".68"/>
  </Sheet>
  <Sheet x={62} y={326} w={581} h={535} angle={-4} color="#dfd0aa">
    <Label x={25} y={42} color="#854337">SEGUIMIENTO EDITORIAL</Label><Rule x={25} y={62} w={530}/>
    <Head x={25} y={138} size={58} color={C.ink}>10 NOV 2026</Head>
    <Rule x={25} y={163} w={530}/>
    <Text x={25} y={226} size={26} color={C.ink} weight={700}>Cuerpos no reclamados</Text>
    <Text x={25} y={264} size={23} color={C.ink}>hasta esa fecha, según Fiscalía.</Text>
    <g opacity={smooth((p-.15)*3)}><Rule x={25} y={307} w={530}/>
    <Label x={25} y={347} color="#8f4538">CONTACTO CONSULAR</Label>
    <Text x={25} y={391} color={C.ink} size={23}>Se informó comunicación con</Text>
    <Text x={25} y={425} color={C.ink} size={23}>la representación alemana.</Text></g>
    <Label x={25} y={495} size={12} color="#6a5b40">RESUMEN EDITORIAL · NO OFICIO REAL</Label>
  </Sheet>
  <Clip x={585} y={312} angle={9}/>
 </g>
 <Source text="Sentido Común · 10 nov 2026"/>
</>;
const Status:FC<{p:number}>=({p})=><>
 <Backdrop/>
 <Tag text="CRONOLOGÍA PÚBLICA"/>
 <path d="M92 290V945" stroke="#756f59" strokeOpacity=".65" strokeWidth="2"/>
 <path d="M92 690V945" stroke="#b3503c" strokeDasharray="7 9" strokeWidth="2.5"/>
 {[
  {y:346,date:'04 NOV',title:'El hallazgo',detail:'Reporte inicial en Tepic.'},
  {y:565,date:'09–10 NOV',title:'Fiscalía informa',detail:'Causa y líneas de investigación.'},
  {y:836,date:'07 DIC',title:'Corte editorial',detail:'Sin resolución pública localizada.'}
 ].map((v,i)=><g key={v.date} opacity={smooth((p-i*.16)*4)}>
  <circle cx="92" cy={v.y-10} r="11" fill="#161a15" stroke={i===2?C.red:C.gold} strokeWidth="2.5"/>
  <Label x={133} y={v.y-40} size={17}>{v.date+' 2026'}</Label>
  <Head x={133} y={v.y+12} size={42}>{v.title}</Head>
  <Text x={133} y={v.y+51} size={22} color={C.muted}>{v.detail}</Text>
 </g>)}
 <Source text="Consulta editorial · 7 dic 2026"/>
</>;
const Question:FC<{p:number;closing?:boolean}>=({p,closing=false})=><>
 <Backdrop/>
 <g opacity={.5+.3*p}><ellipse cx={330+40*p} cy={610-35*p} rx="410" ry="530" fill="url(#question-light)"/></g>
 <g opacity={smooth(p*4)} transform={'translate(360 585) scale('+(1+.035*p)+') translate(-360 -585)'}>
  {closing?<><Label x={360} y={453} anchor="middle">AÚN SIN RESPUESTA PÚBLICA DEFINITIVA</Label><Head x={360} y={555} size={58} anchor="middle">El misterio</Head><Head x={360} y={625} size={58} anchor="middle">permanece.</Head><path d="M230 666H490" stroke={C.red} strokeWidth="2" opacity=".8"/><Label x={360} y={735} size={15} anchor="middle">CORTE EDITORIAL · 07 DIC 2026</Label></>:<><Label x={360} y={432} anchor="middle">DENTRO DE AQUELLA CASA</Label><Head x={360} y={580} anchor="middle" size={65}>¿Qué ocurrió?</Head><path d="M210 621H510" stroke={C.red} strokeWidth="2" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth(p*2)}/></>}
 </g>
</>;
const End:FC<{p:number}>=({p})=><>
 <Backdrop/>
 <g opacity={smooth(p*2.8)}>
  <Label x={360} y={390} anchor="middle" size={17}>EXPEDIENTE 001</Label>
  <Head x={360} y={465} anchor="middle" size={54}>EL ÚLTIMO</Head>
  <Head x={360} y={531} anchor="middle" size={70}>ABRAZO</Head>
  <path d="M244 576H476" stroke={C.red} strokeWidth="2.5"/>
 </g>
 <g opacity={smooth((p-.12)*3)}>
  <foreignObject x="200" y="663" width="320" height={320/NEP_LOGO_RATIO}><Img src={staticFile(NEP_LOGO_PATH)} alt="Nayarit en Punto" style={{width:'100%',height:'100%',display:'block',objectFit:'contain',filter:'brightness(0) invert(1)'}}/></foreignObject>
  <Label x={360} y={926} size={13} anchor="middle">UN EXPEDIENTE DE NAYARIT EN PUNTO</Label>
 </g>
</>;
export const CaseMontage:FC<{mode:MontageMode;duration:number;guide?:boolean}>=({mode,duration,guide})=>{
 const f=useCurrentFrame(),p=clamp(f/Math.max(1,duration-1));
 const content=mode==='ausencia'?<Absence p={p}/>:mode==='indicios'?<ReportedClues p={p}/>:mode==='fecha'?<CalendarDate p={p}/>:mode==='identidad'?<Identity p={p}/>:mode==='abrazo'?<Embrace p={p}/>:mode==='pregunta'?<Question p={p}/>:mode==='fiscalia'?<Press p={p}/>:mode==='causa'?<Cause p={p}/>:mode==='incognita'?<Circumstances p={p}/>:mode==='lineas'?<Hypotheses p={p}/>:mode==='consulado'?<Consular p={p}/>:mode==='estado'?<Status p={p}/>:mode==='cierre-pregunta'?<Question p={p} closing/>:<End p={p}/>;
 return <AbsoluteFill style={{background:C.black}}><svg viewBox="0 0 720 1280" width="100%" height="100%">
 <defs>
  <radialGradient id="warm" cx=".45" cy=".43" r=".75"><stop stopColor="#453b29"/><stop offset=".65" stopColor="#24241b"/><stop offset="1" stopColor="#0c0e0d"/></radialGradient>
  <radialGradient id="cold" cx=".47" cy=".45" r=".72"><stop stopColor="#27342d"/><stop offset=".65" stopColor="#151c19"/><stop offset="1" stopColor="#090c0c"/></radialGradient>
  <radialGradient id="desk" cx=".45" cy=".41" r=".76"><stop stopColor="#5c4830"/><stop offset=".6" stopColor="#32281e"/><stop offset="1" stopColor="#141511"/></radialGradient>
  <radialGradient id="question-light"><stop stopColor="#67735b" stopOpacity=".22"/><stop offset="1" stopColor="#070909" stopOpacity="0"/></radialGradient>
  <linearGradient id="pen" x1="0" x2="1" y1="0" y2="0"><stop stopColor="#121610"/><stop offset=".38" stopColor="#424337"/><stop offset="1" stopColor="#171b13"/></linearGradient>
  <pattern id="grain" width="121" height="107" patternUnits="userSpaceOnUse">{Array.from({length:123},(_,i)=><circle key={i} cx={rand(i+124)*121} cy={rand(i+832)*107} r={.25+rand(i+393)*.9} fill={i%3?'#c3b99a':'#030504'} opacity={.06+rand(i+42)*.17}/>)}</pattern>
  <pattern id="paper-grain" width="89" height="73" patternUnits="userSpaceOnUse">{Array.from({length:83},(_,i)=><path key={i} d={'M'+rand(i+220)*89+' '+rand(i+442)*73+'h'+(1+rand(i+178)*3)} stroke={i%3?'#796c49':'#fff2d0'} strokeWidth=".6" opacity=".19"/>)}</pattern>
  <filter id="shadow" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="vignette"><stop offset=".44" stopColor="#050605" stopOpacity="0"/><stop offset="1" stopColor="#050605" stopOpacity=".68"/></radialGradient>
 </defs>
 {content}
 <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none"/>
 {guide&&<Label x={360} y={1223} size={12} anchor="middle">LOCUCIÓN GUÍA · NO PUBLICAR</Label>}
 </svg></AbsoluteFill>;
};
