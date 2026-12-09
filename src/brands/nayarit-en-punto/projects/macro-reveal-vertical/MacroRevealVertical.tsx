import {Suspense,useMemo} from 'react';
import type {FC} from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {TextureLoader,DataTexture,RGBAFormat,UnsignedByteType,LinearFilter,ClampToEdgeWrapping,Vector2,Vector3} from 'three';
import {NEP_LOGO_PATH} from '../../identity/BrandLogo';
import {macroVertex,macroFragment} from './MacroShader';

export const MACRO_WIDTH=1080,MACRO_HEIGHT=1920,MACRO_FPS=30,MACRO_FRAMES=180;
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const keys=[
 [0,-2.72,1,1.85,38,9,-8],
 [.8,-2.65,.55,1.95,17,3,-5],
 [1.7,-1.65,.57,2.35,-13,-8,-2],
 [2.55,-.15,.59,3.1,25,-6,2],
 [3.45,1.05,.27,5.4,34,5,2],
 [4.5,.15,.02,14,13,3,.8],
 [5.25,0,0,23.3,0,0,0],
 [6,0,0,23.3,0,0,0],
];
// Shape-preserving piecewise cubic camera interpolation.
function cameraValue(t:number,col:number){
 const x=keys.map(k=>k[0]),y=keys.map(k=>k[col]),h=x.slice(1).map((v,i)=>v-x[i]);
 const d=h.map((v,i)=>(y[i+1]-y[i])/v),m=new Array<number>(y.length).fill(0);
 function endpoint(h0:number,h1:number,d0:number,d1:number){
  const v=((2*h0+h1)*d0-h0*d1)/(h0+h1);
  if(Math.sign(v)!==Math.sign(d0))return 0;
  if(Math.sign(d0)!==Math.sign(d1)&&Math.abs(v)>3*Math.abs(d0))return 3*d0;
  return v;
 }
 m[0]=endpoint(h[0],h[1],d[0],d[1]);
 const n=y.length-1;m[n]=endpoint(h[n-1],h[n-2],d[n-1],d[n-2]);
 for(let i=1;i<n;i++){if(d[i-1]*d[i]>0){const w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);}}
 let i=0;while(i<n-1&&t>x[i+1])i++;
 const u=clamp((t-x[i])/h[i]),u2=u*u,u3=u2*u;
 return (2*u3-3*u2+1)*y[i]+(u3-2*u2+u)*h[i]*m[i]+(-2*u3+3*u2)*y[i+1]+(u3-u2)*h[i]*m[i+1];
}
function camera(t:number){
 const [x,y,d,yawD,pitchD,rollD]=[1,2,3,4,5,6].map(i=>cameraValue(t,i));
 const [yaw,pitch,roll]=[yawD,pitchD,rollD].map(v=>v*Math.PI/180);
 const target=new Vector3(x,y,.03);
 const eye=target.clone().add(new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d));
 const forward=target.clone().sub(eye).normalize();
 const right=forward.clone().cross(new Vector3(0,1,0)).normalize(),up=right.clone().cross(forward).normalize();
 return {eye,forward,right:right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up,Math.sin(roll)),up:up.clone().multiplyScalar(Math.cos(roll)).addScaledVector(right,-Math.sin(roll))};
}
// Build a signed distance texture directly from the authorized PNG alpha.
// Twofold resampling of official alpha, padded 48 px; .005 world units per texel.
// R = distance, G/B = smoothed normal gradient. No substitute logo is stored.
function distanceTexture(image:CanvasImageSource){
 const w=1536,h=930,pad=48,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('No canvas 2D context for logo');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(image,pad,pad,1440,834);
 const rgba=ctx.getImageData(0,0,w,h).data,n=w*h;
 const inside=new Float32Array(n),outside=new Float32Array(n);
 for(let i=0;i<n;i++){const a=rgba[i*4+3]>=128;inside[i]=a?10000:0;outside[i]=a?0:10000;}
 function chamfer(a:Float32Array){
  const rt=Math.SQRT2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;
   if(x>0)a[i]=Math.min(a[i],a[i-1]+1);
   if(y>0){a[i]=Math.min(a[i],a[i-w]+1);if(x>0)a[i]=Math.min(a[i],a[i-w-1]+rt);if(x<w-1)a[i]=Math.min(a[i],a[i-w+1]+rt);}
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;
   if(x<w-1)a[i]=Math.min(a[i],a[i+1]+1);
   if(y<h-1){a[i]=Math.min(a[i],a[i+w]+1);if(x>0)a[i]=Math.min(a[i],a[i+w-1]+rt);if(x<w-1)a[i]=Math.min(a[i],a[i+w+1]+rt);}
  }
 }
 chamfer(inside);chamfer(outside);
 const field=new Float32Array(n);for(let i=0;i<n;i++)field[i]=(outside[i]-inside[i])*.005-(rgba[4*i+3]/255-.5)*.004;
 const smoothField=new Float32Array(n);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let s=0,z=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const weight=(j===0?2:1)*(k===0?2:1);s+=field[clamp(y+j,0,h-1)*w+clamp(x+k,0,w-1)]*weight;z+=weight;}
  smoothField[y*w+x]=s/z;
 }
 const sample=(x:number,y:number)=>smoothField[clamp(y,0,h-1)*w+clamp(x,0,w-1)];
 const pixels=new Uint8Array(n*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  // Average gradients over neighboring samples to reduce the sidewall corrugation in macros.
  let dx=0,dy=0;
  for(let k=-2;k<=2;k++){dx+=sample(x+2,y+k)-sample(x-2,y+k);dy+=sample(x+k,y-2)-sample(x+k,y+2);}
  dx/=5*.02;dy/=5*.02;
  const i=(y*w+x)*4;
  pixels[i]=Math.round(clamp(smoothField[y*w+x]/.002+128,0,255));
  pixels[i+1]=Math.round(clamp(dx/3+.5)*255);
  pixels[i+2]=Math.round(clamp(dy/3+.5)*255);
  pixels[i+3]=255;
 }
 const tex=new DataTexture(pixels,w,h,RGBAFormat,UnsignedByteType);tex.minFilter=LinearFilter;tex.magFilter=LinearFilter;tex.wrapS=ClampToEdgeWrapping;tex.wrapT=ClampToEdgeWrapping;tex.needsUpdate=true;return tex;
}
const MacroScene:FC<{t:number;width:number;height:number}>=({t,width,height})=>{
 const logo=useLoader(TextureLoader,staticFile(NEP_LOGO_PATH));
 const field=useMemo(()=>distanceTexture(logo.image as CanvasImageSource),[logo]);
 const uniforms=useMemo(()=>{const c=camera(t);return {uResolution:{value:new Vector2(width,height)},uTime:{value:t},uDistance:{value:field},uEye:{value:c.eye},uForward:{value:c.forward},uRight:{value:c.right},uUp:{value:c.up}};},[t,width,height,field]);
 return <mesh frustumCulled={false}><planeGeometry args={[2,2]}/><shaderMaterial vertexShader={macroVertex} fragmentShader={macroFragment} uniforms={uniforms} depthTest={false} depthWrite={false} toneMapped={false}/></mesh>;
};
export const MacroRevealVertical:FC=()=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
 return <AbsoluteFill style={{background:'#030405'}}><ThreeCanvas width={width} height={height} gl={{alpha:false,antialias:false}}><Suspense fallback={null}><MacroScene t={frame/fps} width={width} height={height}/></Suspense></ThreeCanvas></AbsoluteFill>;
};
