import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {PerspectiveCamera} from 'three';
import {ease, type Vec3} from './CharacterEngine';

export type Shot = {id:string;from:number;end:number;eye:Vec3;eyeEnd:Vec3;target:Vec3;targetEnd:Vec3;fov:number};
const lerpVec=(a:Vec3,b:Vec3,t:number):Vec3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export function CameraDirector({shots}:{shots:readonly Shot[]}){
  const frame=useCurrentFrame();
  const camera=useThree(s=>s.camera);
  const shot=shots.find(s=>frame>=s.from && frame<s.end) ?? shots[shots.length-1];
  const t=ease((frame-shot.from)/Math.max(1,shot.end-shot.from-1));
  const eye=lerpVec(shot.eye,shot.eyeEnd,t),target=lerpVec(shot.target,shot.targetEnd,t);
  useLayoutEffect(()=>{
    camera.position.set(...eye);
    camera.up.set(0,1,0);
    camera.lookAt(...target);
    if(camera instanceof PerspectiveCamera){camera.fov=shot.fov;camera.updateProjectionMatrix();}
    camera.updateMatrixWorld(true);
  },[camera,eye[0],eye[1],eye[2],target[0],target[1],target[2],shot.fov]);
  return null;
}
