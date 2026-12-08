// Original procedural 3D editorial plates. No imported photography or textures.
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {deflateSync} from 'node:zlib';
const out=process.argv[2]??'public/brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview/plates';
const W=540,H=960;mkdirSync(out,{recursive:true});
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sat=x=>Math.max(0,Math.min(1,x));
const hash=(x,y,z)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const mix=(a,b,t)=>a+(b-a)*t;
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);return mix(mix(mix(hash(X,Y,Z),hash(X+1,Y,Z),u),mix(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),mix(mix(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),mix(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w);}
const M={plaster:{c:[.42,.43,.37],kind:'plaster'},concrete:{c:[.28,.30,.27],kind:'plaster'},road:{c:[.11,.13,.13],kind:'stone'},dark:{c:[.035,.048,.048],kind:'metal'},glass:{c:[.035,.060,.067],kind:'glass'},wood:{c:[.16,.20,.18],kind:'wood'},frame:{c:[.25,.29,.25],kind:'metal'},trim:{c:[.38,.37,.29],kind:'plaster'},ground:{c:[.18,.21,.18],kind:'stone'},warm:{c:[1,.77,.44],emit:1.7},soft:{c:[.65,.65,.45],emit:.34},brass:{c:[.52,.42,.24],kind:'metal'}};
function model(){const boxes=[];return {boxes,box:(lo,hi,m)=>boxes.push({lo,hi,m:typeof m==='string'?M[m]:m})};}
function trace(boxes,o,d,max=1e9,ignore=-1){let hit=-1,near=max,axis=-1,sign=0;
 for(let i=0;i<boxes.length;i++){if(i===ignore)continue;const {lo,hi}=boxes[i];let t0=-1e9,t1=near,ax=-1,sg=0,ok=true;for(let j=0;j<3;j++){const v=d[j];if(Math.abs(v)<1e-9){if(o[j]<lo[j]||o[j]>hi[j]){ok=false;break;}continue;}let a=(lo[j]-o[j])/v,b=(hi[j]-o[j])/v,s=-1;if(a>b){const q=a;a=b;b=q;s=1;}if(a>t0){t0=a;ax=j;sg=s;}if(b<t1)t1=b;if(t0>t1){ok=false;break;}}if(ok&&t0>.0001&&t0<near){near=t0;hit=i;axis=ax;sign=sg;}}
 return hit<0?null:{i:hit,t:near,axis,sign};}
function lightRay(boxes,p,n,l,hit){let delta=sub(l.p,p),dist=Math.hypot(...delta),ld=mul(delta,1/dist),cos=Math.max(0,dot(n,ld));if(cos===0)return null;const block=trace(boxes,add(p,mul(n,.004)),ld,dist-.025,hit);if(block)return null;return{d:ld,v:cos*l.power/(.65+dist*dist),c:l.c};}
function outside(){const m=model(),b=m.box;
 b([-25,-.27,-20],[25,-.08,20],'road');b([-18,-.08,-5],[18,.04,2.5],'concrete');b([-18,.04,2.36],[18,.18,2.5],'trim');b([-4,0,-3.8],[4,.19,.22],'concrete');
 b([-3.4,.19,-3.8],[3.4,3.38,-.11],'plaster');b([-3.54,3.25,-4],[3.54,3.49,.35],'concrete');b([-3.55,3.48,-4],[3.55,3.59,.38],'trim');b([-3.48,.19,-.11],[-2.71,3.25,.15],'plaster');b([2.8,.19,-.11],[3.48,3.25,.18],'plaster');
 b([-2.61,1.25,.15],[-.72,2.75,.22],'frame');b([-2.52,1.34,.23],[-.81,2.66,.255],'glass');b([-1.72,1.34,.26],[-1.64,2.66,.31],'dark');b([-2.52,1.99,.26],[-.81,2.05,.31],'dark');b([-2.69,1.16,.15],[-.64,1.26,.37],'concrete');
 b([.48,.19,.14],[1.73,2.64,.27],'frame');b([.56,.21,.28],[1.65,2.55,.34],'wood');b([1.52,1.23,.35],[1.58,1.3,.41],'brass');b([.42,.19,.23],[1.79,.32,.69],'concrete');
 b([-3.5,.18,.20],[-3.31,3.17,.35],'trim');b([2.66,.18,.16],[2.81,3.2,.3],'trim');b([.35,2.78,.18],[1.90,2.92,.42],'concrete');
 b([-3.9,.04,1.94],[-3.81,3.72,2.03],'dark');b([-3.91,3.66,1.95],[-3.28,3.75,2.05],'dark');b([-3.35,3.54,1.89],[-3.08,3.63,2.16],'warm');
 b([3.65,0,-3],[7.6,2.1,-.32],'concrete');b([-10,0,-5],[-3.75,2.2,-.3],'dark');
 return {...m,camera:[3.2,2,11.8],target:[-.05,1.68,.12],fov:43,ambient:.105,sky:[.045,.073,.086],lights:[{p:[-3.1,3.4,2.16],c:[1,.75,.43],power:11},{p:[5,7,6],c:[.43,.67,.83],power:28}]};}
function hall(mode){const m=model(),b=m.box;const front=6,back=-5.4;
 b([-2,-.24,back],[2,0,front],'concrete');b([-2,3.1,back],[2,3.35,front],'plaster');b([-1.65,0,back],[-1.46,3.1,front],'plaster');b([1.46,0,back],[1.65,3.1,front],'plaster');
 b([-1.46,0,back],[-1.38,.13,front],'trim');b([1.38,0,back],[1.46,.13,front],'trim');
 b([-1.46,0,-5.5],[-.53,3.1,-5.28],'plaster');b([.64,0,-5.5],[1.46,3.1,-5.28],'plaster');b([-.53,2.55,-5.5],[.64,3.1,-5.28],'plaster');b([-.61,0,-5.28],[-.53,2.61,-5.13],'frame');b([.64,0,-5.28],[.72,2.61,-5.13],'frame');b([-.61,2.55,-5.28],[.72,2.63,-5.13],'frame');
 b([-.48,.03,-5.22],[.42,2.50,-5.10],'wood');b([.34,1.13,-5.10],[.39,1.2,-5.03],'brass');b([.45,.04,-5.35],[.60,2.49,-5.34],'soft');
 for(let z=-3.6;z<5;z+=2.8){b([-1.45,0,z],[-1.33,2.7,z+.11],'frame');b([1.33,0,z+.6],[1.45,2.7,z+.72],'frame');}
 for(let z=-4;z<5;z+=.85)b([-1.46,.001,z],[1.46,.009,z+.011],'dark');
 b([-.18,3.04,-.12],[.18,3.10,.22],'dark');b([-.13,3.01,-.07],[.13,3.045,.17],'soft');
 const cameras={hall:[.15,1.49,4.7],silence:[-.64,1.30,2.3],threshold:[.36,1.63,-1.8]};
 const targets={hall:[.02,1.51,-5.2],silence:[.1,1.46,-5.2],threshold:[.12,1.39,-5.22]};
 return {...m,camera:cameras[mode],target:targets[mode],fov:mode==='threshold'?37:48,ambient:.065,sky:[.028,.045,.05],lights:[{p:[0,2.87,.2],c:[.66,.79,.72],power:2.3},{p:[.56,1.7,-4.94],c:[1,.71,.38],power:.43},{p:[-.25,1.8,5.1],c:[.45,.69,.83],power:1.2}]};}
function blinds(){const m=model(),b=m.box;
 b([-2.5,-.2,-.2],[2.5,.0,4],'concrete');b([-2.5,0,-.17],[-1.14,3.5,.04],'plaster');b([1.14,0,-.17],[2.5,3.5,.04],'plaster');b([-1.14,0,-.17],[1.14,.82,.04],'plaster');b([-1.14,2.81,-.17],[1.14,3.5,.04],'plaster');b([-1.22,.75,.04],[1.22,.85,.24],'trim');b([-1.2,.82,.03],[-1.07,2.81,.24],'frame');b([1.07,.82,.03],[1.2,2.81,.24],'frame');b([-1.2,2.73,.03],[1.2,2.86,.24],'frame');b([-.04,.82,.09],[.04,2.81,.25],'dark');b([-1.08,.84,-.06],[1.08,2.72,-.05],{c:[.16,.23,.25],emit:.14});
 for(let y=.97;y<2.74;y+=.23)b([-1.05,y,.24],[1.05,y+.12,.34],'wood');
 b([-1.24,.83,.32],[-1.17,2.76,.37],'trim');b([1.17,.83,.32],[1.24,2.76,.37],'trim');b([.96,.88,.36],[.98,2.79,.38],'brass');
 return {...m,camera:[.92,1.71,4.12],target:[-.08,1.8,.1],fov:44,ambient:.095,sky:[.035,.054,.060],lights:[{p:[-1.5,2.7,2.2],c:[.58,.70,.77],power:3.2},{p:[.7,2.2,1.55],c:[.85,.66,.4],power:.52}]};}

// Illustrative street only: no actual addresses, people, evidence or reconstruction.
function street(){const m=model(),b=m.box;
 b([-16,-.3,-45],[16,-.08,18],'road');
 b([-8,-.08,-45],[-3.5,.16,18],'concrete');b([3.5,-.08,-45],[8,.16,18],'concrete');
 b([-3.65,.09,-45],[-3.48,.19,18],'trim');b([3.48,.09,-45],[3.65,.19,18],'trim');
 const colors=[{c:[.38,.36,.31],kind:'plaster'},{c:[.28,.33,.30],kind:'plaster'},{c:[.35,.32,.29],kind:'plaster'}];
 for(let side=0;side<2;side++)for(let k=0;k<7;k++){
  const z=8-k*7.4,x0=side?4.3:-8.9,x1=side?8.9:-4.3,face=side?x0:x1,sign=side?-1:1;
  const h=2.55+(k%3)*.37;
  b([x0,.16,z-6.5],[x1,h,z],colors[(k+side)%3]);
  b([x0-.06,h-.08,z-6.56],[x1+.06,h+.12,z+.07],'concrete');
  for(let j=0;j<2;j++){
   const zz=z-1.1-j*2.3;
   b([Math.min(face,face+sign*.05),1.08,zz-1.06],[Math.max(face,face+sign*.05),2.1,zz],'frame');
   b([Math.min(face+sign*.052,face+sign*.08),1.17,zz-.98],[Math.max(face+sign*.052,face+sign*.08),2.01,zz-.08],'glass');
  }
  const doorZ=z-4.6;b([Math.min(face,face+sign*.07),.17,doorZ-1.16],[Math.max(face,face+sign*.07),2.25,doorZ],'wood');
 }
 for(const z of [3,-14,-31]){
  b([3.93,.16,z-.05],[4.02,4.3,z+.05],'dark');b([3.15,4.2,z-.05],[4.02,4.3,z+.05],'dark');b([3.08,4.13,z-.16],[3.41,4.24,z+.16],'warm');
 }
 return {...m,camera:[1.05,1.65,11.8],target:[-.15,1.45,-18],fov:48,ambient:.077,sky:[.027,.045,.064],lights:[{p:[3.12,4.01,3],c:[.91,.69,.41],power:18},{p:[3.12,4.01,-14],c:[.89,.73,.51],power:14},{p:[3.12,4.01,-31],c:[.83,.72,.53],power:12},{p:[-4,7,-10],c:[.43,.65,.8],power:8}]};
}
function doorDetail(){const m=model(),b=m.box;
 b([-1.6,-.1,-.25],[1.6,3.3,-.05],'plaster');
 b([-.86,0,-.045],[.86,2.78,.04],'frame');
 b([-.78,.03,.045],[.78,2.71,.12],{c:[.18,.20,.15],kind:'wood'});
 for(let i=0;i<7;i++){let y=.19+i*.36;b([-.75,y,.122],[.75,y+.014,.128],'dark');}
 b([.48,1.06,.125],[.66,1.50,.155],'brass');
 b([.52,1.28,.156],[.62,1.37,.29],'brass');b([.25,1.285,.25],[.61,1.35,.31],'brass');
 b([.54,1.11,.156],[.60,1.19,.163],'dark');
 b([.78,0,.04],[.82,2.76,.15],'dark');
 return {...m,camera:[.95,1.42,1.7],target:[.35,1.37,.14],fov:43,ambient:.12,sky:[.025,.039,.039],lights:[{p:[-1.0,2.6,1.9],c:[.95,.76,.48],power:3.8},{p:[1.4,1.9,1.45],c:[.45,.62,.73],power:.85}]};
}
function color(scene,o,d,x,y){const h=trace(scene.boxes,o,d);let rgb;
 if(!h){const a=sat(d[1]*.6+.5);rgb=scene.sky.map(v=>v*(.55+a*.8));}
 else {const box=scene.boxes[h.i],m=box.m,p=add(o,mul(d,h.t)),n=[0,0,0];n[h.axis]=h.sign;
  let stain=noise(p[0]*2.7,p[1]*2.7,p[2]*2.7),fine=noise(p[0]*48,p[1]*48,p[2]*48);let tex=.73+.37*stain+.15*fine;
  if(m.kind==='wood')tex*=.78+.25*noise(p[0]*75,p[1]*2.1,p[2]*75)+.1*Math.sin(p[0]*330);
  if(m.kind==='stone')tex*=.65+.4*fine;
  if(m.kind==='metal'||m.kind==='glass')tex=.88+.16*stain;
  const ao=.60+.40*sat(p[1]*1.9+.07);
  let illumination=[scene.ambient*.72,scene.ambient*.92,scene.ambient*1.04].map(v=>v*ao);
  let spec=[0,0,0];for(const l of scene.lights){const k=lightRay(scene.boxes,p,n,l,h.i);if(!k)continue;const half=norm(sub(k.d,d));const s=Math.pow(Math.max(0,dot(n,half)),m.kind==='glass'?36:14)*(m.kind==='glass'?.23:m.kind==='metal'?.12:.024);for(let j=0;j<3;j++){illumination[j]+=k.v*k.c[j];spec[j]+=s*k.v*k.c[j];}}
  rgb=m.c.map((v,i)=>v*tex*illumination[i]+spec[i]+(m.emit??0)*v);
  const haze=1-Math.exp(-h.t*.011);rgb=rgb.map((v,i)=>mix(v,scene.sky[i]*.35,haze));
 }
 const radius=Math.hypot((x/W-.5)*1.5,(y/H-.5)*1.13),vig=1-.47*sat(radius*radius);const grain=(hash(x,y,230)-.5)*.027;
 return rgb.map((v,i)=>Math.round(255*sat(Math.pow(sat(v*1.32),.53)*vig+grain+(i===1?.006:0))));}
const crcTable=Uint32Array.from({length:256},(_,n)=>{let c=n;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function chunk(type,data){const t=Buffer.from(type),n=Buffer.alloc(4);n.writeUInt32BE(data.length);let crc=0xffffffff;for(const a of [t,data])for(const v of a)crc=crcTable[(crc^v)&255]^(crc>>>8);const tail=Buffer.alloc(4);tail.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([n,t,data,tail]);}
function png(scene,name){const f=norm(sub(scene.target,scene.camera)),r=norm(cross(f,[0,1,0])),u=cross(r,f),a=Math.tan(scene.fov*Math.PI/360),buf=Buffer.alloc(H*(W*3+1));
 for(let y=0;y<H;y++){const row=y*(W*3+1);for(let x=0;x<W;x++){const xx=(2*(x+.5)/W-1)*a*W/H,yy=(1-2*(y+.5)/H)*a,d=norm(add(f,add(mul(r,xx),mul(u,yy))));const col=color(scene,scene.camera,d,x,y);const k=row+1+x*3;buf[k]=col[0];buf[k+1]=col[1];buf[k+2]=col[2];}}
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(W);hdr.writeUInt32BE(H,4);hdr[8]=8;hdr[9]=2;writeFileSync(join(out,name+'.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(buf,{level:6})),chunk('IEND',Buffer.alloc(0))]));console.log(name+'.png');}
for(const [name,scene] of [['exterior',outside()],['ventana',blinds()],['pasillo',hall('hall')],['silencio',street()],['umbral',doorDetail()]])png(scene,name);
