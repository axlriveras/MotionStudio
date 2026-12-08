// Original deterministic artwork; 540x960 SVG viewBox, 30 FPS.
// native3D omits the vector proxy for the two ThreeCanvas shots.
const ink = '#151416', paper = '#F2EFE8', orange = '#F45A3B', red = '#B83923';
const clamp = (v:number) => Math.min(1,Math.max(0,v));
const p = (f:number,a:number,b:number) => clamp((f-a)/Math.max(1,b-a));
const ease = (t:number) => 1-(1-clamp(t))**3;
const smooth = (t:number) => {const q=clamp(t);return q*q*(3-2*q);};
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
const font = 'Arial,Helvetica,sans-serif';
const serif = 'Georgia,Times New Roman,serif';

const tx=(x:number,y:number,s:string,size:number,fill:string,weight=700,extra='') =>
  '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="'+font+'" font-size="'+size+'" font-weight="'+weight+'" '+extra+'>'+s+'</text>';
const italic=(x:number,y:number,s:string,size:number,fill:string,extra='') =>
  '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="'+serif+'" font-size="'+size+'" font-style="italic" '+extra+'>'+s+'</text>';
const line=(x1:number,y1:number,x2:number,y2:number,stroke:string,w=1,extra='') =>
  '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" '+extra+'/>';
const circle=(x:number,y:number,r:number,fill:string,extra='') =>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const rect=(x:number,y:number,w:number,h:number,fill:string,extra='') =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
const reveal=(content:string,q:number,dy=30) =>
  '<g opacity="'+q+'" transform="translate(0 '+((1-q)*dy)+')">'+content+'</g>';

function chrome(n:number,name:string,light:boolean,f:number) {
  const fg=light?ink:paper, subtle=light?'#817970':'#918680';
  return tx(48,115,'MOTIONSTUDIO / LAB',12,fg,700,'letter-spacing="1.2"')
   +tx(492,115,'0'+n+' / 06',12,light?red:orange,700,'text-anchor="end" letter-spacing="1"')
   +line(48,132,492,132,subtle,0.65,'opacity=".45"')
   +line(48,824,492,824,subtle,0.65,'opacity=".55"')
   +rect(48,824,444*clamp(f/149),2,light?red:orange)
   +tx(48,846,name,11,subtle,700,'letter-spacing="1.15"')
   +tx(492,846,'30 FPS',11,subtle,400,'text-anchor="end" letter-spacing="1"');
}

function background(light:boolean) {
  return rect(0,0,540,960,light?'url(#paper)':'url(#night)');
}
function openShot(f:number) {
  const q=ease(p(f,8,30)), r=ease(p(f,20,41)), t=ease(p(f,35,52));
  const w=smooth(p(f,74,93));
  return background(false)+chrome(1,'TIPOGRAFÍA CINÉTICA',false,f)
    +rect(48,334,56*q,3,orange)
    +reveal(tx(48,420,'MOTION.',88,paper,900,'letter-spacing="-5"'),q)
    +reveal(italic(48,497,'Con intención.',45,orange,'letter-spacing="-1.8"'),r)
    +reveal(tx(50,550,'Diseño, ritmo y significado.',18,paper,400),t)
    +'<g clip-path="url(#wipe)">'+background(true)+chrome(1,'TIPOGRAFÍA CINÉTICA',true,f)
    +rect(48,334,56,3,red)
    +reveal(tx(48,418,'No es mover.',59,ink,900,'letter-spacing="-3"'),ease(p(f,81,100)))
    +reveal(italic(48,492,'Es comunicar.',56,red,'letter-spacing="-2"'),ease(p(f,93,113)))
    +reveal(tx(50,550,'Cada gesto tiene un propósito.',18,ink,400),ease(p(f,108,124)))
    +'</g><defs><clipPath id="wipe">'+rect(0,960*(1-w),540,960*w,'white')+'</clipPath></defs>';
}

