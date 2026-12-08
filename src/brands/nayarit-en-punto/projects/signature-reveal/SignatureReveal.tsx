import type {FC} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {LogoArtwork, NEP_LOGO_RATIO} from '../../identity/BrandLogo';

export const SIGNATURE_WIDTH = 1920;
export const SIGNATURE_HEIGHT = 1080;
export const SIGNATURE_FPS = 30;
export const SIGNATURE_FRAMES = 150;

const ease = Easing.bezier(0.22, 0.76, 0.24, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const mix = (t: number, start: number, end: number, a: number, b: number) =>
  interpolate(t, [start, end], [a, b], {...clamp, easing: ease});

const W = 1000, H = 650, LOGO_W = 690;
const LOGO_H = LOGO_W / NEP_LOGO_RATIO;

/** Single continuous product-style shot, deterministic at every frame.
 * The original black artwork remains untouched; only the scene is lit.
 * A 2.5D camera is sufficient for this flat, authored identity asset.
 */
export const SignatureReveal: FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const reveal = mix(t, 0.24, 2.9, 0, 1);
  const settle = mix(t, 0.15, 3.55, 0, 1);
  const scale = 2.05 - 1.05 * settle;
  const yaw = -17 * (1 - settle);
  const pitch = 9 * (1 - settle);
  const offsetX = 470 * (1 - settle);
  const offsetY = -138 * (1 - settle);
  const lightX = mix(t, 0.35, 2.9, -1100, 1600);
  const sweep = mix(t, 0.38, 1.3, 0, 0.17) * (1 - mix(t, 2.05, 3.2, 0, 1));
  const rim = mix(t, 0, 0.65, 0.14, 1) * (1 - 0.55 * reveal);

  return <AbsoluteFill style={{backgroundColor:'#090b0c', overflow:'hidden'}}>
    <div style={{position:'absolute',width:1920,height:1080,left:(width-1920)/2,top:(height-1080)/2,
      transform:`scale(${Math.min(width/1920,height/1080)})`,transformOrigin:'center'}}>
      <div style={{position:'absolute',inset:0,
        background:'radial-gradient(ellipse at 45% 42%, #2a2d2f 0%, #16191a 37%, #080a0b 80%, #060708 100%)'}}/>
      <div style={{position:'absolute',left:305,top:735,width:1310,height:250,borderRadius:'50%',
        background:'radial-gradient(ellipse, rgba(0,0,0,.83), transparent 70%)',
        transform:`translateX(${offsetX * 0.13}px)`,opacity:0.35+0.55*settle}}/>
      <div style={{position:'absolute',inset:0,perspective:1900,display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div style={{width:W,height:H,position:'relative',transformStyle:'preserve-3d',
          transform:`translate3d(${offsetX}px,${offsetY}px,0) scale(${scale}) rotateY(${yaw}deg) rotateX(${pitch}deg)`}}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position:'absolute',inset:0,overflow:'visible'}}>
            <defs>
              <linearGradient id="signature-rim" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#858582"/><stop offset=".25" stopColor="#3b3e3e"/>
                <stop offset=".62" stopColor="#111415"/><stop offset="1" stopColor="#494b49"/>
              </linearGradient>
              <linearGradient id="signature-ivory" x1="0" y1="0" x2=".85" y2="1">
                <stop stopColor="#f8f5ed"/><stop offset=".58" stopColor="#f4f0e7"/>
                <stop offset="1" stopColor="#e7e3d9"/>
              </linearGradient>
              <linearGradient id="signature-key" x1="0" y1="0" x2="1" y2=".25">
                <stop stopColor="#fffdf7" stopOpacity="0"/><stop offset=".48" stopColor="#fffdf7" stopOpacity=".95"/>
                <stop offset="1" stopColor="#fffdf7" stopOpacity="0"/>
              </linearGradient>
              <linearGradient id="signature-shadow" x1="0" y1="0" x2="1" y2=".15">
                <stop stopColor="#080a0b" stopOpacity="0"/><stop offset=".42" stopColor="#080a0b" stopOpacity=".64"/>
                <stop offset="1" stopColor="#080a0b" stopOpacity=".98"/>
              </linearGradient>
              <clipPath id="signature-plate-clip"><rect x="15" y="15" width="970" height="620" rx="20"/></clipPath>
            </defs>
            <rect x="-3" y="7" width="1006" height="654" rx="33" fill="#060708" opacity=".86"/>
            <rect width={W} height={H} rx="30" fill="url(#signature-rim)" />
            <rect x="4" y="4" width="992" height="642" rx="27" fill="#1b1e1e"/>
            <rect x="14" y="14" width="972" height="622" rx="21" fill="#111314"/>
            <g clipPath="url(#signature-plate-clip)">
              <rect x="15" y="15" width="970" height="620" fill="url(#signature-ivory)"/>
              <LogoArtwork x={(W-LOGO_W)/2} y={(H-LOGO_H)/2} width={LOGO_W}/>
              <rect x="15" y="15" width="970" height="620" fill="#090b0c" opacity={0.94*(1-reveal)}/>
              <rect x={lightX-60} y="0" width="1000" height={H} fill="url(#signature-shadow)" opacity={0.85*(1-reveal)}/>
              <rect x={lightX-235} y="-220" width="270" height="1090" fill="url(#signature-key)"
                opacity={sweep} transform={`rotate(-15 ${lightX} 325)`}/>
            </g>
            <rect x="15.5" y="15.5" width="969" height="619" rx="20" fill="none" stroke="#ffffff"
              strokeOpacity={0.22*rim} strokeWidth="1"/>
            <path d="M31 5 H969" stroke="#faf7ed" strokeWidth="1.2" strokeOpacity={0.36*rim} strokeLinecap="round"/>
            <path d="M5 32 V615" stroke="#c9c7be" strokeWidth="1.1" strokeOpacity={0.21*rim} strokeLinecap="round"/>
          </svg>
        </div>
      </div>
      <div style={{position:'absolute',inset:0,pointerEvents:'none',
        background:'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.34) 100%)'}}/>
    </div>
  </AbsoluteFill>;
};
