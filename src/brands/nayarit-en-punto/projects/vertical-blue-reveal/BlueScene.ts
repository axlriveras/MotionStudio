export const BLUE_WIDTH=1080, BLUE_HEIGHT=1920, BLUE_FPS=30, BLUE_FRAMES=225;
const W=720,H=1280, R=3, SW=180, SH=417;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(a:number,b:number,t:number)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const ctx=(c:HTMLCanvasElement)=>{const g=c.getContext('2d');if(!g)throw new Error('Canvas unavailable');return g;};
function crop(image:CanvasImageSource,x:number,y:number,w:number,h:number){const c=canvas(w*R,h*R),g=ctx(c);g.imageSmoothingQuality='high';g.drawImage(image,x,y,w,h,0,0,c.width,c.height);return c;}
function tint(mask:HTMLCanvasElement,stops:[number,string][],angle=0){const c=canvas(mask.width,mask.height),g=ctx(c),p=g.createLinearGradient(0,0,c.width*angle,c.height);for(const [v,color] of stops)p.addColorStop(v,color);g.fillStyle=p;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return c;}
function rim(mask:HTMLCanvasElement,size:number){const c=canvas(mask.width,mask.height),g=ctx(c),inner=canvas(mask.width,mask.height),ig=ctx(inner),d=size*R;ig.drawImage(mask,0,0);ig.globalCompositeOperation='destination-in';for(let i=0;i<8;i++){const a=i*Math.PI/4;ig.drawImage(mask,Math.cos(a)*d,Math.sin(a)*d);}g.drawImage(mask,0,0);g.globalCompositeOperation='destination-out';g.drawImage(inner,0,0);return c;}
function plate(mask:HTMLCanvasElement,i:number){const k=i/5;const face=tint(mask,[[0,`rgb(${6+i*2},${12+i*8},${78+i*10})`],[.28,`rgb(${11+i*2},${22+i*9},${142+i*9})`],[.49,'#112780'],[.66,`rgb(5,${64+i*12},${145+i*8})`],[1,`rgb(4,${121+i*16},${184+i*10})`]],.34);const g=ctx(face);g.globalCompositeOperation='source-over';
 g.drawImage(tint(mask,[[0,'rgba(155,198,255,.16)'],[.20,'rgba(15,28,117,.02)'],[.45,'rgba(0,5,38,.42)'],[.61,'rgba(95,178,255,.10)'],[1,'rgba(19,234,255,.19)']],-.25),0,0);
 g.drawImage(tint(rim(mask,1.55),[[0,`rgb(${110+Math.round(70*k)},${140+Math.round(60*k)},255)`],[.43,'#93b7ff'],[.70,'#a0edff'],[1,'#a8fff2']],.32),0,0);
 return face;
}
export function prepareBlueLogo(image:CanvasImageSource){
 const symbol=crop(image,0,0,SW,SH),plates=Array.from({length:6},(_,i)=>plate(symbol,i));
 const side=tint(symbol,[[0,'#3348ff'],[.45,'#122caa'],[1,'#00aeca']]);
 const flat=tint(symbol,[[0,'#b7d7ff'],[.38,'#e2eeff'],[1,'#88c8ec']]);
 const word=crop(image,190,0,530,417),wordFace=tint(word,[[0,'#e3edff'],[.30,'#f7faff'],[.50,'#bdd2e8'],[.78,'#e6f3ff'],[1,'#9bbad7']]);
 // Split the exact two lines at transparent columns. No replacement fonts.
 const glyphs:{x:number;y:number;w:number;h:number;image:HTMLCanvasElement}[]=[];
 const a=ctx(word).getImageData(0,0,word.width,word.height).data;
 for(const [top,bottom] of [[90,207],[224,315]]){
  let start=-1;
  for(let x=0;x<=530;x++){let hit=false;if(x<530){for(let y=top*R;y<bottom*R&&!hit;y++){for(let j=0;j<R;j++)if(a[(y*word.width+x*R+j)*4+3]>0){hit=true;break;}}}
   if(hit&&start<0)start=x;
   if(!hit&&start>=0){const w=x-start,h=bottom-top,c=canvas(w*R,h*R);ctx(c).drawImage(wordFace,start*R,top*R,w*R,h*R,0,0,c.width,c.height);glyphs.push({x:190+start,y:top,w,h,image:c});start=-1;}
  }
 }
 return {symbol,plates,side,flat,glyphs,wordFace};
}
export type BlueLogo=ReturnType<typeof prepareBlueLogo>;
function glow(g:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string,alpha:number){g.save();g.translate(x,y);g.scale(rx,ry);const p=g.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,color);p.addColorStop(.30,color);p.addColorStop(1,'transparent');g.globalAlpha=alpha;g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();}
function beam(g:CanvasRenderingContext2D,x:number,y:number,ang:number,rx:number,ry:number,col:string,a:number){g.save();g.translate(x,y);g.rotate(ang);glow(g,0,0,rx,ry,col,a);g.restore();}
type Pose={cx:number;cy:number;s:number;yaw:number;pitch:number;roll:number};
/** Orthographic projection of one shared 3D stack, with a global yaw/pitch/roll.
 * z is a depth coordinate in source-image units; all plates retain their alpha.
 */
