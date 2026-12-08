import {useMemo} from 'react';
import {random,useCurrentFrame,useVideoConfig} from 'remotion';
import {RoundedProp} from './CharacterEngine';

const seed=(id:string)=>random('rain-studio-'+id);
const WINDOW_W=7.8, WINDOW_H=4.0;

/** Original procedural office: opaque layers, seeded city lights, finite rain. */
export function RainyStudio(){
  const frame=useCurrentFrame(), {fps}=useVideoConfig();
  const time=frame/fps;
  const buildings=useMemo(()=>Array.from({length:19},(_,i)=>({
    x:-4.5+i*.49, w:.37+seed('width'+i)*.22, h:1.25+seed('height'+i)*2.5,
    z:-3.5-seed('depth'+i)*1.7, color:['#131b39','#1d2443','#282749','#192940'][i%4],
  })),[]);
  const drops=useMemo(()=>Array.from({length:95},(_,i)=>({
    x:-3.8+seed('rx'+i)*7.6, y:seed('ry'+i)*4,
    speed:1.35+seed('rs'+i)*1.9,len:.10+seed('rl'+i)*.27, opacity:.10+seed('ro'+i)*.19,
  })),[]);
  const code=useMemo(()=>Array.from({length:17},(_,i)=>({
    width:.18+seed('code'+i)*.98, offset:(i%4===0?0:i%4===1?.14:.30),
    color:['#759cb9','#7bbcae','#c693bf','#64738c'][i%4],
  })),[]);
  return <>
    <color attach="background" args={['#15172c']}/>
    <fog attach="fog" args={['#17182e',9,22]}/>
    <ambientLight intensity={.58} color="#a3accf"/>
    <directionalLight position={[-3,5,5]} intensity={2.2} color="#ffe1bc"/>
    <directionalLight position={[2,3,-3]} intensity={2.4} color="#698bff"/>
    <pointLight position={[2.6,1.5,1.5]} intensity={5} distance={6} color="#bb69f2"/>
    {/* Night sky and city beyond the window. */}
    <mesh position={[0,1.9,-6.5]}><planeGeometry args={[17,10]}/><meshBasicMaterial color="#171831"/></mesh>
    {buildings.map((b,i)=><group key={i} position={[b.x,-.65,b.z]}>
      <mesh position={[0,b.h/2,0]}><boxGeometry args={[b.w,b.h,.40]}/><meshBasicMaterial color={b.color}/></mesh>
      {Array.from({length:Math.floor(b.h/.30)},(_,row)=>[0,1].map(col=>{
        if(seed('lit'+i+'-'+row+'-'+col)>.56)return null;
        return <mesh key={row+'-'+col} position={[(col-.5)*b.w*.44,.20+row*.30,.208]}>
          <planeGeometry args={[b.w*.23,.11]}/><meshBasicMaterial color={seed('warm'+i+row+col)>.35?'#f1bd78':'#779ebd'}/>
        </mesh>;
      }))}
    </group>)}
    <mesh position={[0,1.64,-3.08]}><planeGeometry args={[WINDOW_W,WINDOW_H]}/><meshBasicMaterial color="#50477c" transparent opacity={.13} depthWrite={false}/></mesh>
    {drops.map((d,i)=>{
      const y=-.35+((d.y-time*d.speed)%4+4)%4;
      return <mesh key={i} position={[d.x+(y-2)*.06,y,-3.02]} rotation={[0,0,-.065]}>
        <planeGeometry args={[.012,d.len]}/><meshBasicMaterial color="#b1c7ee" transparent opacity={d.opacity} depthWrite={false}/>
      </mesh>;
    })}
    {[ -3.88,0,3.88 ].map(x=><RoundedProp key={x} size={[.11,4.20,.11]} position={[x,1.64,-2.96]} color="#24223b" outline={false}/>)}
    {[-.37,3.65].map(y=><RoundedProp key={y} size={[7.9,.13,.12]} position={[0,y,-2.96]} color="#24223b" outline={false}/>)}
    <RoundedProp size={[8,.23,.43]} position={[0,-.46,-2.82]} color="#333047" radius={.05} outline={false}/>
    {/* Wide desk with a darker fascia. */}
    <RoundedProp size={[8,.23,4.2]} position={[0,-.125,-.36]} color="#64434a" radius={.08} outline={false}/>
    <RoundedProp size={[8,.065,4.16]} position={[0,-.025,-.36]} color="#9a6951" radius={.025} outline={false}/>
    <RoundedProp size={[3.3,.035,1.68]} position={[0,.035,.18]} color="#35324a" radius={.018} outline={false}/>
    {Array.from({length:22},(_,i)=><mesh key={i} position={[0,.012,-2.30+i*.18]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[7.8,.006]}/><meshBasicMaterial color="#573b40" transparent opacity={.24}/>
    </mesh>)}
    {/* Monitor and code display; no external logos or text. */}
    <RoundedProp size={[.9,.09,.58]} position={[-.23,.08,-1.37]} color="#28263b"/>
    <RoundedProp size={[.17,.44,.15]} position={[-.23,.34,-1.45]} color="#33314a"/>
    <group position={[-.23,1.33,-1.49]} rotation={[0,.07,0]}>
      <RoundedProp size={[3.35,1.84,.20]} color="#171a2b" radius={.085}/>
      <RoundedProp size={[3.19,1.68,.025]} position={[0,0,.112]} color="#22283e" outline={false} emissive/>
      <RoundedProp size={[3.17,.14,.029]} position={[0,.765,.134]} color="#34324d" outline={false} emissive/>
      {['#f09a86','#e8c480','#78b9a7'].map((c,i)=><RoundedProp key={c} size={[.055,.055,.025]} position={[-1.45+i*.10,.767,.16]} color={c} radius={.02} outline={false} emissive/>)}
      {code.map((line,i)=><mesh key={i} position={[-1.28+line.offset+line.width*.5,.62-i*.075,.15]}>
        <planeGeometry args={[line.width,.017]}/><meshBasicMaterial color={line.color} transparent opacity={.75}/>
      </mesh>)}
      <mesh position={[.98,-.06,.15]}><planeGeometry args={[.91,1.10]}/><meshBasicMaterial color="#2d334c"/></mesh>
      {Array.from({length:5},(_,i)=><mesh key={i} position={[.72+i*.13,-.35+(.08+i*.06)/2,.168]}>
        <planeGeometry args={[.077,.08+i*.06]}/><meshBasicMaterial color={i%2?'#78bfc0':'#a08bd3'}/>
      </mesh>)}
    </group>
    {/* Props provide foreground parallax. */}
    <group position={[-1.90,.04,.60]} rotation={[0,.12,0]}>
      <RoundedProp size={[.88,.07,.40]} color="#25263a" radius={.04}/>
      {Array.from({length:4},(_,r)=>Array.from({length:9},(_,c)=><RoundedProp key={r*9+c} size={[.073,.024,.062]} position={[-.36+c*.088,.048,-.13+r*.085]} radius={.01} outline={false} color={r===3?'#757184':'#54576e'}/>))}
    </group>
    <group position={[1.86,.04,-.57]}>
      <mesh position={[0,.24,0]}><cylinderGeometry args={[.22,.18,.44,24]}/><meshToonMaterial color="#786eb2"/></mesh>
      <mesh position={[.23,.25,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.13,.035,8,18]}/><meshToonMaterial color="#786eb2"/></mesh>
      <mesh position={[0,.465,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.185,24]}/><meshBasicMaterial color="#402d33"/></mesh>
    </group>
  </>;
}
