export const BLUE_WIDTH=1080, BLUE_HEIGHT=1920, BLUE_FPS=30, BLUE_FRAMES=195;
const W=720,H=1280;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const step=(a:number,b:number,t:number)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const ctx=(c:HTMLCanvasElement)=>{const g=c.getContext('2d');if(!g)throw new Error('Canvas 2D unavailable');return g;};
const R=2;
function crop(image:CanvasImageSource,x:number,w:number){const c=canvas(w*R,417*R),g=ctx(c);g.imageSmoothingQuality='high';g.drawImage(image,x,0,w,417,0,0,c.width,c.height);return c;}
function painted(mask:HTMLCanvasElement,colors:string[]){const c=canvas(mask.width,mask.height),g=ctx(c),p=g.createLinearGradient(0,0,c.width*.35,c.height);colors.forEach((color,i)=>p.addColorStop(i/(colors.length-1),color));g.fillStyle=p;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return c;}
function edge(mask:HTMLCanvasElement,amount:number){const c=canvas(mask.width,mask.height),g=ctx(c),inner=canvas(mask.width,mask.height),i=ctx(inner),d=amount*R;i.drawImage(mask,0,0);i.globalCompositeOperation='destination-in';for(const [x,y] of [[d,0],[-d,0],[0,d],[0,-d]])i.drawImage(mask,x,y);g.drawImage(mask,0,0);g.globalCompositeOperation='destination-out';g.drawImage(inner,0,0);return c;}
function material(mask:HTMLCanvasElement,colors:string[],rims:string[],thickness:number,glass=false){const c=painted(mask,colors),g=ctx(c);g.globalCompositeOperation='source-over';
 if(glass){const overlay=canvas(mask.width,mask.height),o=ctx(overlay),p=o.createLinearGradient(0,mask.height*.1,mask.width,mask.height*.8);p.addColorStop(0,'rgba(150,207,255,.15)');p.addColorStop(.26,'rgba(8,15,57,.3)');p.addColorStop(.48,'rgba(64,126,255,.27)');p.addColorStop(.56,'rgba(202,244,255,.20)');p.addColorStop(.67,'rgba(2,16,65,.28)');p.addColorStop(1,'rgba(81,239,250,.18)');o.fillStyle=p;o.fillRect(0,0,overlay.width,overlay.height);o.globalCompositeOperation='destination-in';o.drawImage(mask,0,0);g.drawImage(overlay,0,0);}
 g.drawImage(painted(edge(mask,thickness),rims),0,0);return c;}
export function prepareBlueLogo(image:CanvasImageSource){
 const symbol=crop(image,0,180),word=crop(image,190,530);
 return {symbol,word,front:material(symbol,['#040e40','#102e87','#0b3672','#008da8'],['#d5efff','#7193ff','#9be8ff','#b2fff5'],1.45,true),echo:material(symbol,['#07164f','#102b72','#064a84','#087d8f'],['#6d94ff','#6aa5ff','#60e3ff','#92fff0'],1.6,true),face:material(word,['#c6d8eb','#f4f9ff','#8aaed5','#e5f4ff'],['#ffffff','#e0f0ff','#5c9bd3','#ffffff'],.7),halo:painted(symbol,['#3161ff','#285aff','#00d9e6'])};
}
export type BlueLogo=ReturnType<typeof prepareBlueLogo>;
function glow(g:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string,alpha:number){g.save();g.translate(x,y);g.scale(rx,ry);const p=g.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,color);p.addColorStop(.38,color);p.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=alpha;g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();}
function light(g:CanvasRenderingContext2D,x:number,y:number,angle:number,length:number,width:number,color:string,alpha:number){g.save();g.translate(x,y);g.rotate(angle);g.scale(length/2,width);const p=g.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,color);p.addColorStop(.25,color);p.addColorStop(1,'transparent');g.globalAlpha=alpha;g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();}
function symbolLayer(g:CanvasRenderingContext2D,logo:BlueLogo,x:number,y:number,s:number,skew:number,opacity:number,front:boolean){g.save();g.translate(x,y);g.transform(s,0,skew*s,s,0,0);g.globalAlpha=opacity;g.shadowColor=front?'#286aff':'#11b9ff';g.shadowBlur=front?12:7;g.drawImage(logo.halo,0,0,180,417);g.shadowBlur=0;g.drawImage(front?logo.front:logo.echo,0,0,180,417);g.restore();}
/** Every pixel depends on frame only. The official PNG is the only shape source. */
export function drawBlueFrame(g:CanvasRenderingContext2D,logo:BlueLogo,frame:number){
 const t=frame/BLUE_FPS, settle=step(3.45,5.05,t), spread=step(.68,2.35,t)*(1-step(2.8,3.95,t));
 const intro=step(0,.65,t), reveal=step(3.72,5.03,t), sweep=step(.35,2.8,t);
 g.save();g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#020514');bg.addColorStop(.48,'#070d2a');bg.addColorStop(1,'#02040e');g.fillStyle=bg;g.fillRect(0,0,W,H);
 glow(g,390,610,380,390,'#102b8f',.44*(.5+.5*intro)*(1-.48*settle));
 glow(g,170+300*sweep,810,280,340,'#035c8a',.23*(.6+.4*spread));
 glow(g,640,210,460,290,'#172b7b',.12);
 light(g,465,490,-1.06,1240,110,'#214bff',.06*(.5+spread));
 light(g,250,780,-.42,1000,65,'#0ed7ed',.14*spread);
 const s=mix(1.54,.81,settle), x=mix(226,68.4,settle)-spread*22,y=mix(640-417*1.54/2,640-417*.81/2,settle);
 const skew=-.105*(1-settle)+.018*spread;
 const visibility=.04+.96*intro;
 // Five independent frame-staggered depth echoes, then all return to the front silhouette.
 for(let i=5;i>=1;i--){const on=step(.66+i*.13,1.67+i*.15,t),off=1-step(2.85+i*.035,3.91+i*.025,t),a=on*off*visibility;const z=spread*i;const es=s*(1-.035*z);if(a>.001)symbolLayer(g,logo,x+z*27,y+z*21,es,skew,a*(.96-i*.085),false);}
 // Restrained atmospheric light spill behind the face, not an added logo element.
 g.save();g.globalAlpha=.14*visibility*(1-.3*settle);g.filter='blur(24px)';g.drawImage(logo.halo,x,y,s*180,s*417);g.restore();
 symbolLayer(g,logo,x,y,s,skew,visibility,true);
 // The wordmark is a separate crop of the same PNG. At frame 152 both crops
 // use the same scale and the original source coordinate system (x=0 and x=190).
 if(reveal>0){g.save();g.globalAlpha=step(3.75,4.48,t);g.beginPath();g.rect(x+190*s-2,y-2,530*s*reveal+4,417*s+4);g.clip();g.shadowColor='#428dff';g.shadowBlur=8*(1-.65*settle);g.drawImage(logo.face,x+190*s,y,s*530,s*417);g.restore();}
 const pulse=Math.exp(-Math.pow((t-3.92)/.21,2));glow(g,390,655,320,70,'#4d91ff',.16*pulse);
 // A small, local floor light pool; no copied reflection or visual clutter.
 glow(g,mix(360,230,settle),mix(1000,882,settle),mix(200,250,settle),48,'#196aca',.10*intro);
 const vignette=g.createRadialGradient(360,640,300,360,640,780);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'rgba(0,0,0,.48)');g.fillStyle=vignette;g.fillRect(0,0,W,H);
 g.restore();
}