function basis(p:Pose){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),d=Math.cos(p.pitch),e=Math.sin(p.pitch),cr=Math.cos(p.roll),sr=Math.sin(p.roll);const rot=(x:number,y:number)=>[x*cr-y*sr,x*sr+y*cr];return {u:rot(c,e*s),v:rot(0,d),z:rot(s,-e*c),depth:d*c};}
function drawPlane(g:CanvasRenderingContext2D,img:HTMLCanvasElement,p:Pose,z:number,alpha:number){const b=basis(p),s=p.s;g.save();g.globalAlpha=alpha;g.transform(s*b.u[0],s*b.u[1],s*b.v[0],s*b.v[1],p.cx+s*b.z[0]*z,p.cy+s*b.z[1]*z);g.drawImage(img,-SW/2,-SH/2,SW,SH);g.restore();}
function poseAt(t:number):Pose{
 const turn=ease(3.65,4.85,t),finish=ease(4.93,5.78,t),expand=ease(.9,2.6,t),hold=1-ease(3.35,3.88,t);
 const s=mix(1.30,.81,finish),yaw=mix(-.15,-.62,expand*hold)+Math.PI*2*turn;
 return {cx:mix(350,68.4+SW*.81/2,finish)-30*expand*hold,cy:mix(609,640,finish),s,yaw:mix(yaw,Math.PI*2,finish),pitch:mix(.06,.28,expand*hold)*(1-finish),roll:mix(-.065,-.13,expand*hold)*(1-finish)};
}
function stack(g:CanvasRenderingContext2D,logo:BlueLogo,t:number,alpha:number){const p=poseAt(t),b=basis(p),layers:{i:number;z:number;opacity:number}[]=[];
 for(let i=0;i<6;i++){const on=ease(.88+i*.12,2.12+i*.13,t),close=ease(3.45+i*.035,4.65+i*.025,t),z=-i*53*on*(1-close);layers.push({i,z,opacity:i===0?1:clamp(on*5)*(1-close)});}
 layers.sort((a,b2)=>(a.z-b2.z)*b.depth||b2.i-a.i);
 const entrance=.35+.65*ease(0,.55,t),finish=ease(4.88,5.55,t);
 for(const l of layers){if(l.opacity<.002)continue;const a=alpha*entrance*l.opacity;
  // Short solid thickness: back and side slices, then the front illuminated face.
  for(let z=5;z>=1;z-=2)drawPlane(g,logo.side,p,l.z-z,a*.93);
  drawPlane(g,logo.plates[l.i],p,l.z,a);
  if(l.i===0&&finish>0)drawPlane(g,logo.flat,p,l.z+.03,a*finish);
 }
}
/** Every frame is a pure function of time and the original PNG. */
export function drawBlueFrame(g:CanvasRenderingContext2D,logo:BlueLogo,frame:number){const t=frame/BLUE_FPS,spread=ease(.8,2.5,t)*(1-ease(3.45,4.6,t)),finish=ease(4.7,5.35,t),spin=Math.sin(Math.PI*ease(3.65,4.85,t));
 g.save();g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#03051a');bg.addColorStop(.55,'#071033');bg.addColorStop(1,'#02030c');g.fillStyle=bg;g.fillRect(0,0,W,H);
 glow(g,385,650,440,440,'#073ecf',(.56+.24*spread)*(1-.90*finish));
 glow(g,220,790,300,330,'#008ad4',(.32+.25*spread)*(1-.95*finish));
 beam(g,360,660,-.76,720,68,'#187fff',.19*(1-finish)*(.6+spread));
 beam(g,350,620,-1.08,760,22,'#385aff',.11*(1-finish)*spread);
 if(finish>0){g.globalAlpha=finish;g.fillStyle='#080b13';g.fillRect(0,0,W,H);g.globalAlpha=1;glow(g,355,640,415,300,'#13243d',.27*finish);}
 // Render a few temporally offset poses during the fast 360-degree rotation.
 // Bloom comes from the projected symbol, not an independent arbitrary glow.
 if(spin>.02){g.save();g.globalCompositeOperation='screen';g.filter='blur(9px)';stack(g,logo,Math.max(0,t-.044),.30*spin);stack(g,logo,t+.038,.24*spin);g.restore();}
 g.save();g.globalCompositeOperation='screen';g.filter='blur(16px)';stack(g,logo,t,.33*(1-finish)+.08);g.restore();
 stack(g,logo,t,1);
 const flash=Math.exp(-Math.pow((t-4.23)/.13,2));glow(g,355,630,320,210,'#37e8ff',.53*flash);beam(g,360,630,0,620,22,'#a1eaff',.26*flash);
 const p=poseAt(t),left=p.cx-SW*p.s/2,top=p.cy-SH*p.s/2;
 if(t>=5.12){logo.glyphs.forEach((glyph,i)=>{const r=ease(5.12+i*.047,5.47+i*.047,t);if(r<=0)return;g.save();g.globalAlpha=r;g.beginPath();g.rect(left+glyph.x*p.s,top+glyph.y*p.s,glyph.w*p.s,glyph.h*p.s);g.clip();g.drawImage(glyph.image,left+glyph.x*p.s,top+glyph.y*p.s+(1-r)*36,glyph.w*p.s,glyph.h*p.s);g.restore();});}
 const vignette=g.createRadialGradient(360,640,270,360,640,795);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'rgba(0,0,0,.44)');g.fillStyle=vignette;g.fillRect(0,0,W,H);g.restore();
}