export function ballPose(f:number) {
  // Three analytic descending arcs with anticipation and a grounded resting pose.
  const t=clamp((f-12)/105)*3;
  const hop=Math.min(2,Math.floor(t)), u=t-hop, heights=[205,110,48];
  const h=heights[hop]*4*u*(1-u);
  const contact=0.22*Math.max(0,1-Math.min(u,1-u)*10)*(1-hop*.23);
  const squash=f<12?0.22*smooth(p(f,4,12)):f>=117?0.22*(1-2*.23)*(1-smooth(p(f,117,124))):contact;
  const sx=1+squash,sy=1-squash;
  return {x:mix(95,445,clamp(t/3)),y:607-35*sy-h,sx,sy};
}
function physicsShot(f:number) {
  const b=ballPose(f), appear=ease(p(f,0,15));
  let trails='';
  for(let j=6;j>=1;j--) {
    const v=ballPose(Math.max(12,f-j*.65));
    trails+=circle(v.x,v.y,35,'url(#ball)','opacity="'+(f>14&&f<117?0.06*(7-j):0)+'" transform="translate('+v.x+' '+v.y+') scale('+v.sx+' '+v.sy+') translate('+(-v.x)+' '+(-v.y)+')"');
  }
  return background(true)+chrome(2,'FÍSICA / INERCIA',true,f)
    +reveal(tx(48,258,'Peso.',81,ink,900,'letter-spacing="-5"'),appear)
    +reveal(italic(51,319,'y ritmo.',54,red),ease(p(f,9,28)))
    +line(48,607,492,607,'#AA9E93',1)
    +'<ellipse cx="'+b.x+'" cy="609" rx="'+(28+(607-b.y)*.055)+'" ry="7" fill="#6B4434" opacity="'+(0.26-(607-b.y)*.0007)+'"/>'
    +trails+circle(b.x,b.y,35,'url(#ball)','transform="translate('+b.x+' '+b.y+') scale('+b.sx+' '+b.sy+') translate('+(-b.x)+' '+(-b.y)+')"')
    +tx(48,683,'ANTICIPACIÓN',10,'#74675E',700,'letter-spacing="1"')
    +tx(492,683,'REPOSO',10,'#74675E',700,'text-anchor="end" letter-spacing="1"')
    +line(48,707,492,707,'#D1C6BA')
    +rect(48,705,444*clamp((f-12)/105),4,red)
    +circle(48+444*clamp((f-12)/105),707,5,red)
    +reveal(tx(48,750,'El movimiento tiene consecuencias.',16,ink,400),ease(p(f,110,128)));
}

type Point = [number,number,number];
function knot(a:number):Point {
  return [(1+.40*Math.cos(3*a))*Math.cos(2*a),(1+.40*Math.cos(3*a))*Math.sin(2*a),.52*Math.sin(3*a)];
}
function knotProxy(f:number) {
  const angle=.55+f/149*1.8, cs=Math.cos(angle),sn=Math.sin(angle);
  const project=(a:number) => {
    const [x,y,z]=knot(a), X=cs*x+sn*z,Z=-sn*x+cs*z;
    return {x:270+X*111,y:470+(y*.88+Z*.25)*111,z:Z};
  };
  const segs=Array.from({length:144},(_,i)=>{
    const a=project(i*Math.PI/72),b=project((i+1)*Math.PI/72);
    return {a,b,z:(a.z+b.z)/2};
  }).sort((a,b)=>a.z-b.z);
  return segs.map(({a,b,z})=>{
    const c=clamp((z+1.6)/3.2), hue=28-15*c, l=22+37*c;
    return line(a.x,a.y,b.x,b.y,'hsl('+hue+', '+(55+30*c)+'%, '+l+'%)',27+5*c,'stroke-linecap="round"')
      +line(a.x-3,a.y-5,b.x-3,b.y-5,'#FFD5A4',2,'stroke-linecap="round" opacity="'+(.12+c*.4)+'"');
  }).join('');
}
function depthShot(f:number,native3D:boolean) {
  return background(false)+chrome(3,'GEOMETRÍA / 3D',false,f)
    +reveal(tx(48,253,'Profundidad.',64,paper,900,'letter-spacing="-4"'),ease(p(f,1,20)))
    +reveal(italic(51,302,'La luz da forma.',29,orange),ease(p(f,12,32)))
    +circle(270,470,188,'none','stroke="#79534A" stroke-width=".65" opacity=".55"')
    +line(73,470,102,470,'#97706A',1)+line(438,470,467,470,'#97706A',1)
    +(native3D?'':knotProxy(f))
    +'<ellipse cx="270" cy="649" rx="135" ry="11" fill="#050506" opacity=".65"/>'
    +tx(48,726,'MATERIA',11,'#B0A29B',700,'letter-spacing="1.1"')
    +tx(492,726,'LUZ / PERSPECTIVA',11,'#B0A29B',700,'text-anchor="end" letter-spacing="1.1"')
    +line(48,742,492,742,'#57423E',.8);
}

