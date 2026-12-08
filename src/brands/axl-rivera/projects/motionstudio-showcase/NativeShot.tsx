import {useMemo} from 'react';
import {ThreeStage} from '../../../../shared/cinematic/three';

function Sculpture({frame}:{frame:number}) {
  const t=frame/149;
  return <ThreeStage transparent cameraPosition={[0,0,7.4]} fov={40} ambient={.65} keyLight={3.2}>
    <pointLight color="#F45A3B" position={[-3,1,3]} intensity={18} distance={12}/>
    <pointLight color="#F7DBBF" position={[2,-2,1.5]} intensity={8} distance={8}/>
    <group rotation={[.42+t*.36,.45+t*2.0,.18]}>
      <mesh>
        <torusKnotGeometry args={[.86,.27,160,24,2,3]}/>
        <meshStandardMaterial color="#E76542" metalness={.4} roughness={.29}/>
      </mesh>
    </group>
  </ThreeStage>;
}

const vertexShader = /* glsl */ 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const fragmentShader = /* glsl */ 
  'uniform float uTime; varying vec2 vUv;\n'+
  'void main(){\n'+
  '  vec2 v=vUv*2.0-1.0; float r=length(v); if(r>0.98)discard;\n'+
  '  float a=r>0.0001?atan(v.y,v.x):0.0; float wave=sin(48.0*r+3.5*sin(5.0*a-uTime*1.6)+2.0*sin(3.0*a+uTime));\n'+
  '  float ridge=smoothstep(-0.1,0.85,wave); float pulse=0.5+0.5*sin(7.0*r-uTime*2.0);\n'+
  '  vec3 deep=vec3(0.045,0.007,0.009); vec3 copper=vec3(0.93,0.13,0.045); vec3 hot=vec3(1.0,0.62,0.24);\n'+
  '  vec3 c=mix(deep,copper,ridge*(0.35+0.65*pulse)); c=mix(c,hot,pow(max(0.0,1.0-r),5.0)*0.7);\n'+
  '  c*=1.0-smoothstep(0.90,0.98,r); gl_FragColor=vec4(c,1.0);\n'+
  '  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n}\n';

function MaterialDisc({frame}:{frame:number}) {
  const uniforms=useMemo(()=>({uTime:{value:0}}),[]);
  uniforms.uTime.value=frame/30;
  return <ThreeStage transparent cameraPosition={[0,0,7.4]} fov={40} ambient={0} keyLight={0}>
    <mesh>
      <planeGeometry args={[1.82,1.82]}/>
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} depthWrite={false}/>
    </mesh>
  </ThreeStage>;
}
export function NativeShot({scene,frame}:{scene:number;frame:number}) {
  return scene===2?<Sculpture frame={frame}/>:scene===3?<MaterialDisc frame={frame}/>:null;
}
