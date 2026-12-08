import {AbsoluteFill,staticFile,useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {frameSvg} from './visuals';
import {NativeShot} from './NativeShot';

export type ShowcaseProps = {native3D:boolean};
export function MotionStudioShowcase({native3D}:ShowcaseProps) {
  const frame=useCurrentFrame(), scene=Math.floor(frame/150);
  return <AbsoluteFill style={{background:'#151416'}}>
    <div style={{position:'absolute',inset:0}} dangerouslySetInnerHTML={{__html:frameSvg(frame,native3D)}}/>
    {native3D&&(scene===2||scene===3)&&<AbsoluteFill><NativeShot scene={scene} frame={frame%150}/></AbsoluteFill>}
    <Audio src={staticFile('brands/axl-rivera/projects/motionstudio-showcase/showcase.wav')} volume={0.9}/>
  </AbsoluteFill>;
}