function shaderProxy(f:number) {
  let paths='';
  for(let i=0;i<32;i++){
    const radius=6+i*4.8, phase=f*.046+i*.24;
    let d='';
    for(let j=0;j<=72;j++){
      const a=j*Math.PI/36, r=radius+Math.sin(a*5+phase)*(.025*radius+1.5)+Math.cos(a*3-phase*.5)*radius*.045;
      d+=(j?'L':'M')+(270+Math.cos(a)*r).toFixed(2)+' '+(470+Math.sin(a)*r).toFixed(2);
    }
    paths+='<path d="'+d+'Z" fill="none" stroke="'+(i%4===0?'#FFD39D':'#F45A3B')+'" stroke-width="'+(i%4===0?2:1.2)+'" opacity="'+(.25+.45*(1+Math.sin(i*.55-f*.08))/2)+'"/>';
  }
  return circle(270,470,161,'url(#disc)')+paths+circle(270,470,10,'#F1B278');
}
function materialShot(f:number,native3D:boolean) {
  return background(false)+chrome(4,'MATERIAL / VFX',false,f)
    +reveal(tx(48,252,'Textura viva.',62,paper,900,'letter-spacing="-3.5"'),ease(p(f,0,18)))
    +reveal(italic(50,303,'Luz en movimiento.',29,orange),ease(p(f,10,29)))
    +circle(270,470,195,'url(#halo)')
    +(native3D?'':shaderProxy(f))
    +line(48,710,492,710,'#64413B',.8)
    +tx(48,735,'PROCEDURAL',11,'#B0A29B',700,'letter-spacing="1.2"')
    +tx(492,735,'SIN TEXTURAS EXTERNAS',11,'#B0A29B',700,'text-anchor="end" letter-spacing=".8"');
}

function editorialShot(f:number) {
  const pts=[{x:110,y:610,word:'IDEA'},{x:270,y:503,word:'DISEÑO'},{x:430,y:610,word:'MOTION'}];
  const q=smooth(p(f,16,68));
  const path='M110 610 Q170 503 270 503 T430 610';
  let nodes='';
  pts.forEach((v,i)=>{
    const t=ease(p(f,16+i*22,33+i*22));
    nodes+='<g opacity="'+t+'">'+circle(v.x,v.y,24+(i===1?5:0),'#F2EFE8','stroke="'+red+'" stroke-width="2"')+circle(v.x,v.y,6,red)
      +tx(v.x,v.y+(i===1?-45:58),v.word,12,ink,700,'text-anchor="middle" letter-spacing=".8"')+'</g>';
  });
  return background(true)+chrome(5,'SISTEMA EDITORIAL',true,f)
    +reveal(tx(48,258,'Menos ruido.',65,ink,900,'letter-spacing="-4"'),ease(p(f,0,20)))
    +reveal(italic(50,313,'Más significado.',44,red,'letter-spacing="-1.5"'),ease(p(f,10,32)))
    +'<path d="'+path+'" fill="none" stroke="#C8B8A9" stroke-width="1.5" stroke-dasharray="4 6"/>'
    +'<path d="'+path+'" fill="none" stroke="'+red+'" stroke-width="3" stroke-dasharray="400 400" stroke-dashoffset="'+(400*(1-q))+'" opacity="'+(q>0?1:0)+'" stroke-linecap="round"/>'
    +nodes
    +reveal(tx(48,752,'Una idea. Una jerarquía. Un recorrido.',16,ink,400),ease(p(f,85,106)));
}

