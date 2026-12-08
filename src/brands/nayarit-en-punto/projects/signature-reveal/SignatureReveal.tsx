import {Suspense, useMemo} from 'react';
import type {FC} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {TextureLoader, Vector2} from 'three';
import {NEP_LOGO_PATH} from '../../identity/BrandLogo';
import {orbitalVertex, orbitalFragment} from './OrbitalShader';

export const SIGNATURE_WIDTH = 1920;
export const SIGNATURE_HEIGHT = 1080;
export const SIGNATURE_FPS = 30;
export const SIGNATURE_FRAMES = 210;

const OrbitalScene: FC<{seconds:number; width:number; height:number}> = ({seconds,width,height}) => {
  const logo = useLoader(TextureLoader, staticFile(NEP_LOGO_PATH));
  const uniforms = useMemo(() => ({
    uResolution: {value: new Vector2(width,height)},
    uTime: {value: seconds},
    uLogo: {value: logo},
  }), [width,height,seconds,logo]);
  return <mesh frustumCulled={false}>
    <planeGeometry args={[2,2]} />
    <shaderMaterial vertexShader={orbitalVertex} fragmentShader={orbitalFragment}
      uniforms={uniforms} toneMapped={false} depthTest={false} depthWrite={false} />
  </mesh>;
};

/** Aurora Orbital V3: analytical sphere and perspective logo projection.
 * Only the official PNG alpha silhouette is sampled. No copied studio assets.
 * The standalone CPU preview is illustrative; native WebGL rendering remains to be tested.
 */
export const SignatureReveal: FC = () => {
  const frame=useCurrentFrame();
  const {fps,width,height}=useVideoConfig();
  return <AbsoluteFill style={{backgroundColor:'#030405'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:false,alpha:false}}>
      <Suspense fallback={null}>
        <OrbitalScene seconds={frame/fps} width={width} height={height}/>
      </Suspense>
    </ThreeCanvas>
  </AbsoluteFill>;
};
