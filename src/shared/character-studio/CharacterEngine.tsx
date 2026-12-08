import {useMemo} from 'react';
import type {MouthPose} from './voice';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BackSide, DataTexture, NearestFilter, RedFormat, UnsignedByteType} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export type Vec3 = [number, number, number];
export type Mood = 'neutral' | 'curious' | 'happy' | 'surprised';
export type CharacterDesign = {
  color: string; trim: string; visor: string; eye: string; accent: string;
  bodyWidth: number; bodyHeight: number; antenna: boolean;
};
export type Performance = {
  mood: Mood; speaking: boolean; gesture: number; gaze: number;
  yaw: number; entrance: number; hop?: number;
  /** Signed stretch: positive elongates; negative compresses around the planted base. */
  stretch?: number; lean?: number; nod?: number; armSwing?: number; antennaDrag?: number;
  mouth?: MouthPose;
};

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const ease = (n: number) => { const t = clamp01(n); return t*t*(3-2*t); };
export const pulse = (frame: number, start: number, end: number) =>
  Math.sin(Math.PI*clamp01((frame-start)/Math.max(1,end-start)));
export const move = (frame: number, start: number, end: number, from: number, to: number) =>
  interpolate(ease((frame-start)/Math.max(1,end-start)), [0,1], [from,to]);
export const LUMA: CharacterDesign = {
  color:'#e9a64b',trim:'#85512e',visor:'#202337',eye:'#fff3cb',accent:'#f7d480',
  bodyWidth:1.19,bodyHeight:1.01,antenna:false,
};
export const NOX: CharacterDesign = {
  color:'#53c6c5',trim:'#285c73',visor:'#172e42',eye:'#e6fbff',accent:'#a6f7e7',
  bodyWidth:1.04,bodyHeight:1.11,antenna:true,
};