function closeShot(f:number) {
  const q=ease(p(f,4,25)), pulse=smooth(p(f,25,64)), shrink=smooth(p(f,67,97));
  const x=270, y=405-75*shrink, scale=1-.58*shrink;
  let rings='';
  for(let i=0;i<3;i++){
    rings+='<rect x="'+(-63-i*11)+'" y="'+(-63-i*11)+'" width="'+(126+i*22)+'" height="'+(126+i*22)+'" rx="24" fill="none" stroke="'+(i===0?orange:'#805049')+'" stroke-width="'+(i===0?3:1)+'" transform="rotate('+(25+i*18+45*pulse)+')" opacity="'+(q*(1-i*.22))+'"/>';
  }
  return background(false)+chrome(6,'MOTION BIBLE / VOL. 01',false,f)
    +'<g transform="translate('+x+' '+y+') scale('+scale+')">'+rings+rect(-49,-49,98,98,'url(#ball)','rx="20" transform="rotate('+(25+45*pulse)+')" opacity="'+q+'"')+'</g>'
    +reveal(tx(270,503,'MOTION',77,paper,900,'text-anchor="middle" letter-spacing="-5"'),ease(p(f,67,91)))
    +reveal(tx(270,568,'STUDIO.',77,paper,900,'text-anchor="middle" letter-spacing="-5"'),ease(p(f,77,101)))
    +reveal(italic(270,634,'Diseñado para moverse.',29,orange,'text-anchor="middle"'),ease(p(f,94,114)))
    +reveal(tx(270,694,'MOTION BIBLE  /  VOL. 01',11,'#A99D96',700,'text-anchor="middle" letter-spacing="2"'),ease(p(f,107,125)));
}

export function frameSvg(globalFrame:number,native3D=false):string {
  const safe=Math.min(899,Math.max(0,Math.floor(globalFrame)));
  const scene=Math.floor(safe/150), f=safe%150;
  const body=[openShot,physicsShot,(v:number)=>depthShot(v,native3D),(v:number)=>materialShot(v,native3D),editorialShot,closeShot][scene](f);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 960" width="100%" height="100%"><defs>'
  +'<radialGradient id="night" cx="50%" cy="72%" r="72%"><stop stop-color="#36201C"/><stop offset=".48" stop-color="#1C1718"/><stop offset="1" stop-color="'+ink+'"/></radialGradient>'
  +'<radialGradient id="paper" cx="70%" cy="76%" r="83%"><stop stop-color="#EADCD1"/><stop offset=".5" stop-color="'+paper+'"/><stop offset="1" stop-color="#F7F4EE"/></radialGradient>'
  +'<radialGradient id="ball" cx="30%" cy="24%" r="81%"><stop stop-color="#FFA68B"/><stop offset=".36" stop-color="'+orange+'"/><stop offset="1" stop-color="#B83220"/></radialGradient>'
  +'<radialGradient id="halo"><stop stop-color="#DD6336" stop-opacity=".26"/><stop offset="1" stop-color="#D44A29" stop-opacity="0"/></radialGradient>'
  +'<radialGradient id="disc"><stop stop-color="#F18E55"/><stop offset=".45" stop-color="#6B231D"/><stop offset="1" stop-color="#211415"/></radialGradient>'
  +'</defs>'+body+'</svg>';
}
