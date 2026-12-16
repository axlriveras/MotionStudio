import * as THREE from 'three';
import {MAP_PATH,PINS} from './geography';
export const WIDTH=1080, HEIGHT=1920,FPS=30,DURATION=1410;
export const CUTS=[0,135,257,494,721,924,1100,1410] as const;
const INK='#172322', DARK='#0C1818', LIME='#C8FA54', PAPER='#F3F1E7', MUTED='#A4B8AF';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>1-Math.pow(1-clamp(x),3);
const e=(t:number,s:number,d=18)=>ease((t-s)/d);
const fmt=(n:number)=>n.toFixed(2);
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const text=(s:string,x:number,y:number,size:number,fill=INK,weight=800,anchor='start',spacing=-1.8)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-family="Arial, Liberation Sans, sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}">${esc(s)}</text>`;
const group=(body:string,tx=0,ty=0,opacity=1,extra='')=>`<g transform="translate(${fmt(tx)} ${fmt(ty)}) ${extra}" opacity="${fmt(opacity)}">${body}</g>`;
const reveal=(body:string,t:number,start=0,dist=60)=>{const q=e(t,start);return group(body,0,dist*(1-q),q);};
const block=(lines:string[],x:number,y:number,size:number,fill:string,t:number,start=0,lead=1.02)=>lines.map((s,i)=>reveal(text(s,x,y+i*size*lead,size,fill),t,start+i*5)).join('');
const rect=(x:number,y:number,w:number,h:number,fill:string,rx=0,stroke='none',sw=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle=(x:number,y:number,r:number,fill:string,stroke='none',sw=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path=(d:string,fill:string,stroke='none',sw=0)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const rule=(x:number,y:number,w:number,fill:string)=>rect(x,y,w,4,fill);
const arrow=(x:number,y:number,s:number,fill:string)=>path(`M${x} ${y} h${s} m-${s*.36} -${s*.36} l${s*.36} ${s*.36} -${s*.36} ${s*.36}`,'none',fill,12);
const shadow=(x:number,y:number,rx:number,ry:number,opacity=.28)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="${opacity}" filter="url(#blur)"/>`;
// Three.js creates actual extruded geometry; project its lit triangles to SVG for deterministic rendering without WebGL.
const fourShape=new THREE.Shape();
[[ -1.36,.12],[.23,1.94],[.91,1.94],[.91,-.08],[1.40,-.08],[1.40,-.72],[.91,-.72],[.91,-1.65],[.10,-1.65],[.10,-.72],[-1.36,-.72]].forEach(([x,y],i)=>i?fourShape.lineTo(x,y):fourShape.moveTo(x,y));fourShape.closePath();
const hole=new THREE.Path();hole.moveTo(-.47,-.08);hole.lineTo(.10,-.08);hole.lineTo(.10,.68);hole.closePath();fourShape.holes.push(hole);
const fourGeo=new THREE.ExtrudeGeometry(fourShape,{depth:.52,bevelEnabled:false,curveSegments:1});
const positions=fourGeo.getAttribute('position'), normals=fourGeo.getAttribute('normal');
const light=new THREE.Vector3(-.45,.65,1).normalize();
const camera=new THREE.PerspectiveCamera(36,1,.1,50);camera.position.set(0,0,8.6);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
function number4(cx:number,cy:number,span:number,ry:number,rx:number){
 const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,-.035));const nm=new THREE.Matrix3().getNormalMatrix(m);
 const faces:{z:number;svg:string}[]=[];
 for(let i=0;i<positions.count;i+=3){
  const ps=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(positions,i+j).applyMatrix4(m));
  const n=new THREE.Vector3().fromBufferAttribute(normals,i).applyMatrix3(nm).normalize();
  const c=ps[0].clone().add(ps[1]).add(ps[2]).divideScalar(3);
  if(n.dot(camera.position.clone().sub(c))<=0)continue;
  const q=ps.map(p=>p.clone().project(camera));
  const d=q.map((p,k)=>`${k?'L':'M'}${fmt(cx+p.x*span)} ${fmt(cy-p.y*span)}`).join(' ')+'Z';
  const lum=.42+.58*Math.max(0,n.dot(light));const color=new THREE.Color('#c8fa54').multiplyScalar(lum).getStyle();
  faces.push({z:c.z,svg:path(d,color,color,2.4)});
 }return faces.sort((a,b)=>a.z-b.z).map(f=>f.svg).join('');
}
const corner=(dark:boolean)=>dark?MUTED:'#52635C';
const header=(n:string, title:string,t:number,dark:boolean)=>reveal(text(n,110,310,44,dark?LIME:INK,800)+rule(188,291,66,dark?LIME:INK)+text(title,280,310,39,corner(dark),700,'start',1),t,0,24);
function hook(t:number){
 if(t<68){return block(['NO ELIJAS','DÓNDE','ESTUDIAR'],102,690,151,PAPER,t,0,1.05)+reveal(rect(104,1170,740,19,LIME),t,22);}
 const u=t-68;
 return block(['SIN CONOCER','ESTAS'],103,460,87,PAPER,u,0)+reveal(shadow(536,1315,290,42)+number4(550,945,575,-.62+.22*e(u,0,36),.11),u,3,85)+reveal(text('RAZONES',540,1455,133,LIME,900,'middle'),u,15);
}
function intro(t:number){
 const drift=22*(1-e(t,0,112));
 const lines=Array.from({length:9},(_,i)=>path(`M${-420+i*145+drift} 1920 L${580+i*145+drift} 0`,'none','#284238',2)).join('');
 const title=['INSTITUTO','UNIVERSITARIO','DEL ÁLICA DE','OCCIDENTE?'];
 const copy=title.map((s,i)=>reveal(text(s,100,808+i*128,112,PAPER,800,'start',-3),t,18+i*9,38)).join('');
 return group(lines,0,0,.55)+reveal(rect(104,460,136,16,LIME)+text('¿POR QUÉ ESTUDIAR EN EL',104,610,56,LIME,700,'start',0),t,2,30)+copy+reveal(rule(104,1296,872,LIME)+arrow(104,1412,156,LIME),t,53,22);
}
function calendar(t:number){
 let body=header('01','FLEXIBILIDAD',t,false)+block(['ESTUDIA SOLO','LOS SÁBADOS'],102,478,97,INK,t,5);
 const q=e(t,16,32);const x=150,y=770;let page=shadow(550,1380,330,30,.15)+rect(x+24,y+26,780,544,'#AAB4A6',26)+rect(x+12,y+13,780,544,'#CBD4C5',26)+rect(x,y,780,544,'#FFFFFF',26)+rect(x,y,780,108,INK,26)+rect(x,y+80,780,28,INK);
 page+=text('TU SEMANA',x+39,y+70,40,PAPER,700,'start',2);
 ['L','M','M','J','V','S','D'].forEach((d,i)=>{const xx=x+78+i*104;page+=text(d,xx,y+175,38,i===5?INK:'#708078',700,'middle');for(let j=0;j<3;j++){const yy=y+245+j*104;const sel=i===5&&t>=44+j*12;page+=rect(xx-42,yy-42,84,84,sel?LIME:'#E9EEE8',16);if(sel)page+=path(`M${xx-19} ${yy} l14 14 26 -31`,'none',INK,9);else page+=circle(xx,yy,6,'#A8B5A9');}});
 body+=group(page,0,80*(1-q),q,`rotate(${fmt(-7+7*q)} 540 1030)`);
 return body+reveal(text('TU CARRERA + TU VIDA',540,1530,57,INK,800,'middle'),t,73);
}
function vocation(t:number){
 let body=header('02','VOCACIÓN',t,true)+block(['ENCUENTRA','TU VOCACIÓN'],103,487,105,PAPER,t,5);
 const cx=540,cy=1090;const q=e(t,20,40);
 // Three pathways, an abstract set of choices (no invented degree programs).
 body+=group(shadow(cx,1360,360,36)+path('M540 1370 C540 1200 310 1130 220 895','none','#3F6253',38)+path('M540 1370 C540 1190 540 1000 540 790','none',LIME,48)+path('M540 1370 C540 1200 770 1130 860 895','none','#3F6253',38),0,90*(1-q),q);
 const items=[{x:220,y:850,icon:path('M-43 27V-36H43V27Z','none',PAPER,9)+path('M-23 -9h46 M-23 9h34','none',PAPER,7)},{x:540,y:760,icon:path('M-35 -8 L0 -43 35 -8 0 40Z','none',INK,10)+circle(0,0,10,INK)},{x:860,y:850,icon:path('M-45 28 L-12 -15 13 10 45 -38','none',PAPER,10)+circle(45,-38,10,PAPER)}];
 items.forEach((v,i)=>{const qq=e(t,28+i*9,24);body+=group(circle(0,12,94,'#0A1211')+circle(0,0,94,i===1?LIME:'#2D4A40')+v.icon,v.x,v.y+65*(1-qq),qq);});
 return body+reveal(text('DIFERENTES LICENCIATURAS',540,1503,51,LIME,800,'middle'),t,88)+reveal(text('Elige lo que te apasiona.',540,1575,44,PAPER,400,'middle'),t,105);
}
function rvoe(t:number){
 let body=header('03','CONFIANZA',t,false)+block(['ESTUDIA CON','CONFIANZA'],104,478,105,INK,t,4);
 const q=e(t,17,32);let cert=shadow(550,1355,305,42,.19)+rect(266,696,580,650,'#B7C4B2',20)+rect(251,680,580,650,'#FFFFFF',18)+rect(291,720,500,570,'none',10,'#D5DED1',4);
 cert+=rule(316,770,446,'#CAD4C6')+text('RVOE',540,930,145,INK,900,'middle')+rect(340,976,400,15,'#C9D5C7',7)+rect(375,1013,330,15,'#C9D5C7',7);
 const s=e(t,66,18);cert+=group(circle(540,1144,81,LIME)+path('M505 1144l24 24 48 -56','none',INK,13),0,25*(1-s),s);
 body+=group(cert,0,90*(1-q),q,`rotate(${fmt(-9+7*q)} 540 1000)`);
 return body+reveal(text('RECONOCIMIENTO DE VALIDEZ',540,1450,47,INK,800,'middle'),t,82)+reveal(text('OFICIAL FEDERAL',540,1520,64,INK,800,'middle'),t,90);
}
function campuses(t:number){
 let body=header('04','CERCANÍA',t,true)+block(['ESTUDIA','CERCA DE TI'],103,468,109,PAPER,t,4);
 const q=e(t,18,36);const map=path(MAP_PATH,'#29473C','#83AD92',2.5);
 body+=group(group(map,0,22,.5)+map,0,45*(1-q),q,`translate(-80 -172) scale(1.15)`);
 // Coordinates are projected from town centres, not campus street addresses.
 const pins=PINS.map(p=>({name:p.name,x:p.point[0]*1.15-80,y:p.point[1]*1.15-172}));
 pins.forEach((p,i)=>{const k=e(t,35+i*21,18);const xx=i===0?725:350,yy=i===0?1345:1230;
 body+=group(circle(p.x,p.y,29,'none',LIME,3)+circle(p.x,p.y,12,LIME)+path(`M${p.x} ${p.y} L${xx} ${yy-40}`,'none',LIME,3)+text(p.name,xx,yy,48,PAPER,800,'middle'),0,0,k);});
 return body+reveal(text('NAYARIT',540,1450,57,LIME,800,'middle',4)+text('Localidades · mapa: amCharts',540,1510,32,MUTED,400,'middle',0),t,75);
}
function close(t:number){
 if(t<111){
 return block(['TU FUTURO','NO SE ESPERA.'],100,650,111,PAPER,t,0)+reveal(rect(102,875,876,135,LIME)+text('SE CONSTRUYE.',120,978,101,INK),t,30)+reveal(arrow(105,1260,360,LIME),t,55);
 }
 const u=t-111;return block(['INICIAMOS','CLASES EN'],105,540,100,INK,u,0)+reveal(text('ENERO',540,930,224,INK,900,'middle',-7),u,14,90)+reveal(rule(110,995,860,INK)+text('2027',110,1110,105,INK,700),u,22)+reveal(rect(104,1280,872,145,INK,8)+text('INSCRÍBETE HOY',140,1373,65,LIME,800)+arrow(830,1350,95,LIME),u,42)+reveal(text('Instituto UDAO',540,1520,50,INK,700,'middle'),u,53);
}
export function renderFrameV3(frame:number){
 const f=Math.max(0,Math.min(DURATION-1,frame));let i=CUTS.findIndex((c,j)=>j>0&&f<c)-1; if(i<0)i=6;const t=f-CUTS[i];
 const dark=i===0||i===1||i===3||i===5||(i===6&&t<111);
 const bg=i===6&&t>=111?LIME:dark?DARK:PAPER;
 const scenes=[hook,intro,calendar,vocation,rvoe,campuses,close];let body=scenes[i](t);
 // Short diagonal wipe bridges scenes, leaving the narration-led holds clear.
 const remaining=CUTS[i+1]-f;const enter=i>0?1-e(t,0,9):0;const exit=i<6?ease((10-remaining)/10):0;
 const wipe=Math.max(enter,exit)*.92;
 if(wipe>0)body+=path(`M${1080-1200*wipe} 0H1080V1920H${1210-1200*wipe}Z`,LIME);
 const defs='<defs><filter id="blur"><feGaussianBlur stdDeviation="22"/></filter><radialGradient id="glow"><stop offset="0" stop-color="#416B4C" stop-opacity=".38"/><stop offset="1" stop-color="#416B4C" stop-opacity="0"/></radialGradient></defs>';
 const base=rect(0,0,1080,1920,bg)+(dark?'<ellipse cx="600" cy="925" rx="700" ry="820" fill="url(#glow)"/>':'');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${defs}${base}${body}</svg>`;
}