/** Three-level light ramp; no wall clock, textures or external assets. */
const toonRamp = (() => {
  const t = new DataTexture(new Uint8Array([72,156,255]),3,1,RedFormat,UnsignedByteType);
  t.minFilter = NearestFilter; t.magFilter = NearestFilter;
  t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();

export function RoundedProp({size,position=[0,0,0],rotation=[0,0,0],color,radius=.08,outline=true,emissive=false}:{
  size:Vec3;position?:Vec3;rotation?:Vec3;color:string;radius?:number;outline?:boolean;emissive?:boolean;
}) {
  const [w,h,d]=size;
  const geometry=useMemo(()=>new RoundedBoxGeometry(w,h,d,3,Math.min(radius,w*.48,h*.48,d*.48)),[w,h,d,radius]);
  return <group position={position} rotation={rotation}>
    {outline && <mesh geometry={geometry} scale={[1.021,1.021,1.021]}>
      <meshBasicMaterial color="#171624" side={BackSide}/>
    </mesh>}
    <mesh geometry={geometry}>
      {emissive ? <meshBasicMaterial color={color}/> : <meshToonMaterial color={color} gradientMap={toonRamp}/>}
    </mesh>
  </group>;
}

function Eye({x,y,z,open,gaze,smile,color}:{x:number;y:number;z:number;open:number;gaze:number;smile:boolean;color:string}){
  return <group position={[x+gaze*.038,y,z]} scale={[1,Math.max(.065,open),1]}>
    {smile ? <mesh rotation={[0,0,0]}>
      <torusGeometry args={[.074,.026,8,20,Math.PI]}/>
      <meshBasicMaterial color={color}/>
    </mesh> : <RoundedProp size={[.136,.203,.035]} color={color} radius={.05} outline={false} emissive/>}
    {!smile && open>.4 && <RoundedProp position={[.021,.048,.023]} size={[.041,.05,.014]} color="#ffffff" outline={false} emissive/>}
  </group>;
}

/** Articulated mascot. The entire pose is a function of frame and performance. */
export function CharacterEngine({design,position,scale=1,performance,phase=0}:{
  design:CharacterDesign;position:Vec3;scale?:number;performance:Performance;phase?:number;
}){
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const time=frame/fps, {mood,speaking,gesture,gaze,yaw,entrance,hop=0,stretch=0,lean=0,nod=0,armSwing=0,antennaDrag=0,mouth}=performance;
  const appear=ease(entrance);
  const blinkAt=(frame+phase*37)%103;
  const blink=1-.96*pulse(blinkAt,82,87);
  const surprise=mood==='surprised';
  const smile=mood==='happy' && !speaking;
  const breathe=Math.sin(time*2.6+phase)*.014;
  const bob=hop*.48;
  const squash=Math.max(-.17,Math.min(.19,stretch));
  const volumeWidth=1/Math.sqrt(1+squash);
  const tilt=(mood==='curious'?.065:0)+Math.sin(time*3.1+phase)*.014+lean;
  // Viseme-like test motion is timed to caption cues, not recorded speech.
  const syllable=.5+.5*Math.sin(frame*.91+phase);
  const mouthHeight=mouth?.height ?? (speaking ? .045+syllable*.095 : surprise?.12:.033);
  const mouthWidth=mouth?.width ?? (speaking ? .10+syllable*.065 : surprise?.12:.14);
  const w=design.bodyWidth,h=design.bodyHeight;
  const handY=.52, shoulderX=w*.5+.045;
  return <group position={position} rotation={[0,yaw,0]} scale={scale}>
    <group scale={[appear,appear,appear]}>
      {/* Baked-style contact shadow, kept on the desk during a hop. */}
      {[0,1,2].map(i=><mesh key={i} position={[0,.012+i*.001,0]} rotation={[-Math.PI/2,0,0]} scale={[.67+i*.09,.37+i*.055,1]}>
        <circleGeometry args={[1,32]}/><meshBasicMaterial color="#090b1b" transparent opacity={.08*(1-hop*.35)} depthWrite={false}/>
      </mesh>)}
      <group position={[0,bob,0]}>
        {[-1,1].map(side=><RoundedProp key={side} size={[.32,.16,.36]} position={[side*.27,.09,.12]} color={design.trim} radius={.075}/>)}
        <group position={[0,.15,0]} rotation={[nod,0,tilt]} scale={[volumeWidth,(1+breathe)*(1+squash),volumeWidth]}>
          <RoundedProp size={[w,h,.83]} position={[0,h*.5+.07,0]} color={design.color} radius={.24}/>
          <RoundedProp size={[w*.67,h*.48,.065]} position={[0,h*.58,.448]} color={design.visor} radius={.026} outline={false}/>
          <RoundedProp size={[w*.24,.065,.035]} position={[0,.13,.40]} color={design.accent} radius={.015}/>
          {[-1,1].map(side=><group key={side}>
            <RoundedProp size={[.15,.036,.025]} position={[side*w*.18,h*.81,.495]} rotation={[0,0,side*(surprise?.14:mood==='curious'?-.14:0)]} color={design.eye} radius={.012} outline={false} emissive/>
            <Eye x={side*w*.18} y={h*.64} z={.492} open={blink*(surprise?1.14:1)} gaze={gaze} smile={smile} color={design.eye}/>
            <RoundedProp size={[.12,.035,.024]} position={[side*w*.23,h*.37,.483]} color={design.trim} outline={false} emissive/>
          </group>)}
          <group position={[0,h*.43,.492]} scale={[mouthWidth/.14,mouthHeight/.08,1]}><RoundedProp size={[.14,.08,.027]} color={design.eye} radius={.012} outline={false} emissive/></group>
          {[-1,1].map(side=><group key={side} position={[side*shoulderX,handY,0]} rotation={[gesture*.25+side*armSwing*.20,0,side*(.24+gesture*(side===1?1.02:.32))+armSwing*.15]}>
            <RoundedProp size={[.19,.39,.22]} position={[0,-.13,.015]} color={design.trim} radius={.09}/>
            <RoundedProp size={[.23,.22,.24]} position={[0,-.31,.035]} color={design.color} radius={.10}/>
          </group>)}
          {design.antenna ? <group position={[0,h+.08,0]} rotation={[0,0,Math.sin(time*3)*.055+antennaDrag]}>
            <RoundedProp size={[.055,.20,.055]} position={[0,.10,0]} color={design.trim} radius={.02}/>
            <mesh position={[0,.23,0]}><sphereGeometry args={[.105,16,12]}/><meshBasicMaterial color={design.accent}/></mesh>
          </group> : <RoundedProp size={[.38,.07,.35]} position={[0,h+.075,0]} color={design.trim} radius={.035}/>}
        </group>
      </group>
    </group>
  </group>;
}
