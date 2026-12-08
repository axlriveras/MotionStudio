import type {FC, CSSProperties} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {NEP_LOGO_PATH, NEP_LOGO_RATIO} from '../../identity/BrandLogo';

export const SIGNATURE_WIDTH = 1920;
export const SIGNATURE_HEIGHT = 1080;
export const SIGNATURE_FPS = 30;
export const SIGNATURE_FRAMES = 150;
const clamp = (x:number) => Math.max(0, Math.min(1,x));
const ease = (x:number) => {const p=clamp(x);return p*p*(3-2*p);};
const mix = (t:number,a:number,b:number,x:number,y:number) => x+(y-x)*ease((t-a)/(b-a));
const rgb = (r:number,g:number,b:number) => `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
const LOGO_W=720, LOGO_H=LOGO_W/NEP_LOGO_RATIO;

/** Black Glass v2. Preserve the authorized asset's alpha silhouette and ratio.
 * Silver is a scene-specific material treatment requested for the dark reveal,
 * not a replacement logo file or change to the shared brand system.
 */
export const SignatureReveal: FC = () => {
  const frame=useCurrentFrame();
  const {fps,width,height}=useVideoConfig();
  const t=frame/fps;
  const cam=mix(t,.1,3.45,0,1);
  const fill=mix(t,.35,2.75,.06,1);
  const travel=mix(t,.15,2.65,-480,1250);
  const sweep=mix(t,.12,.6,0,.92)*(1-mix(t,2.3,3,0,1));
  const scale=1+1.13*(1-cam), yaw=-19*(1-cam), pitch=7*(1-cam), roll=-2.5*(1-cam);
  const x=200*(1-cam), y=-32*(1-cam);
  const url=staticFile(NEP_LOGO_PATH);
  const mask:CSSProperties={position:'absolute',inset:0,maskImage:`url("${url}")`,maskSize:'100% 100%',maskRepeat:'no-repeat',maskMode:'alpha'};
  return <AbsoluteFill style={{backgroundColor:'#030405',overflow:'hidden'}}>
    {/* Img waits for the local source to decode before the mask is rendered. */}
    <Img src={url} alt="" style={{position:'absolute',width:1,height:1,opacity:0}}/>
    <div style={{position:'absolute',width:1920,height:1080,left:(width-1920)/2,top:(height-1080)/2,
      transform:`scale(${Math.min(width/1920,height/1080)})`,transformOrigin:'center',overflow:'hidden',
      background:'radial-gradient(ellipse at 50% 48%,#171b1e 0%,#080a0b 35%,#030405 69%,#020303 100%)'}}>
      <div style={{position:'absolute',inset:0,perspective:1750,display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div role="img" aria-label="Nayarit en Punto" style={{position:'relative',width:LOGO_W,height:LOGO_H,transformStyle:'preserve-3d',
          transform:`translate3d(${x}px,${y}px,0) scale(${scale}) rotateY(${yaw}deg) rotateX(${pitch}deg) rotateZ(${roll}deg)`}}>
          <div style={{...mask,background:'#000',transform:'translate(5px,10px) translateZ(-5px)',filter:'blur(6px)',opacity:.45*fill}}/>
          {[4,3,2,1].map(i=>{const g=14+30*fill+i*2;return <div key={i} style={{...mask,background:rgb(g,g+2,g+4),
            transform:`translate(${i*.65}px,${i*.75}px) translateZ(${-i*.8}px)`,opacity:.4+.6*fill}}/>;})}
          <div style={{...mask,
            background:`linear-gradient(155deg,${rgb(50+155*fill,53+155*fill,57+155*fill)},${rgb(16+45*fill,18+45*fill,20+45*fill)} 80%)`,
            transform:'translate(-.65px,-.75px) translateZ(.2px)'}}/>
          <div style={{...mask,background:`linear-gradient(155deg,${rgb(18+205*fill,20+205*fill,23+204*fill)} 0%,${rgb(12+145*fill,15+145*fill,18+145*fill)} 42%,${rgb(15+177*fill,18+177*fill,22+177*fill)} 65%,${rgb(11+126*fill,13+126*fill,16+126*fill)} 100%)`}}/>
          <div style={{...mask,background:`linear-gradient(105deg,transparent 0px,rgba(198,215,229,.08) ${travel-185}px,rgba(227,237,246,.45) ${travel-55}px,rgba(255,255,255,.93) ${travel}px,rgba(180,197,211,.16) ${travel+60}px,transparent ${travel+170}px)`,
            opacity:sweep,transform:'translateZ(.6px)'}}/>
        </div>
      </div>
      <div style={{position:'absolute',inset:0,pointerEvents:'none',background:'radial-gradient(ellipse at center,transparent 40%,rgba(0,0,0,.38) 100%)'}}/>
    </div>
  </AbsoluteFill>;
};
